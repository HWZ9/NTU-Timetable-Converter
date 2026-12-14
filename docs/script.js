// NTU Timetable Converter
// This file replaces the Python parser, calendar generator and ICS exporter.
// Everything runs locally in the visitor's browser.

// ------------------------------
// 1. Parse the copied NTU table
// ------------------------------

function combineRows(rawData) {
    const lines = rawData.split(/\r?\n/);
    const rows = [];
    let currentRow = null;

    for (const line of lines) {
        const columns = line.split("\t");

        // A new class row is identified by its class type in column 11.
        if (
            columns.length >= 15 &&
            ["Tut", "Lab", "Lec/Stu", "Lec", "Sem"].includes((columns[10] || "").trim())
        ) {
            if (currentRow !== null) {
                rows.push(currentRow);
            }

            currentRow = columns.slice();
            while (currentRow.length < 17) {
                currentRow.push("");
            }
        } else if (
            currentRow !== null &&
            (columns[0] || "").trim().startsWith("[")
        ) {
            // Continuation rows contain venue, teaching-week and exam details.
            currentRow[14] += " " + (columns[0] || "").trim();

            if (columns.length > 1) {
                currentRow[15] += " " + columns[1].trim();
            }

            if (columns.length > 2) {
                currentRow[16] += " " + columns[2].trim();
            }
        }
    }

    if (currentRow !== null) {
        rows.push(currentRow);
    }

    return rows;
}

function fillMissingInfo(rows) {
    let previousCourseInfo = null;

    for (const row of rows) {
        if ((row[1] || "").trim()) {
            previousCourseInfo = row.slice(1, 10);
        } else {
            if (previousCourseInfo === null) {
                throw new Error(
                    "The timetable appears to be missing course information at the beginning. Please copy the timetable again."
                );
            }

            // Copy the previous course information into columns 2 to 10.
            for (let i = 0; i < previousCourseInfo.length; i++) {
                row[i + 1] = previousCourseInfo[i];
            }
        }
    }

    return rows;
}

function parseWeeks(weekText) {
    const weeks = [];
    const cleanedText = weekText.replace("Teaching Wk", "").trim();

    if (!cleanedText) {
        throw new Error("Could not find teaching weeks for one of the classes.");
    }

    const weekParts = cleanedText.split(",");

    for (const rawPart of weekParts) {
        const part = rawPart.trim();

        if (part.includes("-")) {
            const range = part.split("-");
            if (range.length !== 2) {
                throw new Error(`Invalid teaching-week range: "${part}".`);
            }

            const start = Number.parseInt(range[0].trim(), 10);
            const end = Number.parseInt(range[1].trim(), 10);

            if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start) {
                throw new Error(`Invalid teaching-week range: "${part}".`);
            }

            for (let week = start; week <= end; week++) {
                weeks.push(week);
            }
        } else {
            const week = Number.parseInt(part, 10);

            if (!Number.isInteger(week) || week < 1) {
                throw new Error(`Invalid teaching week: "${part}".`);
            }

            weeks.push(week);
        }
    }

    return weeks;
}

function parseTime(timeText) {
    const parts = timeText.split("to");

    if (parts.length !== 2) {
        throw new Error(`Could not read class time: "${timeText}".`);
    }

    function formatTime(value) {
        const digits = value.trim();

        if (!/^\d{4}$/.test(digits)) {
            throw new Error(`Invalid time value: "${value.trim()}". Expected a four-digit time such as 0830.`);
        }

        const hours = Number(digits.slice(0, 2));
        const minutes = Number(digits.slice(2, 4));

        if (hours > 23 || minutes > 59) {
            throw new Error(`Invalid time value: "${digits}".`);
        }

        return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
    }

    return [formatTime(parts[0]), formatTime(parts[1])];
}

function convertRowsToClasses(rows) {
    const classes = [];

    for (const row of rows) {
        const [startTime, endTime] = parseTime((row[13] || "").trim());
        const weeks = parseWeeks((row[15] || "").trim());

        classes.push({
            course_code: (row[1] || "").trim(),
            course_title: (row[2] || "").trim(),
            index: (row[7] || "").trim(),
            class_type: (row[10] || "").trim(),
            group: (row[11] || "").trim(),
            day: (row[12] || "").trim(),
            start_time: startTime,
            end_time: endTime,
            venue: (row[14] || "").trim(),
            weeks: weeks,
            exam: (row[16] || "").trim()
        });
    }

    return classes;
}

function parseTimetable(rawData) {
    const rows = combineRows(rawData);

    if (rows.length === 0) {
        throw new Error(
            "No timetable classes were found. Please make sure you copied the timetable table, including its tab-separated columns."
        );
    }

    fillMissingInfo(rows);
    return convertRowsToClasses(rows);
}

// --------------------------------------
// 2. Calculate the dates of each class
// --------------------------------------

function getClassDates(weekOneMonday, day, weeks) {
    const dayNumbers = {
        Mon: 0,
        Tue: 1,
        Wed: 2,
        Thu: 3,
        Fri: 4,
        Sat: 5,
        Sun: 6
    };

    if (!(day in dayNumbers)) {
        throw new Error(`Unrecognised class day: "${day}".`);
    }

    // Use UTC date arithmetic so the result does not depend on the visitor's timezone.
    const dates = [];
    const [year, month, date] = weekOneMonday.split("-").map(Number);

    for (const week of weeks) {
        // Preserve the original Python rule: add one recess week for teaching weeks after Week 7.
        const extraWeeks = week > 7 ? 1 : 0;
        const daysToAdd = ((week - 1 + extraWeeks) * 7) + dayNumbers[day];

        const classDate = new Date(Date.UTC(year, month - 1, date + daysToAdd));
        dates.push(classDate.toISOString().slice(0, 10));
    }

    return dates;
}

function generateCalendarEvents(classes, weekOneMonday) {
    const events = [];

    for (const classInfo of classes) {
        const classDates = getClassDates(
            weekOneMonday,
            classInfo.day,
            classInfo.weeks
        );

        for (const classDate of classDates) {
            events.push({
                title: `${classInfo.course_code} - ${classInfo.course_title} (${classInfo.class_type})`,
                date: classDate,
                start_time: classInfo.start_time,
                end_time: classInfo.end_time,
                venue: classInfo.venue,
                description: `Group: ${classInfo.group}, Index: ${classInfo.index}`
            });
        }
    }

    return events;
}

// --------------------------------
// 3. Generate the ICS calendar file
// --------------------------------

function escapeIcsText(value) {
    return String(value ?? "")
        .replace(/\\/g, "\\\\")
        .replace(/\r\n|\r|\n/g, "\\n")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;");
}

function formatUtcIcsDate(date) {
    return date.toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}Z$/, "Z");
}

function singaporeLocalTimeToUtc(dateString, timeString) {
    const [year, month, day] = dateString.split("-").map(Number);
    const [hours, minutes] = timeString.split(":").map(Number);

    // Singapore is UTC+08:00. Convert the Singapore wall-clock time to UTC.
    return new Date(Date.UTC(year, month - 1, day, hours - 8, minutes));
}

function createIcsContent(events) {
    const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//NTU Timetable Converter//EN",
        "CALSCALE:GREGORIAN"
    ];

    const timestamp = formatUtcIcsDate(new Date());

    for (const event of events) {
        const start = singaporeLocalTimeToUtc(event.date, event.start_time);
        const end = singaporeLocalTimeToUtc(event.date, event.end_time);

        const eventId = (
            globalThis.crypto && typeof globalThis.crypto.randomUUID === "function"
        )
            ? globalThis.crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}@ntu-timetable-converter`;

        lines.push(
            "BEGIN:VEVENT",
            `UID:${eventId}`,
            `DTSTAMP:${timestamp}`,
            `DTSTART:${formatUtcIcsDate(start)}`,
            `DTEND:${formatUtcIcsDate(end)}`,
            `SUMMARY:${escapeIcsText(event.title)}`,
            `LOCATION:${escapeIcsText(event.venue)}`,
            `DESCRIPTION:${escapeIcsText(event.description)}`,
            "END:VEVENT"
        );
    }

    lines.push("END:VCALENDAR");
    return lines.join("\r\n") + "\r\n";
}

function downloadIcsFile(icsContent) {
    const blob = new Blob([icsContent], {
        type: "text/calendar;charset=utf-8"
    });

    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = "ntu_calendar.ics";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(downloadUrl);
}

// ------------------------------
// 4. Handle the website form
// ------------------------------

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("timetable-form");
    const timetableInput = document.getElementById("timetable");
    const startDateInput = document.getElementById("start_date");
    const statusMessage = document.getElementById("status-message");
    const convertButton = document.getElementById("convert-button");

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        statusMessage.textContent = "";
        statusMessage.className = "status-message";

        const rawTimetable = timetableInput.value;
        const weekOneMonday = startDateInput.value;

        if (!rawTimetable.trim() || !weekOneMonday) {
            statusMessage.textContent = "Please paste your timetable and select the Monday of Week 1.";
            statusMessage.classList.add("error");
            return;
        }

        // The selected date must be a Monday, as required by the original application.
        const selectedDate = new Date(`${weekOneMonday}T00:00:00Z`);
        if (selectedDate.getUTCDay() !== 1) {
            statusMessage.textContent = "Please select a Monday for the Week 1 start date.";
            statusMessage.classList.add("error");
            return;
        }

        try {
            convertButton.disabled = true;
            convertButton.textContent = "Generating...";

            const classes = parseTimetable(rawTimetable);
            const events = generateCalendarEvents(classes, weekOneMonday);

            if (events.length === 0) {
                throw new Error("No calendar events could be generated from this timetable.");
            }

            const icsContent = createIcsContent(events);
            downloadIcsFile(icsContent);

            statusMessage.textContent =
                `Success! Your calendar file has been generated with ${events.length} class events.`;
            statusMessage.classList.add("success");
        } catch (error) {
            statusMessage.textContent = error.message || "Something went wrong while converting your timetable.";
            statusMessage.classList.add("error");
        } finally {
            convertButton.disabled = false;
            convertButton.textContent = "Convert to Calendar";
        }
    });
});

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

document.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();    // stop the page from reloading
    document.getElementById("status").textContent = "";

    const [year, month, day] = document.getElementById("start_date").value.split("-").map(Number);
    if (new Date(Date.UTC(year, month - 1, day)).getUTCDay() !== 1) {
        document.getElementById("status").textContent = ("Week 1 start date must be a Monday.");
        return;
    }

    // Join wrapped venue lines onto the line above
    const lines = [];
    for (const line of document.getElementById("timetable").value.split(/\r?\n/)) {
        if (line.startsWith("[") && lines.length) {
            lines[lines.length - 1] += " " + line;
        } else {
            lines.push(line);
        }
    }

    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
    const events = [];
    let course = null;

    for (const line of lines) {
        const cells = line.split("\t").map((c) => c.trim());
        const d = cells.findIndex((c) => DAYS.includes(c));    // position of the Day column
        if (d === -1) continue;    // header or total line

        // First row of a course has the course details; later rows reuse them
        if (cells[d - 11]) {
            course = { code: cells[d - 11], title: cells[d - 10], index: cells[d - 5] };
        }
        if (!course) continue;

        const [startText, endText] = cells[d + 1].split("to");
        const venue = cells[d + 2];

        // One event per teaching week
        for (const part of cells[d + 3].replace("Teaching Wk", "").split(",")) {
            const [first, last = first] = part.split("-").map(Number);
            for (let week = first; week <= last; week++) {
                const offset = (week - 1 + (week > 7 ? 1 : 0)) * 7 + DAYS.indexOf(cells[d]);
                events.push({
                    title: `${course.code} - ${course.title} (${cells[d - 2]})`,
                    venue: venue,
                    description: `Group: ${cells[d - 1]}, Index: ${course.index}`,
                    // Singapore is UTC+8, so subtract 8 hours
                    start: new Date(Date.UTC(year, month - 1, day + offset, startText.slice(0, 2) - 8, startText.slice(2))),
                    end: new Date(Date.UTC(year, month - 1, day + offset, endText.slice(0, 2) - 8, endText.slice(2))),
                });
            }
        }

        // Exam, for example "28-Apr-2027 1700to1900 hrs"
        const exam = (cells[d + 4] || "").match(/(\d+)-(\w{3})-(\d{4}) (\d{4})to(\d{4})/);
        if (exam) {
            const [, examDay, monthName, examYear, from, to] = exam;
            const examMonth = "JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(monthName) / 3;
            events.push({
                title: `${course.code} - ${course.title} (Exam)`,
                venue: "",
                description: `Index: ${course.index}`,
                start: new Date(Date.UTC(examYear, examMonth, examDay, from.slice(0, 2) - 8, from.slice(2))),
                end: new Date(Date.UTC(examYear, examMonth, examDay, to.slice(0, 2) - 8, to.slice(2))),
            });
        }
    }

    if (events.length === 0) {
        document.getElementById("status").textContent = ("No classes found. Paste the whole timetable.");
        return;
    }

    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NTU Timetable Converter//EN", "CALSCALE:GREGORIAN"];

    for (const item of events) {
        ics.push(
            "BEGIN:VEVENT",
            `UID:${crypto.randomUUID()}`,
            `DTSTAMP:${stamp}`,
            `DTSTART:${item.start.toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
            `DTEND:${item.end.toISOString().replace(/[-:]|\.\d{3}/g, "")}`,
            // Put a backslash before \ ; and , (RFC 5545)
            `SUMMARY:${item.title.replace(/[\\;,]/g, "\\$&")}`,
            `LOCATION:${item.venue.replace(/[\\;,]/g, "\\$&")}`,
            `DESCRIPTION:${item.description.replace(/[\\;,]/g, "\\$&")}`,
            "END:VEVENT"
        );
    }
    ics.push("END:VCALENDAR");

    // Download the file
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([ics.join("\r\n") + "\r\n"], { type: "text/calendar" }));
    link.download = "ntu_calendar.ics";
    link.click();
    URL.revokeObjectURL(link.href);
    document.getElementById("status").textContent = `Downloaded ${events.length} events.`;
});
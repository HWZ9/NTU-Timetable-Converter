from datetime import datetime, timezone
from zoneinfo import ZoneInfo
import uuid


def escape_ics_text(text):
    """Escape special characters used in ICS text fields."""

    text = str(text)
    text = text.replace("\\", "\\\\")
    text = text.replace("\n", "\\n")
    text = text.replace(",", "\\,")
    text = text.replace(";", "\\;")

    return text


def export_to_ics(events, filename="timetable.ics"):

    lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//NTU Timetable Converter//EN",
        "CALSCALE:GREGORIAN"
    ]

    singapore_tz = ZoneInfo("Asia/Singapore")

    for event in events:

        # Convert Singapore local time to UTC
        start_time = event["start"].replace(
            tzinfo=singapore_tz
        ).astimezone(timezone.utc)

        end_time = event["end"].replace(
            tzinfo=singapore_tz
        ).astimezone(timezone.utc)

        # Format the dates for the ICS file
        start = start_time.strftime("%Y%m%dT%H%M%SZ")
        end = end_time.strftime("%Y%m%dT%H%M%SZ")

        # Generate a unique ID for this event
        event_id = str(uuid.uuid4())

        # Current timestamp in UTC
        timestamp = datetime.now(timezone.utc).strftime(
            "%Y%m%dT%H%M%SZ"
        )

        lines.extend([
            "BEGIN:VEVENT",
            f"UID:{event_id}",
            f"DTSTAMP:{timestamp}",
            f"DTSTART:{start}",
            f"DTEND:{end}",
            f"SUMMARY:{escape_ics_text(event['title'])}",
            f"LOCATION:{escape_ics_text(event['venue'])}",
            f"DESCRIPTION:{escape_ics_text(event['description'])}",
            "END:VEVENT"
        ])

    lines.append("END:VCALENDAR")

    # Write everything into the ICS file
    with open("ntu_calendar.ics", "w", encoding="utf-8", newline="") as file:
        file.write("\r\n".join(lines) + "\r\n")

    print(f"Calendar exported successfully to {filename}!")
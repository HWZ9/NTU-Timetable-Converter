from flask import Flask, render_template, request, send_file
from datetime import datetime

from parser import combine_rows, fill_missing_info, convert_to_dict
from ICS_Gen import generate_calendar_events
from ICS_export import export_to_ics
from pathlib import Path

app = Flask(__name__)

@app.route("/", methods=["GET", "POST"])

def home():

    if request.method == "POST":

        # Get information submitted by the user
        raw_data = request.form["timetable"]
        date_input = request.form["start_date"]

        # Convert the date into a Python date object
        start_date = datetime.strptime(
            date_input, "%Y-%m-%d"
        ).date()

        # Process the timetable
        rows = combine_rows(raw_data)
        rows = fill_missing_info(rows)
        classes = convert_to_dict(rows)

        # Generate calendar events
        events = generate_calendar_events(classes, start_date)

        # Export the ICS file
        export_to_ics(events, "ntu_calendar.ics")

        return send_file(
            "ntu_calendar.ics",
            as_attachment=True,
            download_name="ntu_calendar.ics"
        )

    return render_template("index.html")

if __name__ == "__main__":
    app.run(debug=True)
from datetime import datetime

from parser import combine_rows, fill_missing_info, convert_to_dict
from ICS_Gen import generate_calendar_events
from ICS_export import export_to_ics


def main():

    # Step 1: Read timetable
    with open("timetable", "r", encoding="utf-8") as file:
        raw_data = file.read()

    # Step 2: Parse timetable
    rows = combine_rows(raw_data)
    rows = fill_missing_info(rows)
    classes = convert_to_dict(rows)

    # Step 3: Ask for Week 1 starting date
    while True:
        try:
            date_input = input(
                "Enter the Monday of Week 1 (YYYY/MM/DD): "
            )

            start_date = datetime.strptime(
                date_input, "%Y/%m/%d"
            ).date()

            if start_date.weekday() != 0:
                print("Please enter a Monday!")
                continue

            break

        except ValueError:
            print("Invalid date. Please try again.")

    # Step 4: Generate calendar events
    events = generate_calendar_events(classes, start_date)

    # Step 5: Display results
    print(f"\nSuccessfully generated {len(events)} events!")

    for event in events:
        print(event)

    events = generate_calendar_events(classes, start_date)

    export_to_ics(events)


if __name__ == "__main__":
    main()

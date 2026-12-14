from datetime import datetime, timedelta


def get_day_num(day):
    days = {
        "Mon": 1,
        "Tue": 2,
        "Wed": 3,
        "Thu": 4,
        "Fri": 5,
        "Sat": 6,
        "Sun": 7,
    }
    return days[day]

def get_class_dates(start_date, day, weeks):

    class_dates = []

    day_num = get_day_num(day)

    for week in weeks:
        # Add one extra week for the recess week after Week 7
        extra_weeks = 1 if week > 7 else 0

        week_start = start_date + timedelta(weeks=week - 1 + extra_weeks)

        class_date = week_start + timedelta(days=day_num - 1)

        class_dates.append(class_date)

    return class_dates


from datetime import datetime, timedelta

def generate_calendar_events(classes, start_date):
    events = []

    for class_info in classes:

        # Get the actual dates for this class
        class_dates = get_class_dates(
            start_date,
            class_info["day"],
            class_info["weeks"]
        )

        for class_date in class_dates:

            # Convert the time strings into time objects
            start_time = datetime.strptime(
                class_info["start_time"], "%H:%M"
            ).time()

            end_time = datetime.strptime(
                class_info["end_time"], "%H:%M"
            ).time()

            # Combine date and time
            start_datetime = datetime.combine(class_date, start_time)
            end_datetime = datetime.combine(class_date, end_time)

            event = {
                "title": (
                    f'{class_info["course_code"]} - '
                    f'{class_info["course_title"]} '
                    f'({class_info["class_type"]})'
                ),
                "start": start_datetime,
                "end": end_datetime,
                "venue": class_info["venue"],
                "description": (
                    f'Group: {class_info["group"]}, '
                    f'Index: {class_info["index"]}'
                )
            }

            events.append(event)

    return events



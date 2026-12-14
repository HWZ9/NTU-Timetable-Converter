import re
import sys

def combine_rows(raw_data):
    lines = raw_data.splitlines()
    rows = []
    current_row = None

    for line in lines:
        columns = line.split('\t')

        if len(columns) >= 15 and columns[10].strip() in ["Tut", "Lab", "Lec/Stu", "Lec", "Sem"]:

            if current_row is not None:
                rows.append(current_row)

            # Fill with "" to ensure 17 columns
            current_row = columns + [""] * (17-len(columns))

        elif current_row is not None and columns[0].strip().startswith("["):

            # Add venue
            current_row[14] += " " + columns[0].strip()

            # Add teaching weeks
            if len(columns) > 1:
                current_row[15] += " " + columns[1].strip()

            # add exam info
            if len(columns) > 2:
                current_row[16] += " " + columns[2].strip()

    if current_row is not None:
        rows.append(current_row)
    return rows

# Fill blanks in other columns
def fill_missing_info(rows):
    prev_cse_info = None

    for row in rows:
        # Copy contents from prev row
        if row[1].strip():
            prev_cse_info = row[1:10]
        # Paste the copied contents
        else:
            row[1:10] = prev_cse_info
    return rows

def convert_to_dict(rows):

    classes = []

    for row in rows:
        start_time, end_time = parse_time(row[13].strip())
        weeks_num = parse_weeks(row[15].strip())
        class_info = {
            "course_code": row[1].strip(),
            "course_title": row[2].strip(),
            "index": row[7].strip(),
            "class_type": row[10].strip(),
            "group": row[11].strip(),
            "day": row[12].strip(),
            "start_time": start_time,
            "end_time": end_time,
            "venue": row[14].strip(),
            "weeks": weeks_num,
            "exam": row[16].strip()
        }

        classes.append(class_info)

    return classes

def parse_weeks(week_txt):

    weeks = []

    # Remove the word Teaching Wk
    week_txt = week_txt.replace("Teaching Wk", "").strip()

    # Separate the weeks num
    week_parts = week_txt.split(",")

    for part in week_parts:
        if "-" in part:
            start, end = part.split("-")

            for week in range(int(start), int(end) + 1):
                weeks.append(week)
        else:
            # for single weeks
            weeks.append(int(part))

    return weeks

def parse_time(time_txt):
    start, end = time_txt.split("to")

    # Convert start time
    start_time = start[:2] + ":" + start[2:]
    end_time = end[:2] + ":" + end[2:]

    return start_time, end_time
def main():

    with open("timetable", "r", encoding = "utf-8") as f:
        raw_data = f.read()

    rows = combine_rows(raw_data)
    rows = fill_missing_info(rows)

    classes = convert_to_dict(rows)

    for class_info in classes:
        print(class_info)
    # Extract relevant information first
    #course = extract_course(raw_data)
    #class_type = extract_class_type(raw_data)
    #index = extract_index(raw_data)
    #grp = extract_grp(raw_data)
    #day = extract_day(raw_data)
    #time = extract_time(raw_data)
    #venue = extract_venue(raw_data)
    #remark = extract_remark(raw_data) # teaching weeks
    #exam = extract_exam(raw_data)




if __name__ == '__main__':
    main()
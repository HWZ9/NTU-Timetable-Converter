import re

# Regex for course code
cse_re = re.compile(r"(?=.{6}$)[A-Z]{2,4}[A-Z0-9]{3,5}$")

DAYS = {"Mon", "Tue", "Wed", "Thu", "Fri", "Sat"}

# Concatenate the lesson venue with the course info
def merge_continue(raw_data):
    temp_storage = []
    for line in raw_data:
        line = line.rstrip("\n")

        # skip blank lines
        if not line.strip():
            continue

        if line.startswith("[") and temp_storage:
            temp_storage[-1] += " " + line
        else:
            temp_storage.append(line)
    return temp_storage

def split_into_cells(merged_data):
    cells = [c.strip() for c in merged_data.split("\t")][1:]
    return cells

# Annotate missing information in each row
def annotate_rows(rows):
    prev_cse_info = None
    for row in rows:
        if cse_re.match(row[0]):
            prev_cse_info = row[0:9]
        else:
            row[0:9] = prev_cse_info

# Separate weeks into indiv nums
def parse_weeks(col_weeks):
    weeks = []
    col_weeks = col_weeks.replace("Teaching Wk","").strip()

    # Separate the week num into parts
    week_parts = col_weeks.split(",")

    for part in week_parts:
        if "-" in part:
            start, end = part.split("-")
            for week in range(int(start), int(end) + 1):
                weeks.append(week)
        else:
            weeks.append(int(part))
    return weeks

def parse_time(time):
    start, end = time.split("to")

    # Convert start time
    start_time = start[:2] + ":" + start[2:]
    end_time = end[:2] + ":" + end[2:]

    return start_time, end_time

# Use a dict so that we can retreive it later for individual classes each week
def convert_to_dict(rows):
    classes = []
    for row in rows:
        start_time, end_time = parse_time(row[12].strip())
        week_num = parse_weeks(row[14].strip())
        class_info = {
            "course_code": row[0].strip(),
            "course_title": row[1].strip(),
            "index": row[6].strip(),
            "class_type": row[9].strip(),
            "group": row[10].strip(),
            "day": row[11].strip(),
            "start_time": start_time,
            "end_time": end_time,
            "venue": row[13].strip(),
            "weeks": week_num,
            "exam": row[15].strip()
        }
        classes.append(class_info)
    return classes

# Parse the copied timetable into a usable format
def parser(raw_data):

    merged_data = merge_continue(raw_data)
    rows = []
    for line in merged_data:
        cells = split_into_cells(line)

        # skip header and total lines
        if len(cells) <= 11 or cells[11] not in DAYS:
            continue

        # continuation rows have no Exam cell, so add a blank one
        if len(cells) == 15:
            cells.append("")

        rows.append(cells)

    annotate_rows(rows)
    classes = convert_to_dict(rows)
    return classes

def main():
    with open("timetable", "r", encoding="utf-8") as f:
        raw_data = f.readlines()
    parser(raw_data)

if __name__ == "__main__":
    main()
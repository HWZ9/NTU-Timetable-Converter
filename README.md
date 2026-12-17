# NTU Timetable Converter

This personal project was made with the help of AI tools, including some parts of the parser, the calendar export, the JavaScript version, and the CSS file.

I'll try to find some free time to learn JavaScript and CSS so that I can rewrite the files my way. (ง ◉ _ ◉)ง

Turn your NTU Stars Timetable into calendar event in Google Calendar!

**🔗 Live Web App:** **[Click here to convert your timetable!](https://hwz9.github.io/NTU-Timetable-Converter/)** (no installation required ☺️)

![Converted timetable shown in Google Calendar](readme_img/calendar_output.png)

## How to use

1. In NTU Stars, open **Plan/Registration** and copy your registered course table.
2. Paste it into the web app.
3. Pick the **Monday of Teaching Week 1** from the NTU academic calendar
4. Click **Convert to .ics file**
5. Import "ntu_calendar.ics" into a **new** calendar, so that it is easy to delete and redo.

## What it does

- Creates an event for every class in each of its respective teaching weeks.
- Add exams / finals that are listed in the timetable.
- Account for the recess week after week 7.
- Runs in your browser, so the web app does not upload your timetable anywhere.

## A few pointers from me

- **Check your imported calendar.** There might be mistakes and a change in the STARS format and cause missing or wrong event. (っ- ‸ - ς)
- I assumed recess week falls between Teaching Weeks 7 and 8. So if there are changes this timetable converter would not work.
- Public holidays are not removed and accounted for.
- You must copy straight from STARS. Pasting through another app may not work. sadge

## Run the Flask Version

This is for those who wants to run it locally on their own IDE.

```bash
pip install -r requirements.txt
cd flask_timetable_converter
python app.py
```

Then open "http://127.0.0.1:5000".

## Project file structure

```text
NTU_Timetable_Converter/
├── docs/                         # Web app (GitHub Pages)
│   ├── index.html
│   ├── script.js
│   ├── style.css
│   └── images/
├── flask_timetable_converter/    # Python version
│   ├── app.py
│   ├── parser.py
│   ├── ICS_Gen.py
│   ├── ICS_export.py
│   ├── templates/
│   └── static/
│── readme_img/
├── requirements.txt
└── README.md
```



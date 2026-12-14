NTU Timetable Converter

This is a personal project created with the help of AI tools. It is a Python-based web application that converts the NTU registered course timetable into an .ics file that can be imported into Google Calendar.

Installation

Clone this repository:

git clone https://github.com/HWZ9/NTU-TImetable-Converter.git

Navigate into the project directory:

cd NTU-TImetable-Converter

Create and activate a virtual environment (recommended):

python -m venv .venv

On Windows:

.venv\Scripts\activate

Install the required dependencies:

pip install -r requirements.txt

Running the Application

Start the Flask application:

python app.py

Open your browser and visit:

http://127.0.0.1:5000

How to Use

Open the NTU Registered Courses page.

Copy your registered timetable information.

Paste the copied information into the timetable converter.

Select the Monday of Week 1 for your semester.

Click the convert button to download the .ics file.

Import the downloaded .ics file into Google Calendar.

Importing into Google Calendar

Open Google Calendar.

Create a new calendar for your semester.

Go to Settings and select Import & export.

Under Import, select the downloaded .ics file.

Choose the calendar you created and click Import.

Project Structure

timetable2calendar/
├── app.py
├── parser.py
├── calendar_generator.py
├── ics_exporter.py
├── requirements.txt
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── images/

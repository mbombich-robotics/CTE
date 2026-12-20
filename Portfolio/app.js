// Robotics Portfolio - Main Application (Google Auth Edition)

// ============================================
// CONFIGURATION - UPDATE THESE VALUES
// ============================================
// Placeholder image (data URI - won't be blocked by firewalls)
const PLACEHOLDER_IMG = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTUwIiBoZWlnaHQ9IjE1MCIgZmlsbD0iI2UwZTBlMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5QaG90bzwvdGV4dD48L3N2Zz4=';

// Track param from URL - set by class hub pages (?track=hsaer / 8aer / dbl)
// Overrides stored course for returning students in multiple classes.
// Track key is now standardized to '8aer' everywhere — no normalization needed.
const _rawTrack = new URLSearchParams(window.location.search).get('track') || null;
const URL_TRACK = _rawTrack;

const CONFIG = {
    // App version - update when deploying changes
    VERSION: 'v2.14.99',

    // Backend URL - swapped at login via setBackendForCourse(); default is HS AE&R
    SHEETS_API_URL: 'https://script.google.com/macros/s/AKfycbyDV5If2s_zHp2louBI8pE2J3rnC46q7OXEUWkGKCVgLP05iWjNN0x-4UKGzuBBGRLw/exec',

    // One entry per course track - keys match state.student.course
    BACKEND_URLS: {
        hsaer:  'https://script.google.com/macros/s/AKfycbxKkugJxRzBOUzSF52btnOa8PmE_B87Fi0vJSA8s-L179KWlA71jUgUhjdUMzNomRgE/exec',
        '8aer': 'https://script.google.com/macros/s/AKfycbz9JkbfmqlgDdcpCBSIiEifnTu6HK1Q1-KJi0KYdB16u-UnLVZZdxeDPqeHQErrvE-y/exec',
        dbl:    'https://script.google.com/macros/s/AKfycbxdoDufO0qoot1SekT6O8l8pPCCQLcOY49vxnb0SnNqd4ebtrRYgOyb-LLmk0-Tj-BCfw/exec',
    },

    // Google OAuth Client ID
    GOOGLE_CLIENT_ID: '1002661691088-8g0dskdehhmgc8jigbua15l3ih7td4ka.apps.googleusercontent.com',

    // First day of school - update each year
    SEMESTER_START: new Date('2026-08-31'),

    // Point values
    POINTS: {
        WEEKLY_REFLECTION: 20,
        TOTAL_POSSIBLE: 1285
    },

    // Auto-save interval in milliseconds
    AUTO_SAVE_INTERVAL: 30000
};
function setBackendForCourse(course) {
    CONFIG.SHEETS_API_URL = CONFIG.BACKEND_URLS[course] || CONFIG.BACKEND_URLS.hsaer;
}

// ============================================
// WEEK TOPICS
// ============================================
const WEEK_TOPICS = {
    // Unit 1 — Engineering Design Process (Aug 31 – Sep 11)
    1:  { title: 'Engineering Design Process', phase: 'edp', unit: '01', focus: 'Intro, Spaghetti Tower challenge, EDP framework, Paper Glider, Design Brief workshop' },
    2:  { title: 'Cardboard Robot Deck Challenge', phase: 'edp', unit: '01', focus: 'Client interview, concept sketching, build, iterate — EDP quiz end of week. Labor Day Mon Sep 7.' },
    // Unit 2 — CAD: Component-Based (Sep 14 – Oct 23)
    3:  { title: 'CAD: C1 Wheel Hub + C2 Wheel Hub Cap', phase: 'cad', unit: '02', focus: 'F360 orientation; CAD hygiene rules; C1 Wheel Hub — concentric circles, multi-depth extrude; C2 Wheel Hub Cap — measure from AndyMark wheel, bolt circle + counterbore, hex bore' },
    4:  { title: 'CAD: C2 finish + C3 Motor Sleeve Mount', phase: 'cad', unit: '02', focus: 'C2 iterate + print; C3 Motor Sleeve Mount — sleeve bore, T-slot nut-capture rail, face screw holes; version naming. Mid-unit checkpoint quiz.' },
    5:  { title: 'CAD: C3 print + C4 Deck begin + Assembly', phase: 'cad', unit: '02', focus: 'C3 iterate + print; C4 Robot Deck — outer profile + motor mount holes only; start assembly file (deck + C3 linked + constrained). Sep 30 is a 20-min period day.' },
    6:  { title: 'CAD: C5 Omni Wheel Mount + Assembly', phase: 'cad', unit: '02', focus: 'C5 Omni Wheel Mount — multi-plane sketch, axle bore; insert into assembly, drag to position, edit deck sketch to add C5 holes, constrain C5' },
    7:  { title: 'CAD: C6 IR Mount + C7 Ultrasonic Mount', phase: 'cad', unit: '02', focus: 'C6 IR Sensor Mount + C7 Ultrasonic Mount; same assembly workflow for each — insert → position → edit deck sketch → constrain. Records Day Oct 13 — 4-day week.' },
    8:  { title: 'CAD: Assembly Final + CNC + Quiz', phase: 'cad', unit: '02', focus: 'Run Interference Check on full assembly; fix collisions; finalize C4 deck; CNC toolpath intro + deck CNC cut; all-component test-fit; CAD quiz end of week' },
    // Unit 3 — Safety & Tool Certification (Oct 26 – Nov 6)
    9:  { title: 'Safety: Foundations + Drill Press', phase: 'safety', unit: '03', focus: 'OSHA, LOTO, PPE, SDS; Matthew Henne + Lac-Mégantic case reviews; drill press cert' },
    10: { title: 'Safety: Tool Certs + Quiz', phase: 'safety', unit: '03', focus: 'Pedestal grinder cert, hand drill cert, CNC awareness (Year 1: observe only); safety quiz' },
    // Robot Build — Physical Assembly (Nov 9–13)
    11: { title: 'Build: Robot Assembly', phase: 'build', unit: 'build', focus: 'Assemble frame: motors, wheels, caster; mount electronics board; wire motors and battery; caliper check. Nov 11 = 20-min period day.' },
    // Unit 4 — Programming Basics (Nov 16 – Dec 18)
    12: { title: 'L4.1 Microcontroller Fundamentals + L4.2 Variables & Types', phase: 'programming', unit: '04', focus: 'L4.1 Microcontroller Fundamentals + A4.1 Blink; L4.2 Variables & Types + A4.2' },
    13: { title: 'L4.3 Functions + D4.1', phase: 'programming', unit: '04', focus: 'L4.3 Python Functions + A4.3 SOS with Functions. Short week — Thanksgiving Mon–Tue only. D4.1 due end of week.' },
    14: { title: 'L4.4 Digital Input + L4.5 PWM', phase: 'programming', unit: '04', focus: 'L4.4 Digital Input + A4.4 Switches; L4.5 PWM + A4.5' },
    15: { title: 'L4.6 Motor Control + D4.2', phase: 'programming', unit: '04', focus: 'L4.6 Motor Control + A4.6; Programming Quiz; D4.2 Programming Basics due end of week' },
    16: { title: '3D Print Holiday Project', phase: 'programming', unit: '04', focus: 'Design and 3D print a small item to take home — ornament, keychain, name plate. Winter Break ~Dec 21.' },
    // Robot Motion + IMU (Jan 4–21)
    17: { title: 'L4.7 IMU Intro on Robot', phase: 'tuning', unit: '04', focus: 'L4.6 motor.py on physical robot: drive() calibration + straight-line practice; L4.7 IMU intro — GY-521 MPU6050 wired to I2C mux, wake sensor, read raw gyro Z' },
    18: { title: 'L4.7 IMU Heading Hold + A4.7 + D4.3', phase: 'tuning', unit: '04', focus: 'L4.7 Integrate gyro Z for yaw; implement tank_turn(deg); A4.7 IMU Navigation Challenge (scaffolded). Jan 13 = 20-min period. D4.3 due end of week.' },
    19: { title: 'Catch-up + Q5 Midterm', phase: 'tuning', unit: '04', focus: 'Catch-up + D4.3 makeups; Midterm Exam (EDP, CAD, Safety, Programming Basics). MLK Day Jan 18 — last student day Thu Jan 21.' },
    // Ultrasonic (Jan 25 – Feb 5)
    20: { title: 'L4.8 Ultrasonic + L4.9 Obstacle Detection', phase: 'ultrasonic', unit: '04', focus: 'S2 begins Jan 25. L4.8 HC-SR04 I2C via TCA9548A mux — read distance from 3 sensors; L4.9 Obstacle Avoidance — stop/turn logic; A4.8 Obstacle Detection (scaffolded)' },
    21: { title: 'L4.9 Wall Following + A4.9 + D4.4', phase: 'ultrasonic', unit: '04', focus: 'L4.9 Wall Following — proportional correction to maintain fixed distance; A4.9 Wall Following Challenge (scaffolded). D4.4 due end of week.' },
    // Line Following (Feb 8–19)
    22: { title: 'L4.10 IR Array + Binary Line Following', phase: 'linefollow', unit: '04', focus: 'L4.10 OSOYOO 5-sensor IR array — wire, calibrate thresholds, binary line following; A4.10 Binary Line Following' },
    23: { title: 'L4.11 PID + A4.11 + D4.5', phase: 'linefollow', unit: '04', focus: 'L4.11 Weighted-sensor error; P control first, then full PID tuning; A4.11 PID Challenge (scaffolded). Presidents Day Feb 15 — 4-day week. D4.5 Line Following Practical due.' },
    // Mechanisms (Feb 22 – Mar 25)
    24: { title: 'AI & Machine Learning', phase: 'ai', unit: '05', focus: 'L5.1 What Is AI (Day 1); L5.2 Ethics in AI (Day 2); Activity 5.3 Teachable Machine (Days 3–4). AI Quiz Day 1 of Week 25. Feb 26 mid-winter break.' },
    25: { title: 'AI Quiz + Mechanisms: Simple Machines', phase: 'mechanisms', unit: '04', focus: 'AI Quiz (Day 1); simple machines intro; mechanical advantage + efficiency (POE 111/113)' },
    26: { title: 'Mechanisms: Pulley Systems + Gear Ratios Intro', phase: 'mechanisms', unit: '04', focus: 'Pulley systems — fixed, movable, compound (POE 114); intro to gear ratios (POE 115). Mar 10 = 20-min period day.' },
    27: { title: 'Mechanisms: Gear Trains + Converting Motion', phase: 'mechanisms', unit: '04', focus: 'Gear ratios + multi-stage gear trains (POE 115 complete); cams, cranks, linkages, rotary→linear motion (POE 122)' },
    28: { title: 'Mechanisms: Design Challenge', phase: 'mechanisms', unit: '04', focus: 'Mechanism design challenge. Short week before Spring Break (Mar 26–Apr 4).' },
    // Servo Build Project (Apr 5–30)
    29: { title: 'Servo Project: Intro + Design Brief', phase: 'servo', unit: '04', focus: 'Project intro + design brief; servo control review; begin build' },
    30: { title: 'Servo Project: Build', phase: 'servo', unit: '04', focus: 'Build (limited time — state testing Tue–Thu)' },
    31: { title: 'Servo Project: Build + Test + Iterate', phase: 'servo', unit: '04', focus: 'Build + test + iterate' },
    32: { title: 'Servo Project: Final Demo', phase: 'servo', unit: '04', focus: 'Final demo + portfolio submission' },
    // Capstone, Portfolio & Review (May 3 – Jun 11)
    33: { title: 'Capstone: Open Challenge', phase: 'final', unit: '04', focus: 'Open-ended improvement project. May 5 = 20-min period day.' },
    34: { title: 'Portfolio Completion Push', phase: 'final', unit: '04', focus: 'All deliverables finalized; portfolio review' },
    35: { title: 'Review: Full Year', phase: 'final', unit: '04', focus: 'EDP, CAD, safety, programming review. Last day for seniors May 20.' },
    36: { title: 'Final Exam', phase: 'final', unit: '04', focus: 'Final exam week' },
    37: { title: 'Wrap-Up', phase: 'final', unit: '04', focus: 'Return exams; wrap-up projects; demos. Memorial Day May 31.' },
    38: { title: 'End of Year', phase: 'final', unit: '04', focus: 'End-of-year reflection; equipment return. Half day Jun 11.' }
};

const WEEK_LABELS = {
    33: 'Capstone · Week 33',
    34: 'Portfolio Push · Week 34',
    35: 'Review · Week 35',
    36: 'Final Exam · Week 36',
    37: 'Wrap-Up · Week 37',
    38: 'End of Year · Week 38'
};

function weekLabel(w) {
    return WEEK_LABELS[w] || `Week ${w}`;
}

// skipReflectionWeeks is now stored in state.config and loaded from the backend at runtime.

// ============================================
// DELIVERABLES DATA
// ============================================
const DELIVERABLES = [
    {
        id: 0,
        title: 'Career Ready Practices Reflection',
        unit: '06',
        points: 20,
        phase: 'foundations',
        alwaysOpen: true,
        description: 'Research an engineering or trades career, analyze real take-home pay and a monthly budget, then write a personal reflection connecting the work to your future.',
        requirements: [
            'Research at least 3 careers or trades using bls.gov/ooh and record salary, education, and job growth data',
            'Complete a paycheck breakdown and monthly budget analysis using the SmartAsset paycheck calculator',
            'Answer all 5 reflection prompts with 2–4 sentences each',
            'Connect at least one prompt specifically to work or skills from this class'
        ]
    },
    // ── Unit 1: Engineering Design Process ──────────────────────────────
    {
        id: 10,
        title: 'D1.0 — Start-of-Year Checklist',
        unit: '01',
        week: 1,
        phase: 'edp',
        alwaysOpen: true,
        points: 10,
        description: 'Two items to complete in the first week: the entry questionnaire and your signed safety contract (turn in the paper copy to Mr. Bombich).',
    },
    {
        id: 11,
        title: 'Design Brief',
        unit: '01',
        week: 1,
        phase: 'edp',
        type: 'googleDoc',
        points: 28,
        description: 'Create a formal design brief in Google Docs. Your document lives in your Google Drive and serves as the official record of your design requirements.',
        // requirements removed — rubric shown in portfolio; section instructions live in the doc template
    },
    // ── Unit 2: CAD — Component-Based (D21–D27) ─────────────────────────
    // All use the Completed Component Google Doc template (DELIVERABLE_DOC_TEMPLATE_COMPONENT)
    {
        id: 21,
        title: 'C1 — Wheel Hub',
        unit: '02',
        week: 3,
        tracks: ['hsaer', '8aer'],
        phase: 'cad',
        type: 'googleDoc',
        points: 20,
        description: 'Document your completed C1 Wheel Hub using the Google Doc template. Record four key dimensions — bearing pocket diameter, counterbore diameter, clearance hole diameter, and tap hole diameter — and note what each controls (fit, function, or assembly). Attach sketches with dimensions and an isometric view screenshot.',
        // requirements removed — rubric shown in portfolio; section instructions live in the doc template
    },
    {
        id: 22,
        title: 'C2 — Wheel Hub Cap',
        unit: '02',
        week: 5,
        tracks: ['hsaer', '8aer'],
        phase: 'cad',
        type: 'googleDoc',
        points: 20,
        description: 'Document your completed C2 Wheel Hub Cap using the Component Design Google Doc template. For each key dimension, identify the feature and explain the fit or function it must achieve — the goal is to show you understand WHY the dimension matters, not just what the number is. In the version log, record the fit/function test result for each printed version (does the screw seat flush? do the pins lock the wheel?) and describe what you changed for the next iteration and why. Use calipers to diagnose what needs to change, not as the primary report. Excelling students: add a section describing your personalization decision and its design rationale.',
        requirements: [
            '── BASELINE ──────────────────────────────────────',
            'Key Dimension table: for each feature (e.g. pin diameter, counterbore depth, cap OD) state the fit or function it must achieve — show you know WHY it is a key dimension, not just its value',
            'Version log: at least one printed version physically fit-tested with the actual parts; record the test result (e.g. "pins seated — cap locked wheel; screw head proud — not flush") and what you changed for the next version with a reason (e.g. "deepened counterbore to 4.5 mm so screw sits flush")',
            'Calipers are a diagnostic tool — use them to figure out what to change, but the fit/function test result is what goes in the log',
            '── MINOR IMPROVEMENT (bonus) ─────────────────────',
            'Any thoughtful aesthetic or ergonomic enhancement: chamfers or fillets, embossed name/initials, decorative face pattern, or lightening holes that maintain structural integrity',
            '── SUBSTANTIAL IMPROVEMENT (full marks) ──────────',
            'A functional design decision beyond the baseline — modified pin geometry, a retention lip or snap feature, a recessed boss to reduce material while maintaining strength, or another engineering-justified change — with a written rationale explaining what you changed and why',
        ]
    },
    {
        id: 23,
        title: 'C3 — Motor Sleeve Mount',
        unit: '02',
        week: 4,
        tracks: ['hsaer'],
        phase: 'cad',
        type: 'googleDoc',
        points: 20,
        description: 'Document your completed Motor Sleeve Mount. Track the dimensions that control the motor fit — sleeve bore diameter, T-slot channel dimensions, and face screw hole positions.',
        // requirements removed — rubric shown in portfolio; section instructions live in the doc template
    },
    {
        id: 24,
        title: 'C4 — Robot Deck (Final)',
        unit: '02',
        week: 8,
        tracks: ['hsaer'],
        phase: 'cad',
        type: 'googleDoc',
        points: 20,
        description: 'Document your finalized Robot Deck. Track the key hole pattern dimensions and assembly evolution (v1-Base through v5-Final). Submit a full assembly screenshot with zero interference check collisions.',
        // requirements removed — rubric shown in portfolio; section instructions live in the doc template
    },
    {
        id: 25,
        title: 'C5 — Omni Wheel Mount',
        unit: '02',
        week: 6,
        tracks: ['hsaer'],
        phase: 'cad',
        type: 'googleDoc',
        points: 20,
        description: 'Document your completed Omni Wheel Mount. Track the dimensions that control axle fit and arm spacing, and submit the mount constrained to the deck in your assembly.',
        // requirements removed — rubric shown in portfolio; section instructions live in the doc template
    },
    {
        id: 26,
        title: 'C6 — IR Sensor Mount',
        unit: '02',
        week: 7,
        tracks: ['hsaer'],
        phase: 'cad',
        type: 'googleDoc',
        points: 20,
        description: 'Document your completed IR Sensor Mount. Track the dimensions that control sensor ground clearance and bracket geometry.',
        // requirements removed — rubric shown in portfolio; section instructions live in the doc template
    },
    {
        id: 27,
        title: 'C7 — Ultrasonic Sensor Mount',
        unit: '02',
        week: 7,
        tracks: ['hsaer'],
        phase: 'cad',
        type: 'googleDoc',
        points: 20,
        description: 'Document your completed Ultrasonic Sensor Mount — the final component before the deck is locked. Track the sensor bore dimensions and L-bracket geometry.',
        // requirements removed — rubric shown in portfolio; section instructions live in the doc template
    },
    // CAD Quiz Part 1 — practical. Hidden from deliverable lists; opened from the Quiz page (see QUIZ_PRACTICALS).
    {
        id: 28,
        title: 'CAD Quiz Practical — Motor L-Bracket',
        unit: '02',
        week: 8,
        tracks: ['hsaer', '8aer'],
        phase: 'cad',
        type: 'googleDoc',
        points: 10,
        hidden: true,
        aiGated: true,
        feedbackButtonLabel: 'Verify Work',
        description: 'Model an L-bracket mount for a motor in Fusion 360. The motor\'s output shaft needs a 15 mm clearance hole, and the motor face has four 4 mm mounting holes on a 32 mm circle pattern. The mounting flange is 8 mm thick with a 20 mm square hole pattern of 5.6 mm holes. Every sketch must be fully constrained.',
        descriptionByTrack: {
            '8aer': 'Model an L-bracket mount for a motor in Fusion 360. The motor\'s output shaft needs a 15 mm clearance hole, and the motor face has four 4 mm mounting holes on a 32 mm circle pattern. Extrude it 8 mm. Every sketch must be fully constrained.',
        },
        verifySteps: [
            'Paste your three screenshots into the doc (<strong>Print Screen</strong>, or <strong>Win+Shift+S</strong> then <strong>Ctrl+V</strong>): an isometric view of the finished part, a fully constrained sketch (all lines black), and the timeline.',
        ],
        verifyCheckText: 'AI looks at your screenshots for an isometric view and a fully constrained sketch.',
        partialCreditAfter: 2,   // Submit unlocks after this many checks, even without full marks
        checkLimit: 5,           // must match CAD_PRACTICAL_CHECK_LIMIT in google-apps-script.js
        checklistItems: [
            'My doc has an <strong>isometric view</strong>, a <strong>fully constrained sketch</strong> (all lines black), and the <strong>timeline</strong>.',
        ],
    },
    // ── Unit 3: Safety Certification ────────────────────────────────────
    {
        id: 31,
        title: 'Tool Safety Certifications',
        unit: '03',
        week: 10,
        tracks: ['hsaer', '8aer'],
        points: 50,
        phase: 'safety',
        description: 'Complete all required shop safety certifications before the build phase. Each certification requires passing the safety rules check and an observed hands-on demonstration with Mr. Bombich.',
        requirements: [
            'Drill press certification — safety rules + supervised demonstration',
            'Pedestal grinder certification — safety rules + supervised demonstration',
            'Hand drill certification — safety rules + supervised demonstration',
            'Safety quiz passed (end of Week 10) — OSHA, PPE, LOTO, SDS',
            'Signed certification card on file before Week 11 build phase begins'
        ]
    },
    // ── Unit 4 activity submissions (Google Doc, AI graded). Template: DELIVERABLE_DOC_TEMPLATE_147
    {
        id: 147,
        shortLabel: 'A4.7–4.8',
        title: 'A4.7–4.8 — Drive Straight + Driving Course',
        unit: '04',
        week: 16,
        points: 20,
        phase: 'programming',
        tracks: ['hsaer', '8aer'],
        type: 'googleDoc',
        description: 'Your own work from Activities 4.7 and 4.8, not the group\'s. Fill in your tables, then paste the code for your part of the driving course.',
        requirements: [
            'Drive straight: the math table and your 25-foot runs',
            'Turns: your turn math and spin tests (TURN_FIX)',
            'Your code: a def for driving straight, a def for turning, and the calls that drive your part of the course'
        ]
    },
    // ── Unit 4: Programming Basics — D4.1 (Lessons 4.1–4.3) ────────────
    {
        id: 41,
        title: 'D4.1 — Programming Basics: Lessons 4.1–4.3',
        unit: '04',
        week: 13,
        points: 50,
        phase: 'programming',
        tracks: ['hsaer'],
        description: 'Answer Q1–Q5 from Activities 4.1, 4.2, and 4.3. Answer from memory — you may look up syntax in the Pico 2W Reference, but not back at the activity guides.',
        requirements: [
            '4.1 Q1: What does while True: do, and why does every robot program need one?',
            '4.1 Q2: Why do we write Pin("LED", Pin.OUT) instead of Pin(25, Pin.OUT) on the Pico 2W?',
            '4.1 Q3: What is the REPL? Name one situation where you\'d use it instead of writing a full program in the editor.',
            '4.1 Q4: You want the LED to blink every 200 ms. What value do you pass to time.sleep()? What function could you use instead to avoid the conversion?',
            '4.1 Q5: Identify and write the corrected lines for the two bugs in the debug snippet from Activity 4.1.',
            '4.2 Q1: Name the four primitive data types used most often in MicroPython (int, float, bool, str). Give one concrete example value from the robot for each type.',
            '4.2 Q2: What is the difference between x = 5 and x = 5.0 in MicroPython? Describe one situation in a robot program where using the wrong type causes a bug.',
            '4.2 Q3: The expression duty = percent / 100 * 65535 produces a float, but duty_u16() expects an integer. Rewrite the expression using int() and explain why the conversion is required.',
            '4.2 Q4: A student writes speed = "75" and then passes it to set_speed(speed). What goes wrong, and how do you fix the assignment so speed holds the correct type?',
            '4.2 Q5: Identify and write the corrected lines for the two bugs in the debug snippet from Activity 4.2.',
            '4.3 Q1: What Python keyword starts every function definition?',
            '4.3 Q2: In def blink(duration_ms):, what is duration_ms? When you write blink(400), what value does duration_ms hold while the function runs?',
            '4.3 Q3: What does DRY stand for? Describe one specific example from Activity 4.3 where using a function let you follow the DRY principle.',
            '4.3 Q4: Can a function call another function? Trace the chain of calls that happens when your code executes sos() — list every function that runs and in what order.',
            '4.3 Q5: Identify and write the corrected lines for the two bugs in the debug snippet from Activity 4.3.',
        ]
    },
    // ── Unit 4: Programming Basics — D4.2 (Lessons 4.4–4.6) ────────────
    {
        id: 42,
        title: 'D4.2 — Programming Basics: Lessons 4.4–4.6',
        unit: '04',
        week: 15,
        points: 50,
        phase: 'programming',
        tracks: ['hsaer'],
        description: 'Answer Q1–Q5 from Activities 4.4, 4.5, and 4.6. Answer from memory — you may look up syntax in the Pico 2W Reference, but not back at the activity guides.',
        requirements: [
            '4.4 Q1: What does sw2.value() return when SW_2 is not pressed? When pressed? Why those specific values?',
            '4.4 Q2: Why can\'t you configure a pin as Pin.IN without also setting a pull resistor? What happens if you leave it out?',
            '4.4 Q3: SW_2 uses Pin.PULL_DOWN. If you changed it to Pin.PULL_UP, what would you need to change in the if statement to keep the same behavior? Why?',
            '4.4 Q4: The LED stays on all the time and nothing changes when you press the switch. List the three most likely causes you would check first.',
            '4.4 Q5: Identify and write the corrected lines for the two bugs in the debug snippet from Activity 4.4.',
            '4.5 Q1: What does PWM stand for? Explain how rapid on/off switching simulates lower power without changing voltage.',
            '4.5 Q2: duty_u16() accepts values 0–65535. What value gives 75% duty cycle? Show your calculation.',
            '4.5 Q3: What does freq() control in a PWM signal? Would you notice a difference between freq(10) and freq(1000) on an LED? Explain.',
            '4.5 Q4: Write the line inside set_brightness(percent) that calculates the duty value. Why is int() required?',
            '4.5 Q5: Identify the two bugs in the debug snippet from Activity 4.5 and write the corrected version of each line.',
            '4.6 Q1: In motor.py, the drive(left, right) function takes two speed values. What range do these values accept, and what does 0 mean for each motor?',
            '4.6 Q2: Write the drive() call that makes L.E.O. turn right in place. Explain which motor runs forward and which runs backward, and why.',
            '4.6 Q3: You call drive(60, 60) but the robot curves left instead of going straight. Name two hardware causes and one software fix you would try first.',
            '4.6 Q4: How do you bring L.E.O. to a full stop using motor.py? Write the exact call and explain what it sets internally.',
            '4.6 Q5: Identify and write the corrected lines for the two bugs in the debug snippet from Activity 4.6.',
        ]
    },
    // ── Unit 4: IMU Navigation (D4.3) ───────────────────────────────────
    {
        id: 43,
        title: 'D4.3 — IMU Navigation',
        unit: '04',
        week: 18,
        points: 50,
        phase: 'tuning',
        tracks: ['hsaer'],
        description: 'Demonstrate IMU-guided robot motion to Mr. Bombich, then answer the reflection questions. All demonstrations must be signed off before the end of Week 18.',
        requirements: [
            'Drive straight ≥2 m using IMU heading hold — within ±5° of starting heading (demonstrated to Mr. Bombich)',
            'Execute a 90° tank turn within ±10° of target using tank_turn() — demonstrated to Mr. Bombich',
            'Drive a complete square using tank_turn(90) — demonstrated to Mr. Bombich',
            'Explain how gyro integration gives you a heading: what is being accumulated each loop, and why does the heading drift over time?',
            'Describe one tuning decision you made (turn speed, loop delay, or stop threshold) and the specific effect it had on your robot\'s behavior'
        ]
    },
    // ── Unit 4: Ultrasonic (D4.4) ────────────────────────────────────────
    {
        id: 44,
        title: 'D4.4 — Ultrasonic: Obstacle & Wall Following',
        unit: '04',
        week: 21,
        points: 50,
        phase: 'ultrasonic',
        tracks: ['hsaer'],
        description: 'Demonstrate ultrasonic-based robot behaviors to Mr. Bombich, then answer the reflection questions. All demonstrations must be signed off before the end of Week 21.',
        requirements: [
            'Obstacle detection: robot stops within 20 cm of an obstacle placed in its path — demonstrated to Mr. Bombich',
            'Obstacle avoidance: robot detects the obstacle, turns, and clears it without contact — demonstrated to Mr. Bombich',
            'Wall following: robot maintains a target distance from a wall for ≥2 m — demonstrated to Mr. Bombich',
            'Explain what happens to wall-following behavior when Kp is too large. What happens when it is too small?',
            'Describe one specific iteration you made to your obstacle or wall-following code and explain what changed in the robot\'s behavior'
        ]
    },
    // ── Unit 4: Line Following Practical ────────────────────────────────
    {
        id: 52,
        title: 'Line Following Practical',
        unit: '04',
        week: 23,
        points: 75,
        phase: 'linefollow',
        tracks: ['hsaer'],
        description: 'Demonstrate PID-tuned line following on the course, then answer the reflection questions. Practical demonstration to Mr. Bombich must be completed before the end of Week 23.',
        requirements: [
            'Robot completes the course lap without losing the line (practical demonstration signed off by Mr. Bombich)',
            'Explain how you determined your Kp value — what happened when it was too low? Too high?',
            'Describe the role of the derivative term (Kd): what does it prevent, and how did adding it change your robot\'s behavior?',
            'What is per-sensor threshold calibration and why must it be done before running PID line following?',
            'Describe one specific iteration you made to your code or hardware during tuning and what improved'
        ]
    },
    // ── Unit 7: Electrical Systems ───────────────────────────────────────
    {
        id: 71,
        title: 'D7.1 — Multimeter Lab',
        unit: '07',
        week: 25,
        points: 25,
        phase: 'electrical',
        tracks: ['hsaer'],
        description: 'Complete the multimeter lab: measure voltage, current, and resistance in two circuits, and record all data with correct units.',
        requirements: [
            'Measure DC voltage across a 9V battery — record V reading',
            'Measure resistance of two resistors — record Ω readings before and after connecting to circuit',
            'Measure current through an LED circuit — record mA reading',
            'Completed data table with measured values, expected values, and percent error for each measurement',
            'Answer: why must you change the meter mode (V / A / Ω) between measurements instead of using one setting for all?'
        ]
    },
    {
        id: 72,
        title: 'D7.2 — LED Circuit: Schematic + Build + Calculations',
        unit: '07',
        week: 26,
        points: 30,
        phase: 'electrical',
        tracks: ['hsaer'],
        description: 'Design and build an LED circuit on a breadboard, draw the schematic, and show the current-limiting resistor calculation.',
        requirements: [
            'Resistor calculation: show the formula R = (Vs − Vf) / If and your substituted values',
            'Hand-drawn schematic with correct symbols for battery, resistor, and LED — labeled with values',
            'Photo of completed breadboard circuit with LED lit',
            'Parallel extension (if completed): calculate equivalent resistance for two LEDs in parallel and confirm with the multimeter',
            'Reflection: what happens to LED brightness and current when you reduce the resistor value? Why?'
        ]
    },
    // ── Unit 8: Mechanisms (HSAER — Weeks 27–30) ────────────────────────
    {
        id: 86,
        title: 'D8.1 — Simple Machines + Pulleys: IMA Calculations',
        unit: '08',
        week: 28,
        points: 30,
        phase: 'mechanisms',
        tracks: ['hsaer'],
        description: 'Calculate the Ideal Mechanical Advantage for simple machines and pulley systems from lessons 8.1–8.5.',
        requirements: [
            'IMA calculation for a class-2 lever: label effort, fulcrum, and load positions; show IMA = d_effort / d_load',
            'IMA calculation for a wheel and axle: identify the wheel radius and axle radius; show IMA = R_wheel / R_axle',
            'IMA for a fixed pulley system: draw the rope-segment diagram and state IMA',
            'IMA for a compound pulley (movable + fixed): draw the diagram and show IMA = rope segments supporting the load',
            'Gear ratio for a 2-stage gear train: identify tooth counts; calculate ratio for each stage and overall ratio'
        ]
    },
    {
        id: 87,
        title: 'D8.2 — Tug of War: Design Sketch + Test Results + Reflection',
        unit: '08',
        week: 29,
        points: 30,
        phase: 'mechanisms',
        tracks: ['hsaer'],
        description: 'Design a gear train for the Tug of War challenge, build and test it, and document results.',
        requirements: [
            'Labeled design sketch showing gear train layout with tooth counts',
            'Calculated gear ratio and predicted output torque',
            'Test result: did your robot win, lose, or draw? Record the match outcome',
            'Reflection: how did your actual performance compare to your prediction? What would you change?',
            'Identify one tradeoff: if you had increased the gear ratio further, what would have improved and what would have suffered?'
        ]
    },
    {
        id: 88,
        title: 'D8.3 — Fix Fran\'s Farm: Problem Selection + Pitch',
        unit: '08',
        week: 30,
        points: 25,
        phase: 'mechanisms',
        tracks: ['hsaer'],
        description: 'Select one Fix Fran\'s Farm challenge, apply a simple machine or mechanism to solve it, and present your solution.',
        requirements: [
            'State the problem you chose (hay pulley / mill gear train / gate latch) and why',
            'Identify the simple machine(s) or mechanism type used in your solution',
            'Labeled sketch or CAD screenshot of your solution',
            'Calculate the IMA or gear ratio your solution provides',
            'Pitch: 2–3 sentence "investor pitch" explaining how your solution benefits Fran'
        ]
    },
    // ── Unit 8: Servo Design Brief ───────────────────────────────────────
    {
        id: 55,
        shortLabel: 'D8.4',
        title: 'Servo Project Design Brief',
        unit: '08',
        week: 31,
        points: 50,
        phase: 'servo',
        tracks: ['hsaer'],
        description: 'Complete a design brief for your motorized mechanism project before beginning construction. Must be approved by Mr. Bombich before you start building.',
        requirements: [
            'Problem statement: describe in 2–3 sentences what your mechanism will do and why',
            'At least 3 measurable criteria (e.g., servo must rotate ≥90°, arm must lift ≥100g, cycle time < 5 s)',
            'At least 2 constraints (e.g., must fit within 20×20 cm footprint, must use provided servo, must run on Pico 2W)',
            'At least 2 labeled concept sketches showing different design approaches',
            'Decision matrix or written justification explaining which concept you chose and why'
        ]
    },
    // ── Unit 8: Servo Build Project ──────────────────────────────────────
    {
        id: 53,
        shortLabel: 'D8.5',
        title: 'Servo Mechanism Project',
        unit: '08',
        week: 33,
        points: 100,
        phase: 'servo',
        tracks: ['hsaer'],
        description: 'Design, build, and program a mechanism driven by one or more servo motors. Final demo and submission due end of Week 33.',
        requirements: [
            'Design brief: problem statement, at least 3 measurable criteria, at least 2 constraints',
            'Photo or short video of your completed mechanism in operation',
            'MicroPython code submitted — servo sweeps through the required range, organized with functions, no dead code',
            'Explain your design rationale: how did you choose your servo horn position, linkage geometry, or range of motion?',
            'Document at least one iteration: what didn\'t work, what you changed, and what improved'
        ]
    },
    // ── Unit 5: AI & Machine Learning ───────────────────────────────────
    {
        id: 54,
        title: 'Teachable Machine Project',
        unit: '05',
        week: 24,
        points: 50,
        phase: 'ai',
        tracks: ['hsaer'],
        description: 'Train a 3-class image classifier using Google Teachable Machine, deliberately build a biased model to observe its failure modes, then answer the reflection questions.',
        requirements: [
            'Name your 3 image classes and explain why each produces visually distinct training samples',
            'Describe what happened when you tested with an unexpected or ambiguous input — was the failure in the algorithm, the training data, or both?',
            'Describe the biased model you built in Step 6 — which class suffered most, and why does training sample count affect accuracy?',
            'Identify who bears responsibility when a biased model causes real harm: the data collector, the engineer who deployed it, or the company?',
            'What would you do differently in a production model compared to this 5-minute classroom activity?'
        ]
    },
    // ── Unit 9: Capstone Project (HSAER — Weeks 34–37) ──────────────────
    {
        id: 91,
        title: 'D9.1 — Capstone Design Brief',
        unit: '09',
        week: 34,
        points: 25,
        phase: 'capstone',
        tracks: ['hsaer'],
        description: 'Identify a real problem to solve, interview your "client," and write a formal design brief before any building begins.',
        requirements: [
            'Problem statement: 2–3 sentences describing what you are designing and for whom',
            'At least 3 measurable criteria (specific, testable — e.g., must lift 500g, must fit on a standard desk)',
            'At least 2 constraints (budget, materials available, time, size)',
            'Client/user interview notes — at least 3 questions asked and answers recorded',
            'Teacher feasibility check signed before starting build'
        ]
    },
    {
        id: 92,
        title: 'D9.2 — Capstone Progress Check',
        unit: '09',
        week: 36,
        points: 20,
        phase: 'capstone',
        tracks: ['hsaer'],
        description: 'Mid-project checkpoint: show your current build state and document what remains.',
        requirements: [
            'Photo of current build showing measurable progress (not just materials laid out)',
            'Progress log: what is complete, what is in progress, what still needs to be done',
            'Identify the biggest risk or unknown remaining in your project',
            'Updated timeline: what will you complete in the remaining week?',
            'Teacher sign-off that project is on track for completion'
        ]
    },
    {
        id: 93,
        title: 'D9.3 — Capstone Presentation + Final Portfolio',
        unit: '09',
        week: 37,
        points: 50,
        phase: 'capstone',
        tracks: ['hsaer'],
        description: 'Present your completed capstone project and submit your finalized portfolio.',
        requirements: [
            'Live demonstration or working prototype shown to class + invited audience',
            'Presentation covers: problem, design brief, process, challenges overcome, and final result',
            'All portfolio deliverables complete and reflections written',
            'Self-grade review completed',
            'Photo or short video of the completed project submitted to portfolio'
        ]
    },
    // ── 8AER Units 2 / 3 / 4 (unique to 8AER pacing) ────────────────────
    {
        id: 89,
        shortLabel: 'D2.3',
        title: 'Robot Assembly',
        unit: '02',
        week: 5,
        tracks: ['8aer'],
        phase: 'cad',
        points: 20,
        description: 'Document your completed Fusion 360 robot assembly. Submit a full-assembly screenshot with all major components in place — Robot Deck, C1 Wheel Hubs, C2 Wheel Hub Caps, caster, motor mounts, and electronics board mount. Include a brief log of any adjustments made to make components fit together.',
    },
    {
        id: 90,
        shortLabel: 'D4.1',
        title: 'Blink (A4.1)',
        unit: '04',
        week: 9,
        tracks: ['8aer'],
        phase: 'programming',
        points: 25,
        description: 'Write and upload a MicroPython program that blinks the onboard LED on and off. Your code must run in a loop, use utime.sleep() to control timing, and include at least one comment explaining what each section does.',
    },
    {
        id: 94,
        shortLabel: 'D4.2',
        title: 'SOS with Functions (A4.3)',
        unit: '04',
        week: 10,
        tracks: ['8aer'],
        phase: 'programming',
        points: 25,
        description: 'Write a MicroPython program that outputs the SOS Morse code pattern using named functions. Define separate functions for dot(), dash(), and letter_gap(), then call them in sequence to produce the full SOS pattern.',
    },
    {
        id: 95,
        shortLabel: 'D4.3',
        title: 'Robot Drives a Square',
        unit: '04',
        week: 11,
        tracks: ['8aer'],
        phase: 'programming',
        points: 30,
        description: 'Program your physical robot to drive a square path. Write drive_forward(), turn_left(), and stop() functions using the H-bridge motor controller, then call them in sequence with utime.sleep_ms() for timing. Submit your code and a photo or short video of your robot completing the square.',
    },
    {
        id: 96,
        shortLabel: 'D4.4',
        title: 'Robot Driving Challenge',
        unit: '04',
        week: 12,
        tracks: ['8aer'],
        phase: 'programming',
        points: 40,
        description: 'Complete the timed obstacle course with your robot. Submit your final drive program, a photo or video of a successful run, and a written reflection describing at least one iteration you made — what wasn\'t working, what you changed, and what improved.',
    },
    // ── Unit 8: Mechanisms (8AER — Weeks 14–18) ─────────────────────────
    {
        id: 81,
        title: 'Gear Ratio Calculation Sheet',
        unit: '08',
        week: 14,
        tracks: ['8aer'],
        phase: 'mechanisms',
        description: 'Calculate input and output RPM for a 2-stage gear train using teacher-provided gear STL files. Show all work for each stage.',
        requirements: [
            'Identify the number of teeth on each gear in both stages',
            'Calculate the gear ratio for each stage (driven ÷ driver)',
            'Calculate the overall gear ratio (stage 1 × stage 2)',
            'Calculate output RPM given the motor input RPM',
            'Show all calculations with correct units',
        ]
    },
    {
        id: 82,
        title: 'Mechanism CAD Housing + Reflection',
        unit: '08',
        week: 15,
        tracks: ['8aer'],
        phase: 'mechanisms',
        description: 'Design a housing or output arm in Fusion 360 to hold the teacher-provided gear train. Print, assemble, and document.',
        requirements: [
            'F360 file: housing or arm designed to mount the 2-stage gear train',
            'Screenshot: isometric view of the completed housing/arm',
            'Printed and assembled — photo of assembled mechanism',
            'Reflection: how does your measured actual MA compare to your calculated MA? What caused any difference?',
        ]
    },
    {
        id: 83,
        title: 'Holiday 3D Print',
        unit: '08',
        week: 16,
        tracks: ['8aer'],
        phase: 'mechanisms',
        description: 'Design and print a small take-home item — ornament, keychain, name plate, or similar. Teacher approval required before printing.',
        requirements: [
            'Original design in Fusion 360 (not downloaded from Thingiverse)',
            'Teacher approval received before slicing',
            'Completed print — photo of finished item',
        ]
    },
    {
        id: 84,
        title: 'Pulley System — Ratio & CAD',
        unit: '08',
        week: 17,
        tracks: ['8aer'],
        phase: 'mechanisms',
        description: 'Calculate belt/chain drive ratios using teacher-provided pulley files, then design a CAD linkage or crank arm.',
        requirements: [
            'Pulley ratio calculation: driven ÷ driver for your pulley system — show all work',
            'F360 file: linkage or crank arm CAD — screenshot of completed part',
            'Assembled pulley system — photo of build',
        ]
    },
    {
        id: 85,
        title: 'Mechanism Showcase — Portfolio Evidence',
        unit: '08',
        week: 18,
        tracks: ['8aer'],
        phase: 'mechanisms',
        description: 'Photograph and document your gear or pulley system mounted to the robot frame or stand. Write a peer-reviewed caption.',
        requirements: [
            'Photo: mechanism mounted to robot frame or stand (clear shot of gears/pulleys)',
            'Caption: identify the mechanism type, state the overall ratio, and describe what the mechanism does to motor output',
            'Peer review: one classmate signs off on your caption accuracy',
        ]
    },
    // ── DBL: Unit 2 CAD — Fidget Spinner (P1) ────────────────────────────
    // D1.0 (id:10) and D1.1 (id:11) are shared with other tracks — no duplicate entries needed.
    {
        id: 421,
        title: 'D2.1 — Spinner Body CAD File',
        unit: '02',
        week: 3,
        points: 20,
        phase: 'cad',
        tracks: ['dbl'],
        type: 'googleDoc',
        description: 'Document your completed Spinner Body using the Google Doc template. Record three key dimensions — bearing pocket diameter, body thickness, and center to end of arm distance — and note what each controls (fit, function, or assembly). Attach sketches with dimensions and an isometric view screenshot.',
    },
    {
        id: 422,
        title: 'Doorstop — Design Brief',
        unit: '02',
        week: 5,
        points: 20,
        phase: 'cad',
        tracks: ['dbl'],
        type: 'googleDoc',
        description: 'Complete a Design Brief for your classroom doorstop project using the Design Brief Google Doc template. Define the problem statement, identify constraints and criteria, sketch at least two concept designs, and use a decision matrix to select your best concept.',
    },
    {
        id: 423,
        title: 'Doorstop — CAD Model',
        unit: '02',
        week: 6,
        points: 20,
        phase: 'cad',
        tracks: ['dbl'],
        type: 'googleDoc',
        description: 'Document your completed doorstop CAD model using the Component Design Google Doc template. Record four key dimensions, note what each controls, and include your iteration log with caliper measurements from your printed version(s).',
    },
    {
        id: 424,
        title: 'D2.4 — Doorstop Final Documentation',
        unit: '02',
        week: 8,
        points: 4,
        phase: 'cad',
        tracks: ['dbl'],
        type: 'googleDoc',
        aiGated: true,
        feedbackButtonLabel: 'Verify Work',
        folderUrl: 'https://drive.google.com/drive/folders/1QXD5080pfZA5mnEgnGxaNXxLXY6tk9Py',
        description: 'Document your final 3D-printed doorstop. Record print settings from Bambu Studio, insert a photo of the finished part, answer whether it holds the door, and paste Drive links to your .f3d and .3mf files. Then upload those files to the class Drive folder.',
    },
    {
        id: 425,
        shortLabel: 'D2.5',
        title: 'D2.5 — Wedge Physics Activity',
        unit: '02',
        week: 9,
        points: 10,
        phase: 'cad',
        tracks: ['dbl'],
        alwaysOpen: true,
        description: 'Apply the physics of the wedge simple machine to your doorstop. Record your wedge dimensions, calculate mechanical advantage and floor normal force, and check whether your design is self-locking on tile, hardwood, and carpet.',
    },
    // CAD Quiz Part 1 — practical. Hidden from deliverable lists; opened from the Quiz page (see QUIZ_PRACTICALS).
    {
        id: 426,
        title: 'CAD Quiz Practical — Doorstop Wedge',
        unit: '02',
        week: 9,
        points: 10,
        phase: 'cad',
        tracks: ['dbl'],
        type: 'googleDoc',
        hidden: true,
        aiGated: true,
        feedbackButtonLabel: 'Verify Work',
        description: 'Model a doorstop wedge in Fusion 360 with an 8° slope and a length of 100 mm. The door has a 13 mm gap, so give it a maximum height that will stop the door. Extrude it 25 mm, then add text to one side and cut extrude the text 1 mm deep. Every sketch must be fully constrained.',
        verifySteps: [
            'Paste your three screenshots into the doc (<strong>Print Screen</strong>, or <strong>Win+Shift+S</strong> then <strong>Ctrl+V</strong>): an isometric view of the finished part, a fully constrained sketch (all lines black), and the timeline.',
        ],
        verifyCheckText: 'AI looks at your screenshots for an isometric view and a fully constrained sketch.',
        partialCreditAfter: 2,   // Submit unlocks after this many checks, even without full marks
        checkLimit: 5,           // must match CAD_PRACTICAL_CHECK_LIMIT in google-apps-script.js
        checklistItems: [
            'My doc has an <strong>isometric view</strong>, a <strong>fully constrained sketch</strong> (all lines black), and the <strong>timeline</strong>.',
        ],
    },
    // Fusion 360 tutorials (week 11): soda bottle (Day 2) + phone case (Day 10)
    {
        id: 427,
        shortLabel: 'D2.6',
        title: 'D2.6 — Fusion 360 Tutorials: Soda Bottle + Phone Case',
        unit: '02',
        week: 11,
        points: 20,
        phase: 'cad',
        tracks: ['dbl'],
        alwaysOpen: true,
        type: 'googleDoc',             // template: DELIVERABLE_DOC_TEMPLATE_427
        aiGated: true,
        feedbackButtonLabel: 'Verify Work',
        description: 'Turn in screenshots of the two Fusion 360 models you built from the "Fusion in 30 Days" videos: the soda bottle (Day 2) and the phone case (Day 10).',
        verifySteps: [
            'Paste two screenshots into the doc (<strong>Print Screen</strong>, or <strong>Win+Shift+S</strong> then <strong>Ctrl+V</strong>): your finished <strong>soda bottle</strong> and your finished <strong>phone case</strong>, each in a 3D view.',
        ],
        verifyCheckText: 'AI looks at your screenshots for a finished soda bottle and a finished phone case.',
        partialCreditAfter: 2,   // Submit unlocks after this many checks, even without full marks
        checkLimit: 5,           // must match CAD_PRACTICAL_CHECK_LIMIT in google-apps-script.js
        checklistItems: [
            'My doc has a screenshot of my finished <strong>soda bottle</strong> and my finished <strong>phone case</strong>.',
        ],
    },
    // Fusion 360 tutorials (week 12): ice cube tray + coat hanger (paperclip sweep skill applied)
    {
        id: 428,
        shortLabel: 'D2.7',
        title: 'D2.7 — Fusion 360: Ice Cube Tray + Coat Hanger',
        unit: '02',
        week: 12,
        points: 20,
        phase: 'cad',
        tracks: ['dbl'],
        alwaysOpen: true,
        type: 'googleDoc',             // template: DELIVERABLE_DOC_TEMPLATE_428
        aiGated: true,
        feedbackButtonLabel: 'Verify Work',
        description: 'Turn in isometric screenshots of two Fusion 360 models: the ice cube tray from the tutorial, and the coat hanger you designed using the sweep skill from the paperclip tutorial.',
        verifySteps: [
            'In Fusion, click the <strong>Home</strong> icon on the ViewCube so each model is in an <strong>isometric view</strong>.',
            'Paste two screenshots into the doc (<strong>Win+Shift+S</strong> then <strong>Ctrl+V</strong>): your finished <strong>ice cube tray</strong> and your finished <strong>coat hanger</strong>.',
        ],
        verifyCheckText: 'AI looks at your screenshots for a finished ice cube tray and a finished coat hanger, each in an isometric view.',
        partialCreditAfter: 2,   // Submit unlocks after this many checks, even without full marks
        checkLimit: 5,           // must match CAD_PRACTICAL_CHECK_LIMIT in google-apps-script.js
        checklistItems: [
            'My doc has an <strong>isometric</strong> screenshot of my finished <strong>ice cube tray</strong> and my finished <strong>coat hanger</strong>.',
        ],
    },
    // ── DBL: Unit 3 Safety ────────────────────────────────────────────────
    {
        id: 431,
        title: 'D3.1 — Tool Cert Card',
        unit: '03',
        week: 6,
        points: 50,
        phase: 'safety',
        tracks: ['dbl'],
        description: 'Complete all required shop safety certifications before using any fabrication equipment.',
        requirements: [
            '3D printer safety + operator cert — supervised demonstration',
            'Hand tools cert: files, calipers, drill press — safety rules + observed use',
            'CNC router awareness: safety rules, what the machine does, toolpath concepts',
            'xTool laser awareness: safety rules, fire extinguisher location, emergency stop',
            'Signed certification card on file before Week 7 fabrication begins'
        ]
    },
    // ── DBL: Unit 7 Electrical Systems ───────────────────────────────────
    {
        id: 472,
        shortLabel: 'D7.1',
        title: 'D7.1 — Ohm\'s Law & LED Circuits Activity',
        unit: '07',
        week: 10,
        points: 20,
        phase: 'electrical',
        tracks: ['dbl'],
        alwaysOpen: true,
        description: 'Do the Ohm\'s Law math first (Q1–Q5), then build your Q4 and Q5 circuits in Tinkercad Circuits to prove your predictions. Kit resistors: 100, 120, 150, 180, 220, 270, 330, 390, 470 Ω, and 1 kΩ. When choosing a resistor, pick the smallest kit value that is at least as large as your calculated R — rounding up keeps the current at or below the target.',
        requirements: [
            'Q1–Q5: for each calculation, write the formula, plug in your numbers, and give the answer with units (V, mA, or Ω)',
            'Challenge 1 + Challenge 2: build each circuit in Tinkercad, measure the current with the multimeter, and compare it to your prediction',
            'Build both circuits while signed in to our Tinkercad class so Mr. Bombich can open them',
            'Scoring: Q1–Q5 = 2 pts each · each challenge = 5 pts (circuit wired correctly, reading recorded, comparison explained)',
        ],
        questionsLabel: 'Part 1 — Do the Math (Q1–Q5)',
        questionsIntro: 'Show the formula, your numbers plugged in, and the answer with units. Use the kit resistor list above.',
        questions: [
            'A 9 V battery is connected across a 470 Ω resistor. How much current flows? Give your answer in mA.',
            'A resistor is connected to a 5 V supply, and the multimeter reads 22.7 mA. What is the resistance?',
            {
                text: 'A blue LED (V<sub>f</sub> = 3.2 V) runs from a 9 V battery at a target of 20 mA.',
                parts: [
                    { label: '(a) Calculate R.', placeholder: 'Formula → numbers plugged in → answer in Ω' },
                    { label: '(b) Choose the kit resistor.', placeholder: 'Kit resistor in Ω' },
                    { label: '(c) Calculate the actual current with that resistor.', placeholder: 'Formula → numbers plugged in → answer in mA' },
                    { label: '(d) Why not use the next-smaller kit value? Show the current it would give.', placeholder: 'Current with the smaller resistor (mA), then one sentence' },
                ],
            },
            {
                text: '<strong>Challenge 1 prediction.</strong> Two green LEDs (V<sub>f</sub> = 2.2 V each) are wired in series with one resistor on a 9 V battery, target 20 mA.',
                parts: [
                    { label: '(a) What is the total LED voltage?', placeholder: 'Add the LED voltages → answer in V' },
                    { label: '(b) Calculate R.', placeholder: 'Formula → numbers plugged in → answer in Ω' },
                    { label: '(c) Choose the kit resistor.', placeholder: 'Kit resistor in Ω' },
                    { label: '(d) Predict the current with that resistor.', placeholder: 'Formula → numbers plugged in → answer in mA' },
                ],
            },
            {
                text: '<strong>Challenge 2 prediction.</strong> A 5 V supply powers two LEDs in parallel, each in its own branch with its own resistor: a red LED (V<sub>f</sub> = 2.0 V) and a blue LED (V<sub>f</sub> = 3.2 V), target 15 mA each.',
                parts: [
                    { label: '(a) Red branch: calculate R.', placeholder: 'Formula → numbers plugged in → answer in Ω' },
                    { label: '(b) Red branch: choose the kit resistor.', placeholder: 'Kit resistor in Ω' },
                    { label: '(c) Blue branch: calculate R.', placeholder: 'Formula → numbers plugged in → answer in Ω' },
                    { label: '(d) Blue branch: choose the kit resistor.', placeholder: 'Kit resistor in Ω' },
                    { label: '(e) Predict the red branch current.', placeholder: 'Formula → numbers plugged in → answer in mA' },
                    { label: '(f) Predict the blue branch current.', placeholder: 'Formula → numbers plugged in → answer in mA' },
                    { label: '(g) Predict the total current from the supply (add the branches).', placeholder: 'Red + blue → answer in mA' },
                ],
            },
        ],
        challengesLabel: 'Part 2 — Prove It in Tinkercad',
        challengesIntro: 'Open our class: <a href="https://www.tinkercad.com/joinclass/4GFGSGMWW" target="_blank" rel="noopener" style="font-weight:600;">Join Tinkercad Class →</a> Then go to Circuits → Create new Circuit. Put the multimeter in <strong>current (A)</strong> mode and wire it <strong>in series</strong> with the part you are measuring, then click <strong>Start Simulation</strong>.',
        hidePhotos: true,
        hideLinks: true,
        challenges: [
            {
                title: 'Challenge 1 — Series Pair (your Q4 circuit)',
                prompt: '9 V battery → your Q4 resistor → two green LEDs in series → back to the battery. Record: the resistor you used, your predicted current, the simulated current, and one sentence on why they match or differ.',
            },
            {
                title: 'Challenge 2 — Parallel Pair (your Q5 circuit)',
                prompt: 'Power Supply set to 5 V. Red LED + its resistor in one branch, blue LED + its resistor in a second branch. Measure each branch current (move the meter), then the total. Record predicted vs. simulated for all three, and explain what happens to the other LED if you delete one branch. Your blue branch will probably read lower than predicted — use your reading to find the blue LED\'s real voltage: V<sub>R</sub> = I × R, then V<sub>f</sub> = 5 V − V<sub>R</sub>.',
            },
        ],
    },
    {
        id: 471,
        shortLabel: 'D7.2',
        title: 'D7.2 — Unit 7 Lab Results',
        unit: '07',
        week: 11,
        points: 40,
        phase: 'electrical',
        tracks: ['dbl'],
        description: 'Submit completed lab data tables and reflection questions from Unit 7 (L7.1–L7.7).',
        requirements: [
            'Multimeter lab (L7.1): measured V, I, R values — data table with correct units',
            'Breadboard diagram (L7.2): sketch of your completed LED breadboard circuit',
            'LED circuit calculation (L7.3): R = (Vs − Vf) / If — show all work',
            'Ohm\'s law lab (L7.4): measured vs. calculated current — percent error for two circuits',
            'Series/parallel comparison (L7.5–L7.6): completed comparison table + KCL/KVL check'
        ]
    },
    // ── DBL: Unit 8 Mechanisms — Fix Fran's Farm ─────────────────────────
    {
        id: 481,
        title: 'D8.1 — Fix Fran\'s Farm',
        unit: '08',
        week: 29,
        points: 30,
        phase: 'mechanisms',
        tracks: ['dbl'],
        description: 'Choose a Fix Fran\'s Farm challenge, apply a mechanism, and pitch your solution.',
        requirements: [
            'Challenge selected (hay pulley / mill gear train / gate latch) — reason stated',
            'Mechanism type identified and IMA or gear ratio calculated',
            'Labeled sketch or CAD screenshot of your solution',
            'EDP sprint: brief, design, build, and test steps documented',
            'Investor pitch: 2–3 sentences explaining how your solution benefits Fran'
        ]
    },
    // ── DBL: Project 2 — Christmas Ornament / Gift ────────────────────────
    // LED test-fit log: shroud OD once (fixed) + test fitter ID for every test print. Template: DELIVERABLE_DOC_TEMPLATE_480
    {
        id: 480,
        shortLabel: 'P2.0',
        title: 'P2.0 — LED Dimensions + Test Fit Log',
        unit: 'p2',
        week: 12,
        points: 10,
        phase: 'ornament',
        tracks: ['dbl'],
        alwaysOpen: true,
        type: 'googleDoc',
        aiGated: true,
        feedbackButtonLabel: 'Verify Work',
        description: 'Record your LED measurements and every test print. Write the LED shroud outside diameter (OD) once. Then, for each iteration, record the hole size: the test fitter inside diameter (ID), the offset from the shroud OD, or the measured diameter of your print. Typed or visible in a screenshot both count.',
        verifySteps: [
            'Measure the LED shroud OD with calipers and write it in mm.',
            'For each test print, log the hole size (ID, offset, or measured diameter; typed or in a screenshot) and how it fit.',
        ],
        verifyCheckText: 'AI checks for the shroud OD (once) and a test fitter ID or offset for every iteration.',
        checklistItems: [
            'My doc has the <strong>LED shroud OD</strong>, and every iteration has a <strong>test fitter ID</strong> (or offset).',
        ],
    },
    // One short scope document (not a full design brief). Template: DELIVERABLE_DOC_TEMPLATE_482
    {
        id: 482,
        shortLabel: 'P2.1',
        title: 'P2.1 — Scope Document',
        unit: 'p2',
        week: 14,
        points: 10,
        phase: 'ornament',
        tracks: ['dbl'],
        type: 'googleDoc',
        description: 'One short document, 1–2 sentences per section. Scope: what you are making, the parts of your assembly and how they join, and how many grams of filament you expect to use (100 g max). Design intent: what the ornament should feel like or do, and one choice you made on purpose, with the reason. Recipient: a real person or specific group, and how something about them shaped your design. Due Mon Nov 30.',
    },
    {
        id: 483,
        shortLabel: 'P2.2',
        title: 'P2.2 — F360 Model + Bambu Studio Screenshot',
        unit: 'p2',
        week: 14,
        points: 10,
        phase: 'ornament',
        tracks: ['dbl'],
        type: 'googleDoc',             // template: reuses DELIVERABLE_DOC_TEMPLATE_427 (D2.6/D2.7 screenshot doc)
        description: 'Your finished ornament/gift model, sliced and ready to print. Paste both screenshots into your doc (<strong>Win+Shift+S</strong> then <strong>Ctrl+V</strong>). Turn it in before your final print goes in the queue.',
        requirements: [
            'F360 screenshot: final model in isometric view, with the LED in its pocket',
            'Bambu Studio screenshot: slicing preview showing 100 g of filament or less'
        ]
    },
    {
        id: 484,
        shortLabel: 'P2.3',
        title: 'P2.3 — Finished Ornament',
        unit: 'p2',
        week: 15,
        points: 10,
        phase: 'ornament',
        tracks: ['dbl'],
        type: 'googleDoc',             // template: reuses DELIVERABLE_DOC_TEMPLATE_427 (same doc as P2.2)
        description: 'Your finished ornament/gift. Put two photos in your doc (<strong>Insert → Image</strong>) and type how many grams of filament it used. Due Fri Dec 11.',
        requirements: [
            'Photo: finished piece in normal light',
            'Photo: finished piece with the LED on in a dim room',
            'Filament used: the actual grams for the finished piece'
        ]
    },
    // ── DBL: Project 3 — Edge-Lit Acrylic LED Sign ───────────────────────
    {
        id: 491,
        shortLabel: 'P3.1',
        title: 'P3.1 — Design & Engineering Brief',
        unit: 'p3',
        week: 17,
        points: 20,
        phase: 'sign',
        tracks: ['dbl'],
        description: 'Plan your edge-lit acrylic sign and explain every choice with ray optics (refraction, critical angle, total internal reflection) before any CNC work. Use the Design & Engineering Brief (sections 1–7) and your Optics Lab results.',
        requirements: [
            'Design statement: what the sign shows, who it is for, panel size and thickness, cast acrylic with its critical angle (about 42.2°)',
            'Edge polishing: which edge is lit, how it will be finished, and why a smooth edge lets more light in, citing your edge-finish coupon',
            'Engraving: bit (V-bit angle or ball end mill size) with the groove-wall tilt it makes, groove depth, lines vs. cleared areas, and front or back face (mirrored if back), each explained with surface normals and the critical angle',
            'LED placement: which edge, number of LEDs, gap to the edge, and how hot spots are hidden, citing your coupon data',
            'Contrast: two things that could make the clear areas glow (they break total internal reflection) and how you will prevent each',
            'Ray diagram of your own sign with at least 3 labeled rays: trapped at a smooth face, escaping at a groove, reaching the far edge',
            'Prediction: where the sign will be brightest and dimmest, and why',
            'At least 2 concept sketches and a base sketch with dimensions'
        ]
    },
    {
        id: 492,
        shortLabel: 'P3.2',
        title: 'P3.2 — CNC Toolpath Approved',
        unit: 'p3',
        week: 18,
        points: 20,
        phase: 'sign',
        tracks: ['dbl'],
        description: 'Prepare the Fusion 360 CAM toolpath for your acrylic panel and get teacher approval before cutting.',
        requirements: [
            'Fusion 360 CAM setup: engrave toolpath (V-bit or ball end mill) and outline cut (end mill), mirrored if engraving the back face',
            'Screenshot of the toolpath simulation, listing each bit, depth and feed rate',
            'Panel size and thickness documented; design fits the 12" × 12" × 6" size limit with its base',
            'Tinkercad Circuits screenshot: ATtiny85 + LED strip wired correctly (pins 1, 4, 5, 8; both resistors; both capacitors; 5V USB power)',
            'Teacher approval before cutting; protective film stays on the acrylic while machining'
        ]
    },
    {
        id: 493,
        shortLabel: 'P3.3',
        title: 'P3.3 — Wired LED Strip Demo',
        unit: 'p3',
        week: 20,
        points: 25,
        phase: 'sign',
        tracks: ['dbl'],
        description: 'Request your LED pattern, test it in the Tinkercad simulation, and solder the ATtiny85 board that runs your strip. Mr. Bombich uploads your pattern to the chip.',
        requirements: [
            'Pattern request: number of LEDs, pattern number from the menu, color (two colors for pattern 8), and first-group size for patterns 4 and 8',
            'Tinkercad simulation: your pattern running, with the ammeter reading (peak mA) and whether it stays under the 450 mA USB limit',
            'Board soldered: DIP socket, 330 Ω and 10 kΩ resistors, 0.1 µF and 100 µF capacitors (stripe to GND), USB power and strip wires',
            'Demo to Mr. Bombich: the strip runs your requested pattern',
            'Reflection: how your measured current compares with your estimate, and why'
        ]
    },
    {
        id: 494,
        shortLabel: 'P3.4',
        title: 'P3.4 — Completed Sign + Verification',
        unit: 'p3',
        week: 21,
        points: 50,
        phase: 'sign',
        tracks: ['dbl'],
        description: 'Assemble your sign in its base, test it, photograph it, and check your optics prediction against the result (brief section 8).',
        requirements: [
            'Panel engraved and cut; lit edge sanded and polished',
            'LEDs held against the panel edge in the base; board hidden; connections secure and tidy',
            'Photo: sign lit in a dark room; photo: sign in normal light showing the clear panel and the base',
            'Verification: compare your prediction with the photo, explain one match and one miss using optics',
            'Improvement: one change to the edge, engraving or LEDs, with the optics reason',
            'Iteration log: at least one change made after a test, and its result'
        ]
    },
    // ── DBL: Project 4 — Silicone Mold Making ────────────────────────────
    {
        id: 501,
        shortLabel: 'P4.1',
        title: 'P4.1 — Design Brief + Partner Review',
        unit: 'p4',
        week: 22,
        points: 20,
        phase: 'mold',
        tracks: ['dbl'],
        description: 'Write a design brief for your silicone mold project and have a partner review it.',
        requirements: [
            'Object to cast: dimensions and purpose described',
            'Mold design plan: positive shape, wall thickness ≥ 10 mm, draft angles noted',
            'At least 2 measurable criteria for the final cast product',
            'At least 1 constraint (cavity volume ≥ 30 mL, cure time, material compatibility)',
            'Partner review sign-off: classmate confirms draft angles and wall thickness are addressed'
        ]
    },
    {
        id: 502,
        shortLabel: 'P4.2',
        title: 'P4.2 — F360 Model + Cavity Volume Screenshot',
        unit: 'p4',
        week: 23,
        points: 25,
        phase: 'mold',
        tracks: ['dbl'],
        description: 'Complete the mold assembly in Fusion 360 and verify cavity volume ≥ 30 mL.',
        requirements: [
            'F360 positive model: draft angles 2–3° applied to all vertical faces',
            'F360 mold assembly: positive inside mold box, walls ≥ 10 mm',
            'Inspect → Measure: cavity volume ≥ 30 mL — screenshot showing measurement',
            'Screenshot: isometric view of complete mold assembly',
            'Print submitted to queue — PLA mold box, file name and date recorded'
        ]
    },
    {
        id: 503,
        shortLabel: 'P4.3',
        title: 'P4.3 — Mold + Cast Product + Reflection',
        unit: 'p4',
        week: 25,
        points: 50,
        phase: 'mold',
        tracks: ['dbl'],
        description: 'Pour silicone, demold, cast your product, and document the full process.',
        requirements: [
            'Silicone poured and cured: Mold Star 15A mixed 1:1, 24-hr cure documented',
            'Demold photo: silicone mold removed cleanly from PLA box',
            'Cast product: soap pour (or wax) completed — photo of finished product',
            'Fast-mover extension (if completed): two-part PETG rigid mold with alignment pins',
            'Reflection: what worked, what failed, and what would you change about the mold design?'
        ]
    },
    // ── DBL: Project 5 — Useless Box ─────────────────────────────────────
    {
        id: 511,
        shortLabel: 'P5.1',
        title: 'P5.1 — Design Brief + Concept Sketch',
        unit: 'p5',
        week: 30,
        points: 20,
        phase: 'useless-box',
        tracks: ['dbl'],
        description: 'Write a design brief and sketch your servo linkage or cam mechanism for the Useless Box.',
        requirements: [
            'Design brief: how does the arm flip the switch? Describe the mechanism in 2–3 sentences',
            'At least 2 measurable criteria (arm sweep angle, cycle time, clearance)',
            'At least 1 constraint (must use provided servo, must fit inside box dimensions)',
            'Concept sketch: labeled diagram of servo + arm + switch layout',
            'Mechanism choice justified: linkage vs. cam — which did you choose and why?'
        ]
    },
    {
        id: 512,
        shortLabel: 'P5.2',
        title: 'P5.2 — CAD Files Approved',
        unit: 'p5',
        week: 31,
        points: 25,
        phase: 'useless-box',
        tracks: ['dbl'],
        description: 'Complete the Useless Box CAD in Fusion 360 and get teacher approval before printing.',
        requirements: [
            'F360: box body and lid modeled with correct interior dimensions',
            'F360: servo mount and arm mechanism — arm sweep clearance verified in assembly',
            'Assembly: all components assembled, no interference conflicts',
            'Screenshot: assembled isometric view',
            'Teacher approval signature — print submitted to queue'
        ]
    },
    {
        id: 513,
        shortLabel: 'P5.3',
        title: 'P5.3 — Working Useless Box + Portfolio Photo',
        unit: 'p5',
        week: 32,
        points: 75,
        phase: 'useless-box',
        tracks: ['dbl'],
        description: 'Wire, program, assemble, and demonstrate your completed Useless Box.',
        requirements: [
            'Wiring: toggle switch + servo connected to Pico 2W — correct pin assignments',
            'MicroPython code: servo triggers on switch flip, arm returns after delay — no dead code',
            'Demo to Mr. Bombich: switch flipped → arm extends → switch flipped back',
            'Portfolio photo: box assembled and closed, clean shot',
            'Reflection: what geometry change most improved your arm\'s ability to flip the switch?'
        ]
    },
    // ── DBL: Project 6 — Capstone ────────────────────────────────────────
    {
        id: 521,
        shortLabel: 'P6.1',
        title: 'P6.1 — Project Idea Pitch',
        unit: 'p6',
        week: 33,
        points: 20,
        phase: 'capstone-dbl',
        tracks: ['dbl'],
        description: 'Pitch your capstone project idea to the class and teacher for feasibility review.',
        requirements: [
            'Problem statement: what real problem does your project solve, and for whom?',
            '2–3 sentence description of your proposed solution',
            'Skills or processes you plan to use (CAD, laser, 3D print, electronics, etc.)',
            'Teacher feasibility check: project achievable in remaining weeks?',
            'Pitch delivered verbally to class — questions answered'
        ]
    },
    {
        id: 522,
        shortLabel: 'P6.2',
        title: 'P6.2 — Design Brief + CAD Approved',
        unit: 'p6',
        week: 34,
        points: 25,
        phase: 'capstone-dbl',
        tracks: ['dbl'],
        description: 'Write a formal design brief and get your CAD or fabrication plan approved before building.',
        requirements: [
            'Design brief: problem statement, at least 3 measurable criteria, at least 2 constraints',
            'CAD files or detailed fabrication plan submitted',
            'Fabrication methods identified (3D print, laser, CNC, soldering) with rationale',
            'Teacher approval gate passed before fabrication begins',
            'Material list with quantities noted'
        ]
    },
    {
        id: 523,
        shortLabel: 'P6.3',
        title: 'P6.3 — Progress Check',
        unit: 'p6',
        week: 35,
        points: 20,
        phase: 'capstone-dbl',
        tracks: ['dbl'],
        description: 'Mid-build checkpoint: show current progress and document what remains.',
        requirements: [
            'Photo of current build showing measurable progress (not just materials laid out)',
            'Progress log: what is complete, in progress, and still needed',
            'Biggest risk or unknown remaining — plan to address it',
            'Updated timeline for the final week',
            'Teacher sign-off that project is on track'
        ]
    },
    {
        id: 524,
        shortLabel: 'P6.4',
        title: 'P6.4 — Capstone Complete',
        unit: 'p6',
        week: 36,
        points: 50,
        phase: 'capstone-dbl',
        tracks: ['dbl'],
        description: 'Completed capstone project ready for presentation — all fabrication and wiring done.',
        requirements: [
            'Project fully assembled and functional',
            'Photo documentation: multiple angles, detail shots of key features',
            'Any wiring or code submitted and labeled',
            'Meets at least 2 of 3 measurable criteria from design brief',
            'Iteration log: at least one change documented based on testing'
        ]
    },
    {
        id: 525,
        shortLabel: 'P6.5',
        title: 'P6.5 — Capstone Presentation + Final Portfolio',
        unit: 'p6',
        week: 37,
        points: 100,
        phase: 'capstone-dbl',
        tracks: ['dbl'],
        description: 'Present your completed capstone project and submit your finalized portfolio.',
        requirements: [
            'Live demo or working prototype shown to class + invited audience',
            'Presentation covers: problem, design brief, process, challenges, and final result',
            'All portfolio deliverables (P1–P5) complete with reflections written',
            'Self-grade review completed for all deliverables',
            'Final photo or short video of completed capstone submitted to portfolio'
        ]
    },
];

// ============================================
// CODE RESOURCES
// ============================================
const RESOURCES = {
    micropython: {
        title: 'MicroPython Quick Reference',
        content: `
## MicroPython Quick Reference

### Variables & Types
` + '```python' + `
x = 10          # int
y = 3.14        # float
name = "LED"    # str
flag = True     # bool (capital T/F)
` + '```' + `

### Arithmetic Operators
| Operator | Meaning | Example |
|----------|---------|---------|
| ` + '`+` `-` `*` `/`' + ` | Basic math | 5 + 3 → 8 |
| ` + '`//`' + ` | Integer division | 7 // 2 → 3 |
| ` + '`%`' + ` | Remainder | 7 % 2 → 1 |
| ` + '`**`' + ` | Exponent | 2 ** 3 → 8 |

### Type Conversions
` + '```python' + `
int(3.9)     # → 3  (truncates, does not round)
float(5)     # → 5.0
str(42)      # → "42"
` + '```' + `

### Conditionals
` + '```python' + `
if x > 0:
    print("positive")
elif x == 0:
    print("zero")
else:
    print("negative")
` + '```' + `

### Loops
` + '```python' + `
while True:           # runs forever
    do_something()

for i in range(5):    # 0, 1, 2, 3, 4
    print(i)
` + '```' + `

### Functions
` + '```python' + `
def blink(duration_ms):
    led.value(1)
    time.sleep_ms(duration_ms)
    led.value(0)
    time.sleep_ms(100)

blink(400)   # call with argument
` + '```' + `

### Scope & global
` + '```python' + `
_speed = 0           # module-level variable

def set_speed(pct):
    global _speed    # must declare to write to it
    _speed = pct

def get_speed():
    return _speed    # reading is fine without global
` + '```' + `

### Clamp Pattern
` + '```python' + `
# Keep a value between lo and hi
value = max(lo, min(hi, value))

# Example - clamp 0 to 100
pct = max(0, min(100, pct))
` + '```' + `
`
    },
    pico_hw: {
        title: 'Pico 2W Hardware Reference',
        content: `
## Pico 2W Hardware Reference

### Built-in LED
` + '```python' + `
from machine import Pin
led = Pin("LED", Pin.OUT)   # use "LED" - not a number
led.value(1)    # on
led.value(0)    # off
led.toggle()    # flip state
` + '```' + `

### Digital GPIO
` + '```python' + `
from machine import Pin
btn = Pin(15, Pin.IN, Pin.PULL_DOWN)
val = btn.value()   # 0 = not pressed, 1 = pressed (PULL_DOWN)
` + '```' + `

### PWM
` + '```python' + `
from machine import Pin, PWM
pwm = PWM(Pin(16))
pwm.freq(1000)          # frequency in Hz
pwm.duty_u16(32768)     # 0 to 65535

# duty_u16 quick reference
# 0%  = 0      25% = 16384
# 50% = 32768  75% = 49152   100% = 65535
# Formula: percent * 655  (approx 655.35)
` + '```' + `

### I2C (Qwiic / STEMMA QT)
` + '```python' + `
from machine import I2C, Pin
i2c = I2C(0, scl=Pin(1), sda=Pin(0), freq=400_000)
devices = i2c.scan()   # returns list of addresses
` + '```' + `

### Timing
` + '```python' + `
import time
time.sleep(1)         # 1 second
time.sleep_ms(500)    # 500 milliseconds
time.sleep_us(100)    # 100 microseconds
time.ticks_ms()       # current ms count (for timing)
` + '```' + `
`
    },
    leo_pins: {
        title: 'L.E.O. Platform - Pin Reference',
        content: `
## L.E.O. Platform - Pin Reference

**L.E.O.** = Logic, Electronics, and Operations

> Pin assignments are defined by the carrier board. Import from motor.py rather than hardcoding GPIO numbers directly.

### Motor Driver Pins
| Signal | GPIO | Notes |
|--------|------|-------|
| Left IN1 | GP2 | Direction |
| Left IN2 | GP3 | Direction |
| Left PWM | GP4 | Speed (0-65535) |
| Right IN1 | GP5 | Direction |
| Right IN2 | GP6 | Direction |
| Right PWM | GP7 | Speed (0-65535) |

*Confirm against your carrier board before running motor code.*

### I2C Bus
| Signal | GPIO |
|--------|------|
| SDA | GP0 |
| SCL | GP1 |

### Using motor.py
` + '```python' + `
import motor

motor.set_speed('left', 60)    # left motor at 60%
motor.set_speed('right', 60)   # right motor at 60%
motor.stop()                   # both motors off

speed = motor.get_speed('left')  # returns current %
` + '```' + `
`
    },
    pltw_sheet: {
        title: 'PLTW Reference Sheet',
        content: `
## PLTW Reference Sheet

### Mechanical Advantage
**MA = Load Force / Effort Force**

- MA > 1: multiplies your force (easier lift, slower motion)
- MA < 1: trades force for speed (harder lift, faster motion)
- MA = 1: changes direction only

### Efficiency
**Efficiency (%) = (Work Output / Work Input) x 100**

- Always <= 100% (friction steals energy)
- Ideal (theoretical) machines assume 100% efficiency

### Work & Power
| Formula | Units |
|---------|-------|
| W = F x d | Joules (J) |
| P = W / t | Watts (W) |
| P = F x v | Watts (W) |

### Pulley Systems
| Type | IMA | Effect |
|------|-----|--------|
| Fixed | 1 | Direction change only |
| Movable | 2 | Halves effort force |
| Compound (n movable) | 2n | Multiplies MA |

### Gear Ratio
**GR = Driven Teeth / Driver Teeth**

- GR > 1: output slower, more torque
- GR < 1: output faster, less torque
- Multi-stage: multiply each stage GR together

### Inclined Plane
**IMA = Length of slope / Rise height**

### Common Conversions
| From | To | Factor |
|------|-----|--------|
| ft-lb | J | x 1.356 |
| hp | W | x 745.7 |
| rpm | rad/s | / 9.549 |
`
    },
    thonny: {
        title: 'Thonny Setup & Troubleshooting',
        content: `
## Thonny Setup & Common Errors

### First-Time Setup
1. Open Thonny -> **Tools -> Options -> Interpreter**
2. Select **MicroPython (Raspberry Pi Pico)**
3. Port: auto-detected (COMx on Windows)
4. Click OK - red stop button appears at the bottom

### Running Code
- **F5 / Run**: runs in memory - lost on power off
- **Save to Pico as main.py**: File -> Save As -> select Pico -> name it **main.py** (runs automatically on boot)

### Common Errors
| Error | Likely Cause |
|-------|-------------|
| ` + '`NameError: name "x" is not defined`' + ` | Variable used before assignment; spelling typo |
| ` + '`SyntaxError`' + ` | Missing colon after def/if/while; bad indentation |
| ` + '`IndentationError`' + ` | Mixed tabs and spaces; body not indented |
| ` + '`AttributeError: "NoneType"`' + ` | Called method on a function that returned None |

### If the Pico Won't Connect
1. Unplug the USB cable
2. Hold BOOTSEL button on Pico -> plug USB back in -> release
3. Pico appears as USB drive (RPI-RP2)
4. Drag a fresh MicroPython .uf2 file onto the drive
5. Pico reboots - reconnect in Thonny

### REPL Tips
- Click **Stop/Restart** (red button) to get the >>> prompt
- Type one line at a time to test quickly
- Ctrl+C stops a running program
- Ctrl+D soft-resets (re-runs main.py)
`
    }
};

// ============================================
// GRADING RUBRICS
// ============================================
// Shared display rubric for D21–D27 (all Completed Component deliverables)
const COMPONENT_RUBRIC_DISPLAY = {
    categories: [
        { name: 'Key Dimensions', points: 4, criteria: [
            'Lists 3–5 critical dimensions with specific target values',
            'Dimensions are specific to this component\'s fit and function (not generic)',
            'Target values match what\'s modeled in CAD'
        ]},
        { name: 'Version Log', points: 4, criteria: [
            'Records caliper measurements after each print attempt',
            'Notes what specifically changed between versions — not just dates',
            'Enough detail to show a real iteration process'
        ]},
        { name: 'Iteration Logic', points: 4, criteria: [
            'Explains WHY changes were made, not just what changed',
            'At least one design decision is justified with data from the version log',
            'Shows a logical connection between measurement results and next version'
        ]},
        { name: 'CAD Evidence', points: 4, criteria: [
            'CAD screenshot includes labeled key dimensions (not just a plain view)',
            'Photo of the printed part — ideally with calipers on a key dimension',
            'Both images are clear, in focus, and easy to identify'
        ]},
        { name: 'Reflection', points: 4, criteria: [
            'References specific values from the version log — not vague or generic',
            'Identifies what was learned from the iteration process',
            'Connects to broader design or engineering thinking'
        ]}
    ]
};

// D2.2-specific rubric — fit/function over raw dimensioning
const WHEEL_HUB_CAP_RUBRIC = {
    categories: [
        { name: 'Key Dimensions', points: 4, criteria: [
            'Identifies 3+ key features (e.g., pin diameter, counterbore depth, cap OD)',
            'For each feature, states the fit or function it must achieve — not just its value',
            'Shows understanding of WHY it is a key dimension, not just what the number is'
        ]},
        { name: 'Version Log', points: 4, criteria: [
            'At least one printed version physically fit-tested with the actual parts',
            'Records the fit/function test result (e.g., "pins seated — cap locked wheel; screw head proud — not flush")',
            'States what changed for the next version and gives a specific reason why'
        ]},
        { name: 'Iteration Logic', points: 4, criteria: [
            'Explains WHY changes were made — links the fit-test result to the next design decision',
            'At least one change is directly justified by a specific fit/function test outcome',
            'Shows a logical connection between what failed the test and what was modified in CAD'
        ]},
        { name: 'CAD Evidence', points: 4, criteria: [
            'CAD screenshot shows the completed hub cap design',
            'Photo or description shows the fit test was actually performed with real parts',
            'Both images are clear, in focus, and easy to identify'
        ]},
        { name: 'Reflection', points: 4, criteria: [
            'References specific fit-test results from the version log — not vague or generic',
            'Identifies what was learned from the iteration process',
            'Connects to broader design or engineering thinking'
        ]}
    ]
};

const DESIGN_BRIEF_RUBRIC_DISPLAY = {
    categories: [
        { name: 'Client & End User', points: 4, criteria: [
            'Clearly identifies who the client is (person, group, or organization)',
            'Describes who will actually use the product (end user)',
            'Client and end user are distinct and specific — not vague or generic'
        ]},
        { name: 'Problem Statement', points: 4, criteria: [
            'States the specific problem to be solved — not the solution',
            'Describes what is missing, broken, inefficient, or not working (a need, not an "I will build…")',
            'Specific enough that a finished design could be tested against it'
        ]},
        { name: 'Criteria (quantity)', points: 4, criteria: [
            'Lists at least 5 design criteria',
            'Each criterion is written as a specific, measurable requirement',
            'Criteria are numbered and formatted consistently'
        ]},
        { name: 'Criteria (quality)', points: 4, criteria: [
            'Criteria describe what the product must do or how it must perform',
            'Criteria are testable — you could verify each one with a test or measurement',
            'Criteria are distinct from constraints (they are goals, not limitations)'
        ]},
        { name: 'Constraints', points: 4, criteria: [
            'Lists real limitations on the design (time, budget, materials, size, etc.)',
            'Constraints are specific enough to actually limit design choices',
            'At least 3 constraints are identified'
        ]},
        { name: 'Design Statement', points: 4, criteria: [
            'Written as a single clear sentence or short paragraph',
            'Names the client/end user, the problem, and the general solution direction',
            'Specific enough to guide design decisions — not a generic mission statement'
        ]},
        { name: 'Decision Matrix', points: 4, criteria: [
            'Compares at least 3 design options against weighted criteria',
            'Criteria weights reflect the priorities in the design brief',
            'Shows the reasoning for the chosen design, not just the scores'
        ]}
    ]
};

const RUBRICS = {
    11:  DESIGN_BRIEF_RUBRIC_DISPLAY,
    21:  COMPONENT_RUBRIC_DISPLAY,
    22:  WHEEL_HUB_CAP_RUBRIC,
    23:  COMPONENT_RUBRIC_DISPLAY,
    24:  COMPONENT_RUBRIC_DISPLAY,
    25:  COMPONENT_RUBRIC_DISPLAY,
    26:  COMPONENT_RUBRIC_DISPLAY,
    27:  COMPONENT_RUBRIC_DISPLAY,
    421: COMPONENT_RUBRIC_DISPLAY,   // DBL D2.1 — Spinner Body
    422: DESIGN_BRIEF_RUBRIC_DISPLAY, // DBL D2.2 — Doorstop Design Brief
    423: COMPONENT_RUBRIC_DISPLAY,   // DBL D2.3 — Doorstop CAD Model
    4: {
        categories: [
            { name: 'Customized CAD Model', points: 20, criteria: [
                'Screenshot shows the ultrasonic sensor mount',
                'Evidence of personalization beyond the base model',
                'Modification is meaningful, not trivial'
            ]},
            { name: 'CAD Assembly Screenshot', points: 15, criteria: [
                'Screenshot shows Servo Mount + Servo Motor + Sensor Mount together',
                'All three components are visible and properly assembled'
            ]},
            { name: 'Sweep Code', points: 15, criteria: [
                'Code sweeps servo 0° to 180°',
                'Brief explanation of how the code works'
            ]}
        ]
    },
    5: {
        categories: [
            { name: 'Commented Code', points: 25, criteria: [
                'Key section of code (loop() or motor function) pasted in portfolio',
                'Inline comments explain what each part does and why',
                'Comments are specific — not just restating the code'
            ]},
            { name: 'Run Time', points: 25, criteria: [
                'Longest continuous run without collision recorded by teacher',
                'Top third of class earns full 25 pts',
                'Multiple attempts allowed — best run counts'
            ]},
            { name: 'Tuning Explanation', points: 15, criteria: [
                'Identifies which constants were adjusted (THRESHOLD, TURN_TIME, DRIVE_SPEED, etc.)',
                'States what values were tried and what was finally used',
                'Explains the reasoning behind the changes'
            ]},
            { name: 'Problem & Solution', points: 10, criteria: [
                'Describes at least one specific problem encountered during development or tuning',
                'Explains what caused it and how it was resolved'
            ]}
        ]
    }
};

function renderRubricCard(deliverableId) {
    const rubric = RUBRICS[deliverableId];
    if (!rubric) return '';
    const totalPts = rubric.categories.reduce((sum, c) => sum + c.points, 0);
    return `
        <div class="card" style="margin-bottom: 20px; border-left: 3px solid #8b5cf6;">
            <h4 style="margin-bottom: 0; cursor: pointer; display: flex; align-items: center; justify-content: space-between;"
                onclick="const d=this.nextElementSibling; const a=d.style.display==='none'?'block':'none'; d.style.display=a; this.querySelector('.toggle-icon').textContent=a==='none'?'▸':'▾';">
                <span><i class="fas fa-star"></i> Grading Rubric (${totalPts} pts)</span>
                <span class="toggle-icon" style="font-size: 16px;">▸</span>
            </h4>
            <div style="display: none; margin-top: 12px;">
                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                    <thead>
                        <tr style="border-bottom: 2px solid var(--gray-200);">
                            <th style="text-align: left; padding: 8px;">Category</th>
                            <th style="text-align: center; padding: 8px; width: 60px;">Points</th>
                            <th style="text-align: left; padding: 8px;">What I'm Looking For</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rubric.categories.map(cat => `
                            <tr style="border-bottom: 1px solid var(--gray-100); vertical-align: top;">
                                <td style="padding: 8px; font-weight: 600;">${cat.name}</td>
                                <td style="padding: 8px; text-align: center; font-weight: 600;">${cat.points}</td>
                                <td style="padding: 8px;">
                                    <ul style="margin: 0; padding-left: 18px;">
                                        ${cat.criteria.map(c => `<li style="margin-bottom: 4px;">${c}</li>`).join('')}
                                    </ul>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

// ============================================
// APPLICATION STATE
// ============================================
let state = {
    student: null,
    weeklyReflections: {},
    deliverables: {},
    evidence: [],
    codeSnippets: [],
    viewedFeedback: [],  // Track which feedback notifications have been viewed
    currentWeek: 1,
    selectedWeek: 1,
    config: {
        skipReflectionWeeks: [8],  // default — overwritten by backend on load
        skipDeliverableWeeks: [],
        expectedVersion: null,
        reflectionDueDates: {},
        deliverableDueDates: {},
        quizEnabled: false,
        quizKey: 'edp_quiz'
    },
    quiz: {
        loaded: false,      // true once we've checked the backend
        submitted: false,   // true if this student already submitted
        grades: null,
        aiTotal: null
    }
};

let autoSaveTimer = null;
let isDirty = false;
let formInitialized = false; // Track if reflection form has been populated
let tokenClient = null; // Google OAuth2 token client
let accessToken = null; // Store access token for Drive API

// ============================================
// GOOGLE SIGN-IN INITIALIZATION
// ============================================
let googleRetryCount = 0;
const MAX_GOOGLE_RETRIES = 50; // 5 seconds max

window.onload = function () {
    // Display app version
    const versionEl = document.getElementById('appVersion');
    if (versionEl) versionEl.textContent = CONFIG.VERSION;

    // Set portfolio title based on track param
    const TRACK_TITLES = { hsaer: 'HS AE&R Portfolio', '8aer': '8th Grade Portfolio', dbl: 'D&B Lab Portfolio' };
    const titleEl = document.getElementById('portfolioTitle');
    const effectiveTrack = URL_TRACK || state.student?.course;
    if (titleEl && effectiveTrack) titleEl.textContent = TRACK_TITLES[effectiveTrack] || 'AE&R Portfolio';
    // Update sign-in modal title and browser tab title from URL track param (known before sign-in)
    const signinTextEl = document.getElementById('signinTitleText');
    if (signinTextEl && URL_TRACK) signinTextEl.textContent = TRACK_TITLES[URL_TRACK] || 'AE&R Portfolio';
    if (URL_TRACK && TRACK_TITLES[URL_TRACK]) document.title = TRACK_TITLES[URL_TRACK];

    // Display version on sign-in modal
    const signinVersionEl = document.getElementById('signinVersion');
    if (signinVersionEl) signinVersionEl.textContent = `Version ${CONFIG.VERSION}`;

    // Show sign-in modal on page load
    document.getElementById('signinModal').classList.add('active');

    // Init navigation and static components immediately
    initNavigation();
    initDeliverables();

    // Wire sign-out button
    document.getElementById('signOutBtn').addEventListener('click', signOut);

    // Load gapi client for Drive API
    if (typeof gapi !== 'undefined') {
        gapi.load('client', initGapiClient);
    }

    // Wait for Google Identity Services to load
    waitForGoogleSignIn();
};

function waitForGoogleSignIn() {
    if (typeof google !== 'undefined' && google.accounts && google.accounts.oauth2) {
        initGoogleOAuth();
    } else if (googleRetryCount < MAX_GOOGLE_RETRIES) {
        googleRetryCount++;
        setTimeout(waitForGoogleSignIn, 100);
    } else {
        // Show error message after timeout
        const signInBtn = document.getElementById('googleSignInBtn');
        if (signInBtn) {
            signInBtn.innerHTML = `
                <div style="color: #ef4444; text-align: center; padding: 20px;">
                    <i class="fas fa-exclamation-circle"></i><br>
                    Google Sign-In failed to load.<br>
                    <small style="color: #6b7280;">Check if ad blocker is enabled</small><br>
                    <button onclick="location.reload()" style="margin-top: 12px; padding: 8px 16px; cursor: pointer; border: 1px solid #ddd; border-radius: 4px; background: white;">
                        Retry
                    </button>
                </div>
            `;
        }
        console.error('Google Identity Services failed to load after 5 seconds');
    }
}

function initGoogleOAuth() {
    // Initialize the token client for OAuth2 (needed for Drive API)
    tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: CONFIG.GOOGLE_CLIENT_ID,
        scope: 'email profile https://www.googleapis.com/auth/drive.file',
        callback: handleTokenResponse
    });

    // Create custom sign-in button
    const signInBtn = document.getElementById('googleSignInBtn');
    signInBtn.innerHTML = `
        <button class="google-signin-btn" style="
            display: flex; align-items: center; gap: 12px;
            padding: 12px 24px; border: 1px solid #dadce0; border-radius: 4px;
            background: white; cursor: pointer; font-size: 14px; font-family: 'Roboto', sans-serif;
        ">
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style="width: 18px; height: 18px;">
            <span style="color: #3c4043;">Sign in with Google</span>
        </button>
    `;
    signInBtn.querySelector('button').addEventListener('click', () => {
        tokenClient.requestAccessToken();
    });
}

async function initGapiClient() {
    await gapi.client.init({});
    console.log('Google API client initialized');
}

// ============================================
// GOOGLE AUTH HANDLERS
// ============================================
async function handleTokenResponse(tokenResponse) {
    if (tokenResponse.error) {
        console.error('Token error:', tokenResponse.error);
        showToast('Sign-in failed: ' + tokenResponse.error, 'error');
        return;
    }

    // Store access token for Drive API
    accessToken = tokenResponse.access_token;

    // Set token for gapi client
    if (typeof gapi !== 'undefined' && gapi.client) {
        gapi.client.setToken({ access_token: accessToken });
    }

    // Fetch user info using the access token
    try {
        const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
            headers: { Authorization: `Bearer ${accessToken}` }
        });
        const userInfo = await userInfoResponse.json();
        const email = userInfo.email;
        const name = userInfo.name;

        // Dismiss sign-in modal
        document.getElementById('signinModal').classList.remove('active');

        // Determine backend before cloud load:
        //   1. URL track param (set when opening from hub) — most reliable
        //   2. localStorage fallback — persisted on last successful login (survives hard refresh)
        //   3. Default to HSAER
        // Without this, a returning DBL/8AER student opening the portfolio directly
        // (no ?track= param) would hit the HSAER sheet, not find their record, and
        // be prompted to set up again.
        const storedTrack = (() => {
            try { return localStorage.getItem('portfolio_track_' + email); } catch(e) { return null; }
        })();
        const preloadTrack = URL_TRACK || storedTrack;
        if (preloadTrack) setBackendForCourse(preloadTrack);

        // Attempt cloud load
        const cloudData = await loadStudentFromCloud(email);
        if (cloudData && cloudData.student) {
            // Returning student
            state = cloudData;
            state.student.name = name;
            // Ensure required collections exist — guards against malformed cloud records
            // where a top-level field is missing (Object.values/entries on undefined throws)
            if (!state.weeklyReflections || typeof state.weeklyReflections !== 'object') state.weeklyReflections = {};
            if (!state.deliverables || typeof state.deliverables !== 'object') state.deliverables = {};
            if (!Array.isArray(state.evidence)) state.evidence = [];
            if (!Array.isArray(state.codeSnippets)) state.codeSnippets = [];
            if (!Array.isArray(state.viewedFeedback)) state.viewedFeedback = [];
            // config is not persisted in cloud state — restore default so it's never undefined
            state.config = { skipReflectionWeeks: [8], skipDeliverableWeeks: [], expectedVersion: null, quizEnabled: false, quizKey: 'edp_quiz', reflectionDueDates: {}, deliverableDueDates: {} };
            state.quiz = { loaded: false, submitted: false, grades: null, aiTotal: null };
            // URL_TRACK overrides stored course — lets a student in two classes
            // open each class hub and land in the correct portfolio for that session.
            const resolvedCourse = URL_TRACK || state.student.course || 'hsaer';
            setBackendForCourse(resolvedCourse);
            // Persist the resolved course so the correct backend is used on future
            // hard-reloads even when the URL has no ?track= param.
            try { localStorage.setItem('portfolio_track_' + email, resolvedCourse); } catch(e) {}
            restoreEvidenceLocal();
            calculateCurrentWeek();
            hideAllModals();
            onAuthenticated();
        } else if (cloudData && cloudData.loadError) {
            // Server unreachable — show persistent banner, don't treat as new student
            hideAllModals();
            showOutageBanner(email, name);
        } else {
            // New student — show profile modal
            document.getElementById('profileEmail').textContent = email;
            document.getElementById('profileModal').classList.add('active');
            state.student = { email, name };
            initProfileForm();
        }
    } catch (error) {
        console.error('Failed to get user info:', error);
        showToast('Failed to get user info', 'error');
    }
}

// ============================================
// GOOGLE DRIVE FUNCTIONS
// ============================================
const DRIVE_FOLDER_NAME = 'Portfolio Evidence';
let driveFolderId = null;

async function getOrCreateDriveFolder() {
    if (driveFolderId) return driveFolderId;
    if (!accessToken) {
        console.error('No access token for Drive');
        return null;
    }

    try {
        // Search for existing folder
        const searchResponse = await fetch(
            `https://www.googleapis.com/drive/v3/files?q=name='${DRIVE_FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`,
            { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        const searchResult = await searchResponse.json();

        if (searchResult.files && searchResult.files.length > 0) {
            driveFolderId = searchResult.files[0].id;
            console.log('Found existing Drive folder:', driveFolderId);
            return driveFolderId;
        }

        // Create new folder
        const createResponse = await fetch('https://www.googleapis.com/drive/v3/files', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: DRIVE_FOLDER_NAME,
                mimeType: 'application/vnd.google-apps.folder'
            })
        });
        const folder = await createResponse.json();
        driveFolderId = folder.id;
        console.log('Created Drive folder:', driveFolderId);

        // Set folder sharing to domain with link
        await setDomainSharing(driveFolderId);

        return driveFolderId;
    } catch (error) {
        console.error('Failed to get/create Drive folder:', error);
        return null;
    }
}

async function uploadToDrive(file, weekNumber) {
    const folderId = await getOrCreateDriveFolder();
    if (!folderId) {
        showToast('Could not access Google Drive', 'error');
        return null;
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `Week${weekNumber}_${timestamp}_${file.name}`;

    try {
        // Create file metadata
        const metadata = {
            name: filename,
            parents: [folderId]
        };

        // Use multipart upload
        const form = new FormData();
        form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
        form.append('file', file);

        const uploadResponse = await fetch(
            'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,webContentLink,thumbnailLink',
            {
                method: 'POST',
                headers: { Authorization: `Bearer ${accessToken}` },
                body: form
            }
        );
        const uploadedFile = await uploadResponse.json();

        if (uploadedFile.error) {
            console.error('Drive upload error:', uploadedFile.error);
            showToast('Upload failed: ' + uploadedFile.error.message, 'error');
            return null;
        }

        // Set file sharing to domain with link
        await setDomainSharing(uploadedFile.id);

        console.log('Uploaded to Drive:', uploadedFile);

        // Construct thumbnail URL using Google's thumbnail endpoint
        // This format works reliably for domain-shared files
        const thumbUrl = `https://drive.google.com/thumbnail?id=${uploadedFile.id}&sz=w400`;

        return {
            id: uploadedFile.id,
            name: uploadedFile.name,
            webViewLink: uploadedFile.webViewLink,
            thumbnailLink: thumbUrl
        };
    } catch (error) {
        console.error('Drive upload failed:', error);
        showToast('Upload failed', 'error');
        return null;
    }
}

async function setDomainSharing(fileId) {
    try {
        await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                role: 'reader',
                type: 'domain',
                domain: 'vicksburgschools.org' // Your school domain
            })
        });
        console.log('Set domain sharing for:', fileId);
    } catch (error) {
        console.error('Failed to set sharing:', error);
        // Fall back to "anyone with link" if domain sharing fails
        try {
            await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}/permissions`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    role: 'reader',
                    type: 'anyone'
                })
            });
            console.log('Fell back to anyone-with-link sharing for:', fileId);
        } catch (e) {
            console.error('Failed to set any sharing:', e);
        }
    }
}

function signOut() {
    const email = state.student ? state.student.email : '';
    google.accounts.id.revoke(email, () => {
        stopAutoSave();
        state = {
            student: null,
            weeklyReflections: {},
            deliverables: {},
            evidence: [],
            codeSnippets: [],
            currentWeek: 1,
            selectedWeek: 1
        };
        isDirty = false;
        formInitialized = false;

        // Reset sidebar
        document.getElementById('saveStatus').style.display = 'none';
        document.getElementById('signOutBtn').style.display = 'none';
        document.getElementById('studentName').textContent = 'Not Signed In';
        document.getElementById('projectBadge').textContent = 'No Project';
        document.getElementById('avatarInitials').textContent = '--';
        document.getElementById('progressFill').style.width = '0%';
        document.getElementById('progressText').textContent = '0 / 800 pts';

        // Re-render sign-in button and show modal
        google.accounts.id.renderButton(
            document.getElementById('googleSignInBtn'),
            { theme: 'outline', size: 'large', width: 300, text: 'signin_with' }
        );
        document.getElementById('signinModal').classList.add('active');

        showToast('You have been signed out.', 'info');
    });
}

// ============================================
// CLOUD STORAGE
// ============================================
async function loadStudentFromCloud(email) {
    if (CONFIG.SHEETS_API_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL') {
        console.log('Google Sheets not configured — starting fresh');
        return null;
    }

    try {
        const response = await fetch(
            CONFIG.SHEETS_API_URL + '?action=load&email=' + encodeURIComponent(email)
        );
        const data = await response.json();
        return (data && data.student) ? data : null;
    } catch (error) {
        console.error('Failed to load from cloud:', error);
        return { loadError: true };
    }
}

async function saveToCloud() {
    if (CONFIG.SHEETS_API_URL === 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL') {
        console.log('Google Sheets not configured — cannot save');
        return;
    }
    if (!state.student) return;

    captureReflectionFormData();
    setSaveIndicator('saving');

    // Prepare evidence without base64 data to reduce payload size
    const evidenceForSync = (state.evidence || []).map(e => ({
        ...e,
        data: undefined // Strip base64 data for cloud sync
    }));

    try {
        const response = await fetch(CONFIG.SHEETS_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/plain' // Required for Google Apps Script CORS
            },
            body: JSON.stringify({
                action: 'sync',
                student: state.student,
                weeklyReflections: state.weeklyReflections,
                deliverables: state.deliverables,
                evidence: evidenceForSync,
                codeSnippets: state.codeSnippets,
                viewedFeedback: state.viewedFeedback || [],
                timestamp: new Date().toISOString()
            })
        });

        const result = await response.json();

        if (result.success) {
            isDirty = false;
            setSaveIndicator('saved');
            console.log('Synced successfully:', result.timestamp, 'Backend:', result.backendVersion);
        } else {
            console.error('Sync returned error:', result.error);
            setSaveIndicator('error');
            showToast('Sync failed: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('Save to cloud failed:', error);
        setSaveIndicator('error');
        showToast('Connection error - changes saved locally', 'warning');
    }
}

// ============================================
// AUTO-SAVE
// ============================================
function startAutoSave() {
    stopAutoSave();
    autoSaveTimer = setInterval(() => {
        if (isDirty) saveToCloud();
    }, CONFIG.AUTO_SAVE_INTERVAL);
}

function stopAutoSave() {
    if (autoSaveTimer) {
        clearInterval(autoSaveTimer);
        autoSaveTimer = null;
    }
}

function saveEvidenceLocal() {
    if (state.student && state.evidence.length > 0) {
        try {
            localStorage.setItem('evidence_' + state.student.email, JSON.stringify(state.evidence));
        } catch (e) {
            console.warn('localStorage full — evidence not saved locally:', e);
        }
    }
}

function restoreEvidenceLocal() {
    if (!state.student) return;
    try {
        const stored = localStorage.getItem('evidence_' + state.student.email);
        if (!stored) return;
        const localEvidence = JSON.parse(stored);
        // Restore base64 data for any items missing it (stripped during cloud sync)
        state.evidence.forEach(item => {
            if (!item.data) {
                const match = localEvidence.find(l => l.filename === item.filename && l.uploadedAt === item.uploadedAt);
                if (match) item.data = match.data;
            }
        });
        // Add any local items not yet in cloud state
        localEvidence.forEach(localItem => {
            const exists = state.evidence.some(e => e.filename === localItem.filename && e.uploadedAt === localItem.uploadedAt);
            if (!exists) state.evidence.push(localItem);
        });
    } catch (e) {
        console.warn('Failed to restore evidence from localStorage:', e);
    }
}

function markDirty() {
    isDirty = true;
    setSaveIndicator('pending');
}

function setSaveIndicator(status) {
    const statusDiv = document.getElementById('saveStatus');
    const icon = document.getElementById('saveIcon');
    const text = document.getElementById('saveText');
    statusDiv.style.display = 'block';

    const styles = {
        saving:  { cls: 'fas fa-sync-alt fa-spin', color: '#1a73e8', label: 'Saving...' },
        saved:   { cls: 'fas fa-check-circle',     color: '#4caf50', label: 'Saved' },
        pending: { cls: 'fas fa-circle',           color: '#fbbc04', label: 'Unsaved changes' },
        error:   { cls: 'fas fa-exclamation-circle', color: '#ea4335', label: 'Save failed' }
    };

    const s = styles[status] || styles.pending;
    icon.className = s.cls;
    icon.style.color = s.color;
    text.textContent = s.label;
    text.style.color = s.color;
}

// ============================================
// PROFILE SETUP (first sign-in only)
// ============================================
function initProfileForm() {
    const form = document.getElementById('profileForm');
    // Clone to clear any stale event listeners
    const fresh = form.cloneNode(true);
    form.parentNode.replaceChild(fresh, form);

    // Pre-fill course from URL param; lock dropdown so student can't pick wrong track
    if (URL_TRACK) {
        const courseSelect = fresh.querySelector('#setupCourse');
        if (courseSelect) {
            courseSelect.value = URL_TRACK;
            courseSelect.disabled = true;
        }
    }

    fresh.addEventListener('submit', (e) => {
        e.preventDefault();
        const courseSelect = document.getElementById('setupCourse');
        const course = URL_TRACK || courseSelect.value;
        state.student = {
            name: state.student.name,
            email: state.student.email,
            course: course,
            period: document.getElementById('setupPeriod').value,
            createdAt: new Date().toISOString()
        };
        setBackendForCourse(course);
        // Persist resolved course so hard-refresh without ?track= still hits the right backend
        try { localStorage.setItem('portfolio_track_' + state.student.email, course); } catch(e) {}
        document.getElementById('profileModal').classList.remove('active');
        onAuthenticated();
        showToast('Welcome! Your portfolio is ready.', 'success');
    });
}

// ============================================
// ON AUTHENTICATED — called after sign-in is fully resolved
// ============================================
async function onAuthenticated() {
    document.getElementById('signOutBtn').style.display = 'inline-flex';

    initWeeklyReflectionForm();
    initEvidenceUpload();
    attachDirtyListeners();

    calculateCurrentWeek();

    // Load correct skip-week config before first render so the upcoming list
    // doesn't flash stale items. Fall through to updateUI() regardless.
    await fetchConfig();
    await loadScheduleDueDates();
    updateUI();

    startAutoSave();
    markDirty(); // ensure first state is persisted

    // Continue polling every 5 min
    setInterval(async () => { await fetchConfig(); await loadScheduleDueDates(); }, 5 * 60 * 1000);
}

async function fetchConfig() {
    try {
        const res = await fetch(CONFIG.SHEETS_API_URL + '?action=getConfig&_t=' + Date.now());
        const cfg = await res.json();
        if (cfg.error) return;

        state.config.skipReflectionWeeks  = (cfg.skipReflectionWeeks  || []).map(Number);
        state.config.skipDeliverableWeeks = (cfg.skipDeliverableWeeks || []).map(Number);
        state.config.quizEnabled          = cfg.quizEnabled === true || cfg.quizEnabled === 'true';
        state.config.quizKey              = cfg.quizKey || 'edp_quiz';
        state.config.reflectionDueDates   = cfg.reflectionDueDates  || {};
        state.config.deliverableDueDates  = cfg.deliverableDueDates || {}; // baseline; schedule-data.json merges on top


        updateUI();
    } catch(e) { /* silent — keep existing config */ }
}

// Reads schedule-data.json from GitHub Pages and computes which deliverables are
// open based on whether their week's start date has passed. Overwrites
// state.config.deliverableDueDates so the teacher only needs to push the JSON.
async function loadScheduleDueDates() {
    const SCHEDULE_URL = 'https://mbombich-robotics.github.io/CTE/schedule-data.json';
    try {
        const res = await fetch(SCHEDULE_URL + '?_t=' + Date.now());
        if (!res.ok) return;
        const data = await res.json();

        // schedule-data.json now uses '8aer' key — matches portfolio key directly
        const trackKey = URL_TRACK || state.student?.course || 'hsaer';
        const trackData = data.tracks[trackKey];
        if (!trackData) return;

        // Flatten weeks — handle g1/g2 sub-groups (8th grade uses separate date ranges)
        let weeks = [];
        if (Array.isArray(trackData.weeks)) {
            weeks = trackData.weeks;
        } else {
            if (trackData.g1?.weeks) weeks = weeks.concat(trackData.g1.weeks);
            if (trackData.g2?.weeks) weeks = weeks.concat(trackData.g2.weeks);
        }

        const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
        const dueDates = {};
        for (const week of weeks) {
            if (week.start <= today && week.deliverable?.portfolioId != null) {
                dueDates[week.deliverable.portfolioId] = week.deliverable.due || true;
            }
        }

        // Merge: backend dates remain as fallback; schedule-data.json adds/overrides as weeks start
        state.config.deliverableDueDates = { ...state.config.deliverableDueDates, ...dueDates };
    } catch(e) { /* silent — keep existing config */ }
}


// ============================================
// DIRTY TRACKING
// ============================================
function attachDirtyListeners() {
    document.querySelectorAll('input, textarea, select').forEach(el => {
        el.addEventListener('input',  markDirty);
        el.addEventListener('change', markDirty);
    });

    // Watch for dynamically added contribution rows
    const contribList = document.getElementById('contributionList');
    if (contribList) {
        new MutationObserver(() => {
            contribList.querySelectorAll('input').forEach(input => {
                if (!input.dataset.dirtyListened) {
                    input.addEventListener('input', markDirty);
                    input.dataset.dirtyListened = 'true';
                }
            });
        }).observe(contribList, { childList: true, subtree: true });
    }
}

// ============================================
// NAVIGATION
// ============================================
function initNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', () => {
            if (item.dataset.external === 'keycommand') return openKeyCommand();
            navigateTo(item.dataset.page);
        });
    });
}

// Key Command keyboard game: the link carries course + email so scores reach this
// course's backend for the class leaderboard (name and period come from the Students sheet).
function openKeyCommand() {
    if (!state.student?.email) { showToast('Sign in first to play Key Command.', 'error'); return; }
    const course = Object.keys(CONFIG.BACKEND_URLS).find(k => CONFIG.BACKEND_URLS[k] === CONFIG.SHEETS_API_URL)
        || state.student.course || 'hsaer';
    const url = '../Admin/KeyCommand-for-students.html#c=' + encodeURIComponent(course) + '&e=' + encodeURIComponent(state.student.email);
    window.open(url, '_blank', 'noopener');
}

function navigateTo(pageId) {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.toggle('active', item.dataset.page === pageId);
    });
    document.querySelectorAll('.page').forEach(page => {
        page.classList.toggle('active', page.id === `${pageId}Page`);
    });

    if (pageId === 'dashboard') updateUI();
    if (pageId === 'quiz') loadQuizPage();
    if (pageId === 'safety') loadSafetyPage();
}

// ============================================
// UI UPDATES
// ============================================
function updateUI() {
    if (!state.student) return;

    document.getElementById('avatarInitials').textContent = getInitials(state.student.name);
    document.getElementById('studentName').textContent = state.student.name;

    const COURSE_DISPLAY = { hsaer: 'HS AE&R', '8aer': '8th Grade AE&R', dbl: 'Design & Build Lab' };
    const course = URL_TRACK || state.student.course || 'hsaer';
    document.getElementById('projectBadge').textContent = COURSE_DISPLAY[course] || course;

    // Update sidebar portfolio title to match the signed-in student's track
    const TRACK_TITLES_UI = { hsaer: 'HS AE&R Portfolio', '8aer': '8th Grade Portfolio', dbl: 'D&B Lab Portfolio' };
    const titleEl = document.getElementById('portfolioTitle');
    if (titleEl) titleEl.textContent = TRACK_TITLES_UI[course] || 'AE&R Portfolio';

    const completedDeliverables = Object.values(state.deliverables).filter(d => d.status === 'completed').length;
    document.getElementById('completedCount').textContent = completedDeliverables;
    document.getElementById('totalPoints').textContent = calculatePoints();

    const progress = calculateProgress();
    document.getElementById('progressFill').style.width = `${progress}%`;
    document.getElementById('progressText').textContent = `${calculatePoints()} / ${CONFIG.POINTS.TOTAL_POSSIBLE} pts`;

    updateDashboardDeliverables();
    updateDeliverablesList();
    updateFeedbackNotification();
    renderLateWorkBanner();

    const quizNav = document.getElementById('quizNavItem');
    if (quizNav) {
        quizNav.style.display = (state.config.quizEnabled || state.quiz.submitted) ? 'flex' : 'none';
        const quizLabel = quizNav.querySelector('span');
        if (quizLabel) {
            const QUIZ_LABELS = { edp_quiz: 'EDP Quiz', cad_quiz: 'CAD Quiz' };
            quizLabel.textContent = QUIZ_LABELS[state.config.quizKey] || 'Quiz';
        }
    }
    refreshQuizPracticalCard();
}

function updateDashboardDeliverables() {
    const list = document.getElementById('dashboardDeliverablesList');
    if (!list) return;

    const unitGroups = [
        { key: '01', label: 'Unit 1 — Engineering Design Process' },
        { key: '02', label: 'Unit 2 — Fundamentals of CAD' },
        { key: '03', label: 'Unit 3 — Shop Safety' },
        { key: '04', label: 'Unit 4 — Programming, Electronics & Sensors' },
        { key: '05', label: 'Unit 5 — AI & Machine Learning' },
        { key: '06', label: 'Unit 6 — Career Readiness' },
        { key: '07', label: 'Unit 7 — Electrical Systems' },
        { key: '08', label: 'Unit 8 — Mechanisms' },
        { key: 'p2', label: 'Project 2 — Christmas Ornament / Gift' },
        { key: 'p3', label: 'Project 3 — LED Sign / Wall Art' },
        { key: 'p4', label: 'Project 4 — Silicone Mold Making' },
        { key: 'p5', label: 'Project 5 — Useless Box' },
        { key: 'p6', label: 'Project 6 — Capstone' },
    ];

    const skipWeeks = state.config.skipDeliverableWeeks || [];

    list.innerHTML = unitGroups.map(u => {
        const unitDeliverables = DELIVERABLES.filter(d =>
            d.unit === u.key && !d.hidden && !skipWeeks.includes(d.id) && isForCourse(d)
        );
        if (!unitDeliverables.length) return '';
        return `
            <div style="margin-bottom: 24px;">
                <div style="font-size: 0.72rem; font-weight: 700; color: var(--gray-500); text-transform: uppercase; letter-spacing: 1px; padding-bottom: 6px; margin-bottom: 4px; border-bottom: 1px solid var(--border);">${u.label}</div>
                ${unitDeliverables.map(d => renderDashboardRow(d)).join('')}
            </div>
        `;
    }).join('');

    list.querySelectorAll('[data-dash-id]').forEach(row => {
        row.addEventListener('click', () => openDeliverableForm(parseInt(row.dataset.dashId)));
    });
}

function renderDashboardRow(d) {
    const status = state.deliverables[d.id]?.status || 'pending';
    const isAssigned = d.alwaysOpen || status === 'completed' || !!((state.config.deliverableDueDates || {})[d.id]);
    const isCompleted = status === 'completed';
    const isClickable = !isCompleted && isAssigned;

    const icon = isCompleted
        ? `<i class="fas fa-check-circle" style="color:var(--success);"></i>`
        : isAssigned
            ? `<i class="far fa-circle" style="color:#f59e0b;"></i>`
            : `<i class="far fa-circle" style="color:var(--gray-300);"></i>`;

    const titleStyle = isCompleted
        ? 'color:var(--gray-400);text-decoration:line-through;'
        : isClickable ? 'color:var(--primary);font-weight:500;' : 'color:var(--gray-400);';

    const optionalTag = d.optional ? ' <span style="font-size:0.72rem;color:var(--gray-400);">(optional)</span>' : '';

    return `<div
        ${isClickable ? `data-dash-id="${d.id}"` : ''}
        style="display:flex;align-items:center;gap:12px;padding:10px 4px;border-bottom:1px solid var(--border);cursor:${isClickable ? 'pointer' : 'default'};"
        ${isClickable ? `onmouseover="this.style.background='var(--primary-light)'" onmouseout="this.style.background=''"` : ''}>
        <span style="width:20px;text-align:center;flex-shrink:0;">${icon}</span>
        <span style="flex:1;font-size:0.95rem;${titleStyle}">${d.title}${optionalTag}</span>
        <span style="font-size:0.85rem;color:var(--gray-500);white-space:nowrap;">${d.points} pts</span>
    </div>`;
}

// ── Late Work Banner ─────────────────────────────────────────────────────────
// Shows a policy reminder whenever the student has an overdue, unsubmitted
// deliverable.  Disappears automatically once the work is turned in.
function renderLateWorkBanner() {
    const banner = document.getElementById('lateWorkBanner');
    if (!banner) return;

    // Collect overdue deliverables: assigned in a past week, not yet completed
    const overdueItems = [];
    for (let week = 1; week < state.currentWeek; week++) {
        const d = DELIVERABLES.find(del =>
            !del.hidden && isForCourse(del) && del.week === week
        );
        if (d && !d.optional
            && !state.config.skipDeliverableWeeks.includes(d.id)
            && !!state.config.deliverableDueDates[d.id]
            && state.deliverables[d.id]?.status !== 'completed') {
            overdueItems.push(d);
        }
    }

    if (overdueItems.length === 0) {
        banner.style.display = 'none';
        banner.innerHTML = '';
        return;
    }

    // Build a human-readable list of overdue item names
    const itemList = overdueItems
        .map(d => `<strong>${d.title}</strong>`)
        .join(', ');

    // How many school days have passed since the due date end-of-week?
    // Keep the policy reminder generic — penalty math is teacher's call.
    banner.style.display = '';
    banner.innerHTML = `
<div class="card" style="background:#fff7ed;border-left:4px solid #ef4444;margin-bottom:20px;padding:16px 20px;">
    <h3 style="color:#ef4444;margin:0 0 10px;font-size:1rem;display:flex;align-items:center;gap:8px;">
        <i class="fas fa-exclamation-triangle"></i>
        Past Due — ${itemList}
    </h3>
    <p style="margin:0 0 10px;font-size:0.9rem;line-height:1.55;color:var(--gray-700);">
        <strong>Late Work Policy (from your syllabus):</strong> Deliverables are accepted
        up to <strong>3 school days late</strong> with a <strong>10% per-day deduction</strong>.
        After 3 days, work may still be submitted for partial credit at the teacher's
        discretion — but you need to turn it in as soon as possible.
    </p>
    <p style="margin:0;font-size:0.9rem;line-height:1.55;color:var(--gray-700);">
        <i class="fas fa-user-clock" style="color:#f97316;margin-right:5px;"></i>
        <strong>Were you absent or do you have an accommodation plan?</strong>
        Contact Mr. Bombich directly — don't wait. Students who need extra time for
        these reasons should reach out before the penalty window closes.
    </p>
</div>`;
}

function updateFeedbackNotification() {
    const notification = document.getElementById('feedbackNotification');
    const list = document.getElementById('feedbackNotificationList');
    const viewed = state.viewedFeedback || [];

    const gradedItems = [];

    // Check reflections for teacher feedback
    Object.entries(state.weeklyReflections).forEach(([week, reflection]) => {
        if (reflection.submitted && (reflection.teacherGrade !== undefined || reflection.teacherFeedback)) {
            const key = `reflection-${week}`;
            if (!viewed.includes(key)) {
                gradedItems.push({
                    type: 'reflection',
                    key: key,
                    week: week,
                    label: `${weekLabel(week)} Reflection`,
                    grade: reflection.teacherGrade,
                    hasFeedback: !!reflection.teacherFeedback
                });
            }
        }
    });

    // Check deliverables for teacher feedback
    Object.entries(state.deliverables).forEach(([id, deliverable]) => {
        if (deliverable.status === 'completed' && (deliverable.teacherGrade !== undefined || deliverable.teacherFeedback)) {
            const key = `deliverable-${id}`;
            if (!viewed.includes(key)) {
                const title = DELIVERABLES.find(d => d.id == id)?.title || `Deliverable ${id}`;
                gradedItems.push({
                    type: 'deliverable',
                    key: key,
                    id: id,
                    label: title,
                    grade: deliverable.teacherGrade,
                    hasFeedback: !!deliverable.teacherFeedback
                });
            }
        }
    });

    if (gradedItems.length === 0) {
        notification.style.display = 'none';
        return;
    }

    notification.style.display = 'block';
    list.innerHTML = gradedItems.map(item => `
        <a href="#" onclick="event.preventDefault(); markFeedbackViewed('${item.key}'); ${item.type === 'reflection' ? `navigateTo('weekly'); selectWeek(${item.week});` : `navigateTo('deliverables'); openDeliverableForm(${item.id});`}"
           style="display: flex; align-items: center; gap: 12px; padding: 10px 12px; background: white; border-radius: 8px; text-decoration: none; color: inherit;">
            <i class="fas ${item.type === 'reflection' ? 'fa-calendar-check' : 'fa-file-alt'}" style="color: var(--success);"></i>
            <div style="flex: 1;">
                <div style="font-weight: 500;">${item.label}</div>
                <div style="font-size: 12px; color: var(--gray-500);">
                    ${item.grade !== undefined ? `Grade: ${item.grade}` : ''}
                    ${item.grade !== undefined && item.hasFeedback ? ' • ' : ''}
                    ${item.hasFeedback ? 'Written feedback available' : ''}
                </div>
            </div>
            <i class="fas fa-chevron-right" style="color: var(--gray-400);"></i>
        </a>
    `).join('');
}

function markFeedbackViewed(key) {
    if (!state.viewedFeedback) state.viewedFeedback = [];
    if (!state.viewedFeedback.includes(key)) {
        state.viewedFeedback.push(key);
        markDirty();
    }
}

function getCurrentPhase() {
    if (state.currentWeek <= 3)  return { name: 'Engineering Design', key: 'edp' };
    if (state.currentWeek <= 11) return { name: 'CAD & Manufacturing', key: 'cad' };
    if (state.currentWeek <= 13) return { name: 'Line Following', key: 'linefollow' };
    if (state.currentWeek <= 18) return { name: 'Ultrasonic Scanner', key: 'scanner' };
    if (state.currentWeek <= 22) return { name: 'Servo Claw', key: 'claw' };
    return { name: 'Final Demo', key: 'final' };
}

// Returns true if deliverable d should be shown for the current student's course.
// Deliverables with no `tracks` array are visible to all tracks.
function isForCourse(d) {
    if (!d.tracks) return true;
    // URL_TRACK (from ?track= param) takes priority over stored course,
    // same as setBackendForCourse — lets a student in two classes open
    // the correct track from each hub without re-registering.
    const course = URL_TRACK || state.student?.course || 'hsaer';
    return d.tracks.includes(course);
}

// Description for the current student's course — a shared deliverable can
// override its wording per track via `descriptionByTrack`.
function deliverableDescription(d) {
    const course = URL_TRACK || state.student?.course || 'hsaer';
    return d.descriptionByTrack?.[course] || d.description;
}

function calculatePoints() {
    let points = 0;
    Object.keys(state.weeklyReflections).forEach(week => {
        const reflection = state.weeklyReflections[week];
        if (reflection.submitted) {
            // Use teacher grade if available, otherwise use default points
            if (reflection.teacherGrade !== undefined) {
                points += Number(reflection.teacherGrade) || 0;
            } else {
                points += CONFIG.POINTS.WEEKLY_REFLECTION;
            }
        }
    });
    DELIVERABLES.forEach(d => {
        if (!isForCourse(d)) return; // skip deliverables not for this track
        const deliverable = state.deliverables[d.id];
        if (deliverable?.status === 'completed') {
            // Use teacher grade if available, otherwise use default points
            if (deliverable.teacherGrade !== undefined) {
                points += Number(deliverable.teacherGrade) || 0;
            } else if (d.partialCreditAfter && deliverable.aiScore !== undefined) {
                points += Number(deliverable.aiScore) || 0;   // verified score until the teacher grades it
            } else {
                points += d.points;
            }
        }
    });
    return points;
}

function calculateProgress() {
    return Math.round((calculatePoints() / CONFIG.POINTS.TOTAL_POSSIBLE) * 100);
}

function calculateCurrentWeek() {
    const now = new Date();
    const diffTime = now - CONFIG.SEMESTER_START;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffWeeks = Math.floor(diffDays / 7) + 1;
    state.currentWeek = Math.min(Math.max(1, diffWeeks), 38);
}

function updatePhaseIndicators() {
    const phases = ['linefollow', 'scanner', 'claw', 'final'];
    const phaseElements = {
        linefollow: document.getElementById('phaseLineFollow'),
        scanner:    document.getElementById('phaseScanner'),
        claw:       document.getElementById('phaseClaw'),
        final:      document.getElementById('phaseFinal')
    };

    const currentIndex = phases.indexOf(getCurrentPhase().key);

    phases.forEach((phase, index) => {
        const el = phaseElements[phase];
        if (!el) return;
        if (index < currentIndex)      { el.textContent = 'Complete';    el.style.color = '#4caf50'; }
        else if (index === currentIndex) { el.textContent = 'In Progress'; el.style.color = '#1a73e8'; }
        else                            { el.textContent = 'Upcoming';   el.style.color = '#9aa0a6'; }
    });
}

function updateUpcoming() {
    const list = document.getElementById('upcomingList');
    const upcoming = [];

    if (!state.config.skipReflectionWeeks.includes(state.currentWeek) && !state.weeklyReflections[state.currentWeek]?.submitted) {
        upcoming.push({ title: `${weekLabel(state.currentWeek)} Reflection`, due: 'Friday', points: 20, overdue: false });
    }

    const currentDeliverable = DELIVERABLES.find(d => !d.hidden && isForCourse(d) && d.week === state.currentWeek);
    if (currentDeliverable && !currentDeliverable.optional
            && !state.config.skipDeliverableWeeks.includes(currentDeliverable.id)
            && state.deliverables[currentDeliverable.id]?.status !== 'completed') {
        upcoming.push({ title: currentDeliverable.title, due: `End of Week ${state.currentWeek}`, points: currentDeliverable.points, overdue: false });
    }

    for (let week = 1; week < state.currentWeek; week++) {
        if (!state.config.skipReflectionWeeks.includes(week) && !state.weeklyReflections[week]?.submitted) {
            upcoming.unshift({ title: `${weekLabel(week)} Reflection`, due: 'OVERDUE', points: 20, overdue: true });
        }
        // Check for overdue deliverables from previous weeks (skip optional and skipped weeks)
        const overdueDeliverable = DELIVERABLES.find(d => !d.hidden && isForCourse(d) && d.week === week);
        if (overdueDeliverable && !overdueDeliverable.optional
                && !state.config.skipDeliverableWeeks.includes(overdueDeliverable.id)
                && !!state.config.deliverableDueDates[overdueDeliverable.id]
                && state.deliverables[overdueDeliverable.id]?.status !== 'completed') {
            upcoming.unshift({ title: overdueDeliverable.title, due: 'OVERDUE', points: overdueDeliverable.points, overdue: true });
        }
    }

    list.innerHTML = upcoming.length === 0
        ? '<p style="color: var(--success); padding: 20px; text-align: center;"><i class="fas fa-check-circle"></i> All caught up!</p>'
        : upcoming.map(item => `
            <div class="upcoming-item ${item.overdue ? 'overdue' : ''}">
                <div class="title">${item.title}</div>
                <div class="due-date">${item.due}</div>
                <div class="points">${item.points} pts</div>
            </div>
        `).join('');
}

function updateWeekButtons() {
    document.querySelectorAll('.week-btn').forEach(btn => {
        const week = parseInt(btn.dataset.week);
        const skipped    = state.config.skipReflectionWeeks.includes(week);
        const isSubmitted = !!state.weeklyReflections[week]?.submitted;
        const hasDate     = !!state.config.reflectionDueDates[week];
        btn.style.display = skipped ? 'none' : '';
        btn.classList.toggle('completed',    isSubmitted);
        btn.classList.toggle('active',       week === state.selectedWeek);
        btn.classList.toggle('not-assigned', !isSubmitted && !hasDate && !skipped);
    });
}

function updateWeekTopic() {
    const topic = WEEK_TOPICS[state.selectedWeek];
    const topicEl = document.getElementById('weekTopic');
    if (topic && topicEl) {
        topicEl.innerHTML = `
            <div class="card" style="background: var(--primary-light); border-left: 4px solid var(--primary);">
                <h4 style="margin-bottom: 5px;">${weekLabel(state.selectedWeek)}: ${topic.title}</h4>
                <p style="color: var(--gray-600); margin: 0;">Focus: ${topic.focus}</p>
            </div>
        `;
    }
}

function renderDeliverableCard(d) {
    const status = state.deliverables[d.id]?.status || 'pending';
    const isCurrent = d.week === state.currentWeek;
    const isAssigned = d.alwaysOpen || status === 'completed' || !!state.config.deliverableDueDates[d.id];
    const delState = state.deliverables[d.id] || {};
    const hasFeedback = status === 'completed' && (delState.teacherGrade !== undefined || delState.teacherFeedback);
    const feedbackBadge = hasFeedback
        ? `<span style="display:inline-flex;align-items:center;gap:4px;background:var(--success);color:#fff;font-size:11px;font-weight:600;padding:2px 8px;border-radius:10px;margin-left:8px;"><i class="fas fa-comment-dots"></i> Feedback</span>`
        : '';
    return `
        <div class="deliverable-card ${status} ${isCurrent ? 'current' : ''} ${!isAssigned ? 'not-assigned' : ''}" data-id="${d.id}">
            <div class="deliverable-number">${status === 'completed' ? '<i class="fas fa-check"></i>' : formatDeliverableLabel(d)}</div>
            <div class="deliverable-info">
                <div class="deliverable-title">${d.title}${feedbackBadge}</div>
                <div class="deliverable-meta">
                    <span>Unit ${d.unit || '?'}</span>
                    <span>${formatPhase(d.phase)}</span>
                    <span class="deliverable-points">${d.points} pts</span>
                </div>
            </div>
            <div class="deliverable-status status-${status}">${formatStatus(status)}</div>
        </div>
    `;
}

function updateDeliverablesList() {
    const list = document.getElementById('deliverablesList');
    const activePhase = document.querySelector('.phase-tab.active')?.dataset.phase || 'all';

    const filtered = (activePhase === 'all' ? DELIVERABLES : DELIVERABLES.filter(d => d.phase === activePhase))
        .filter(d => !d.hidden && !state.config.skipDeliverableWeeks.includes(d.id) && isForCourse(d));

    if (activePhase === 'all') {
        const unitGroups = [
            { key: '01', label: 'Unit 1 — Engineering Design Process' },
            { key: '02', label: 'Unit 2 — Fundamentals of CAD' },
            { key: '03', label: 'Unit 3 — Shop Safety' },
            { key: '04', label: 'Unit 4 — Programming, Electronics & Sensors' },
            { key: '05', label: 'Unit 5 — AI & Machine Learning' },
            { key: '06', label: 'Unit 6 — Career Readiness' },
            { key: '07', label: 'Unit 7 — Electrical Systems' },
            { key: '08', label: 'Unit 8 — Mechanisms' },
            { key: '09', label: 'Unit 9 — Capstone Project' },
            { key: 'p2', label: 'Project 2 — Christmas Ornament / Gift' },
            { key: 'p3', label: 'Project 3 — LED Sign / Wall Art' },
            { key: 'p4', label: 'Project 4 — Silicone Mold Making' },
            { key: 'p5', label: 'Project 5 — Useless Box' },
            { key: 'p6', label: 'Project 6 — Capstone' },
        ];
        list.innerHTML = unitGroups.map(u => {
            const unitDeliverables = filtered.filter(d => d.unit === u.key);
            if (!unitDeliverables.length) return '';
            return `
                <div class="unit-group">
                    <h4 class="unit-group-label">${u.label}</h4>
                    ${unitDeliverables.map(d => renderDeliverableCard(d)).join('')}
                </div>
            `;
        }).join('');
    } else {
        list.innerHTML = filtered.map(d => renderDeliverableCard(d)).join('');
    }

    list.querySelectorAll('.deliverable-card').forEach(card => {
        card.addEventListener('click', () => openDeliverableForm(parseInt(card.dataset.id)));
    });

    document.querySelectorAll('.phase-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.phase-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            updateDeliverablesList();
        });
    });
}

// ============================================
// WEEKLY REFLECTIONS
// ============================================
function initWeeklyReflectionForm() {
    document.querySelectorAll('.week-btn').forEach(btn => {
        btn.addEventListener('click', () => selectWeek(parseInt(btn.dataset.week)));
    });

    const addContrib = document.getElementById('addContribution');
    if (addContrib) addContrib.addEventListener('click', addContributionRow);

    const reflForm = document.getElementById('weeklyReflectionForm');
    if (reflForm) reflForm.addEventListener('submit', submitWeeklyReflection);

    const saveDraft = document.getElementById('saveReflectionDraft');
    if (saveDraft) saveDraft.addEventListener('click', saveReflectionDraft);

    document.querySelectorAll('.rubric-options input[type="radio"]').forEach(radio => {
        radio.addEventListener('change', () => {
            updateRubricScore();
            markDirty();
        });
    });

    if (document.getElementById('reflectionWeek')) selectWeek(state.currentWeek);
}

function selectWeek(week) {
    // Only capture form data if form has been populated (not on initial load)
    if (formInitialized) {
        captureReflectionFormData();
    }

    state.selectedWeek = week;
    document.getElementById('reflectionWeek').value = week;
    updateWeekButtons();
    updateWeekTopic();

    const existingData = state.weeklyReflections[week];
    if (existingData) {
        loadReflectionData(existingData);
    } else {
        clearReflectionForm();
    }

    // Mark form as initialized after first load
    formInitialized = true;
}

function addContributionRow() {
    const list = document.getElementById('contributionList');
    const newItem = document.createElement('div');
    newItem.className = 'contribution-item';
    newItem.innerHTML = `
        <input type="date" class="contrib-date" min="2020-01-01" max="2030-12-31" required>
        <input type="text" class="contrib-task" placeholder="I worked on..." required>
        <button type="button" class="btn btn-small" onclick="this.parentElement.remove()" style="padding: 8px;">
            <i class="fas fa-times"></i>
        </button>
    `;
    list.appendChild(newItem);
}

function loadReflectionData(data) {
    const contribList = document.getElementById('contributionList');
    contribList.innerHTML = '';

    (data.contributions || []).forEach((contrib, index) => {
        const item = document.createElement('div');
        item.className = 'contribution-item';
        item.innerHTML = `
            <input type="date" class="contrib-date" min="2020-01-01" max="2030-12-31" value="${contrib.date}" required>
            <input type="text" class="contrib-task" value="${contrib.task}" required>
            ${index >= 3 ? '<button type="button" class="btn btn-small" onclick="this.parentElement.remove()" style="padding: 8px;"><i class="fas fa-times"></i></button>' : ''}
        `;
        contribList.appendChild(item);
    });

    while (contribList.children.length < 3) addContributionRow();

    document.getElementById('evidenceLinks').value = data.evidenceLinks || '';
    document.getElementById('challenges').value = data.challenges || '';
    document.getElementById('solutions').value = data.solutions || '';

    const goalInputs = document.querySelectorAll('.goal-input');
    (data.goals || []).forEach((goal, index) => {
        if (goalInputs[index]) goalInputs[index].value = goal;
    });

    // Restore rubric selections
    if (data.rubric) {
        const rubricFields = ['Detail', 'Evidence', 'ProblemSolving', 'Goals'];
        rubricFields.forEach(field => {
            const value = data.rubric[field.toLowerCase()] || data.rubric[field.charAt(0).toLowerCase() + field.slice(1)];
            if (value) {
                const radio = document.querySelector(`input[name="rubric${field}"][value="${value}"]`);
                if (radio) radio.checked = true;
            }
        });
        updateRubricScore();
    } else {
        // Clear rubric if no data
        document.querySelectorAll('.rubric-options input[type="radio"]').forEach(r => r.checked = false);
        updateRubricScore();
    }

    // Restore evidence thumbnails for the selected week from state
    const preview = document.getElementById('evidencePreview');
    preview.innerHTML = '';
    state.evidence
        .filter(ev => ev.week === state.selectedWeek && (ev.data || ev.thumbnailLink))
        .forEach(ev => {
            const imgSrc = ev.thumbnailLink || ev.data;
            const thumb = document.createElement('div');
            thumb.className = 'evidence-thumb';
            thumb.innerHTML = `
                <img src="${imgSrc}" alt="Evidence" onerror="this.src='${PLACEHOLDER_IMG}'">
                <button type="button" class="remove-btn" onclick="removeEvidence('${ev.driveId || ''}', this.parentElement)">
                    <i class="fas fa-times"></i>
                </button>
            `;
            preview.appendChild(thumb);
        });

    // Hide validation errors when loading
    document.getElementById('validationErrors').style.display = 'none';

    // Show teacher feedback if available
    showTeacherFeedback(data);
}

function showTeacherFeedback(data) {
    const feedbackCard = document.getElementById('teacherFeedbackCard');
    const gradeDisplay = document.getElementById('teacherGradeDisplay');
    const feedbackText = document.getElementById('teacherFeedbackText');

    if ((data.submitted || data.status === 'completed') && (data.teacherGrade !== undefined || data.teacherFeedback)) {
        feedbackCard.style.display = 'block';
        gradeDisplay.textContent = data.teacherGrade !== undefined ? data.teacherGrade : (data.grade !== undefined ? data.grade : '--');
        feedbackText.textContent = data.teacherFeedback || 'No written feedback yet.';
    } else {
        feedbackCard.style.display = 'none';
    }
}

function clearReflectionForm() {
    document.getElementById('weeklyReflectionForm').reset();
    document.getElementById('contributionList').innerHTML = `
        <div class="contribution-item">
            <input type="date" class="contrib-date" min="2020-01-01" max="2030-12-31" required>
            <input type="text" class="contrib-task" placeholder="I wired the..." required>
        </div>
        <div class="contribution-item">
            <input type="date" class="contrib-date" min="2020-01-01" max="2030-12-31" required>
            <input type="text" class="contrib-task" placeholder="I coded the..." required>
        </div>
        <div class="contribution-item">
            <input type="date" class="contrib-date" min="2020-01-01" max="2030-12-31" required>
            <input type="text" class="contrib-task" placeholder="I tested/debugged..." required>
        </div>
    `;
    document.getElementById('evidencePreview').innerHTML = '';

    // Clear rubric selections
    document.querySelectorAll('.rubric-options input[type="radio"]').forEach(r => r.checked = false);
    updateRubricScore();

    // Hide validation errors
    document.getElementById('validationErrors').style.display = 'none';

    // Hide teacher feedback
    document.getElementById('teacherFeedbackCard').style.display = 'none';
}

function getReflectionFormData() {
    const contributions = [];
    document.querySelectorAll('.contribution-item').forEach(item => {
        const date = item.querySelector('.contrib-date').value;
        const task = item.querySelector('.contrib-task').value;
        if (date && task) {
            // Reject dates with unreasonable years (prevents year-10000 data corruption)
            const year = parseInt(date.substring(0, 4));
            if (year >= 2020 && year <= 2030) {
                contributions.push({ date, task });
            }
        }
    });

    const goals = [];
    document.querySelectorAll('.goal-input').forEach(input => {
        if (input.value) goals.push(input.value);
    });

    // Get rubric scores
    const rubric = {
        detail: parseInt(document.querySelector('input[name="rubricDetail"]:checked')?.value) || 0,
        evidence: parseInt(document.querySelector('input[name="rubricEvidence"]:checked')?.value) || 0,
        problemSolving: parseInt(document.querySelector('input[name="rubricProblemSolving"]:checked')?.value) || 0,
        goals: parseInt(document.querySelector('input[name="rubricGoals"]:checked')?.value) || 0
    };
    rubric.total = rubric.detail + rubric.evidence + rubric.problemSolving + rubric.goals;

    return {
        week: state.selectedWeek,
        contributions,
        evidenceLinks: document.getElementById('evidenceLinks').value,
        challenges: document.getElementById('challenges').value,
        solutions: document.getElementById('solutions').value,
        goals,
        rubric,
        updatedAt: new Date().toISOString()
    };
}

function captureReflectionFormData() {
    if (!state.selectedWeek) return;
    if (!document.getElementById('evidenceLinks')) return;
    const data = getReflectionFormData();
    const existing = state.weeklyReflections[state.selectedWeek];
    if (existing) {
        data.submitted = existing.submitted;
        data.submittedAt = existing.submittedAt;
        // Preserve teacher feedback (read-only from student perspective)
        data.teacherGrade = existing.teacherGrade;
        data.teacherFeedback = existing.teacherFeedback;
    }
    state.weeklyReflections[state.selectedWeek] = data;
}

function saveReflectionDraft() {
    const data = getReflectionFormData();
    data.submitted = false;
    // Preserve teacher feedback (read-only from student perspective)
    const existing = state.weeklyReflections[data.week];
    if (existing) {
        data.teacherGrade = existing.teacherGrade;
        data.teacherFeedback = existing.teacherFeedback;
    }
    state.weeklyReflections[data.week] = data;
    markDirty();
    showToast('Draft saved!', 'success');
}

function validateReflection(data) {
    const errors = [];
    const MIN_TASK_LENGTH = 15;
    const MIN_TEXT_LENGTH = 30;
    const MIN_GOAL_LENGTH = 10;

    // Check contributions count
    if (data.contributions.length < 3) {
        errors.push('Add at least 3 work contributions');
    }

    // Check contribution task lengths
    data.contributions.forEach((c, i) => {
        if (c.task.length < MIN_TASK_LENGTH) {
            errors.push(`Contribution ${i + 1} needs more detail (${c.task.length}/${MIN_TASK_LENGTH} characters)`);
        }
    });

    // Check challenges and solutions
    if (data.challenges.length < MIN_TEXT_LENGTH) {
        errors.push(`Challenges needs more detail (${data.challenges.length}/${MIN_TEXT_LENGTH} characters)`);
    }
    if (data.solutions.length < MIN_TEXT_LENGTH) {
        errors.push(`Solutions needs more detail (${data.solutions.length}/${MIN_TEXT_LENGTH} characters)`);
    }

    // Check goals
    data.goals.forEach((g, i) => {
        if (g.length < MIN_GOAL_LENGTH) {
            errors.push(`Goal ${i + 1} needs more detail (${g.length}/${MIN_GOAL_LENGTH} characters)`);
        }
    });

    // Evidence (photos/links) is optional — not validated.

    // Check rubric is completed
    if (data.rubric.total === 0) {
        errors.push('Complete the self-assessment rubric');
    }

    return errors;
}

function showValidationErrors(errors) {
    const container = document.getElementById('validationErrors');
    const list = document.getElementById('errorList');

    if (errors.length === 0) {
        container.style.display = 'none';
        return;
    }

    list.innerHTML = errors.map(e => `<li>${e}</li>`).join('');
    container.style.display = 'block';
    container.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function updateRubricScore() {
    const detail = parseInt(document.querySelector('input[name="rubricDetail"]:checked')?.value) || 0;
    const evidence = parseInt(document.querySelector('input[name="rubricEvidence"]:checked')?.value) || 0;
    const problemSolving = parseInt(document.querySelector('input[name="rubricProblemSolving"]:checked')?.value) || 0;
    const goals = parseInt(document.querySelector('input[name="rubricGoals"]:checked')?.value) || 0;
    const total = detail + evidence + problemSolving + goals;

    const scoreEl = document.getElementById('rubricScore');
    if (scoreEl) {
        scoreEl.innerHTML = `<strong>Self-Assessment Total:</strong> ${total} / 16 points`;
        scoreEl.style.color = total >= 12 ? 'var(--success)' : total >= 8 ? 'var(--warning)' : 'var(--gray-600)';
    }
}

function submitWeeklyReflection(e) {
    e.preventDefault();

    if (!state.config.reflectionDueDates[state.selectedWeek]) {
        showToast('This reflection hasn\'t been assigned yet.', 'error');
        return;
    }

    const data = getReflectionFormData();

    // Validate
    const errors = validateReflection(data);
    showValidationErrors(errors);

    if (errors.length > 0) {
        showToast('Please fix the errors before submitting', 'error');
        return;
    }

    data.submitted = true;
    data.submittedAt = new Date().toISOString();
    // Preserve teacher feedback (read-only from student perspective)
    const existing = state.weeklyReflections[data.week];
    if (existing) {
        data.teacherGrade = existing.teacherGrade;
        data.teacherFeedback = existing.teacherFeedback;
    }
    state.weeklyReflections[data.week] = data;
    saveToCloud(); // immediate save on submission
    updateUI();

    // Hide validation errors on success
    document.getElementById('validationErrors').style.display = 'none';

    showCelebration(`${weekLabel(data.week)} Reflection Submitted!`);
}

// ============================================
// EVIDENCE UPLOAD
// ============================================
function initEvidenceUpload() {
    const uploadZone = document.getElementById('uploadZone');
    const fileInput  = document.getElementById('evidenceFiles');
    if (!uploadZone || !fileInput) return;

    uploadZone.addEventListener('click', () => fileInput.click());
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = 'var(--primary)';
    });
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.style.borderColor = '';
    });
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = '';
        handleFiles(e.dataTransfer.files);
    });
    fileInput.addEventListener('change', () => handleFiles(fileInput.files));
}

async function handleFiles(files) {
    const preview = document.getElementById('evidencePreview');

    for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;

        // Show uploading placeholder
        const thumb = document.createElement('div');
        thumb.className = 'evidence-thumb uploading';
        thumb.innerHTML = `
            <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: var(--gray-100);">
                <i class="fas fa-spinner fa-spin" style="font-size: 24px; color: var(--gray-400);"></i>
            </div>
        `;
        preview.appendChild(thumb);

        // Upload to Google Drive
        const driveFile = await uploadToDrive(file, state.selectedWeek);

        if (driveFile) {
            // Success - update thumbnail with Drive image
            thumb.classList.remove('uploading');
            thumb.innerHTML = `
                <img src="${driveFile.thumbnailLink}" alt="Evidence" onerror="this.src='${PLACEHOLDER_IMG}'">
                <button type="button" class="remove-btn" onclick="removeEvidence('${driveFile.id}', this.parentElement)">
                    <i class="fas fa-times"></i>
                </button>
            `;

            state.evidence.push({
                type: 'weekly',
                week: state.selectedWeek,
                driveId: driveFile.id,
                filename: driveFile.name,
                thumbnailLink: driveFile.thumbnailLink,
                webViewLink: driveFile.webViewLink,
                uploadedAt: new Date().toISOString()
            });
            markDirty();
            showToast('Photo uploaded to Google Drive', 'success');
        } else {
            // Failed - remove placeholder
            thumb.remove();
        }
    }
}

function removeEvidence(driveId, element) {
    // Remove from state
    state.evidence = state.evidence.filter(e => e.driveId !== driveId);
    // Remove from DOM
    element.remove();
    markDirty();
    // Note: We don't delete from Drive - student keeps ownership
}

function compressImage(dataURL, callback) {
    const img = new Image();
    img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Scale down to max 1200px width while maintaining aspect ratio
        const maxWidth = 1200;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        // Export as JPEG at 80% quality (significantly smaller than PNG)
        callback(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.src = dataURL;
}

function loadEvidenceGallery() {
    const gallery = document.getElementById('evidenceGallery');

    if (state.evidence.length === 0) {
        gallery.innerHTML = '<p class="placeholder-text">No evidence uploaded yet.</p>';
        return;
    }

    gallery.innerHTML = state.evidence.map(item => {
        // Support both new Drive-based and legacy base64 evidence
        const imgSrc = item.thumbnailLink || item.data || '${PLACEHOLDER_IMG}';
        const viewLink = item.webViewLink || '#';

        return `
            <div class="gallery-item" data-type="${item.type}">
                <a href="${viewLink}" target="_blank" title="View full size">
                    <img src="${imgSrc}" alt="${item.filename || 'Evidence'}" onerror="this.src='${PLACEHOLDER_IMG}'">
                </a>
                <div class="gallery-item-info">
                    <div class="date">${item.uploadedAt ? new Date(item.uploadedAt).toLocaleDateString() : 'Unknown'}</div>
                    <div class="caption">Week ${item.week || '?'}</div>
                </div>
            </div>
        `;
    }).join('');
}

// ============================================
// DELIVERABLES
// ============================================
function initDeliverables() {
    document.getElementById('closeDeliverableModal').addEventListener('click', () => {
        document.getElementById('deliverableModal').classList.remove('active');
    });
}

function openDeliverableForm(id) {
    const deliverable = DELIVERABLES.find(d => d.id === id);
    let existing = state.deliverables[id] || {};
    // Restore answers typed before a reload / sign-out (Ctrl+R lost a student's work)
    if (isQuestionDeliverable(id) && existing.status !== 'completed') {
        existing = { ...existing, ...loadDeliverableDraft(id) };
    }

    const modal = document.getElementById('deliverableModal');
    const content = document.getElementById('deliverableFormContent');

    content.innerHTML = `
        <h2><i class="fas fa-clipboard-list"></i> ${deliverable.title}</h2>
        <p style="color: var(--gray-600); margin-bottom: 20px;">${deliverableDescription(deliverable)}</p>

        <div style="display: flex; gap: 16px; margin-bottom: 20px;">
            <span style="background: var(--primary-light); color: var(--primary); padding: 6px 12px; border-radius: 20px; font-size: 14px;">
                ${deliverable.unit ? 'Unit ' + deliverable.unit : 'Week ' + deliverable.week}
            </span>
            <span style="background: #e8f5e9; color: var(--success); padding: 6px 12px; border-radius: 20px; font-size: 14px;">
                ${deliverable.points} points
            </span>
        </div>

        ${deliverable.requirements?.length ? `
        <div class="card" style="background: var(--gray-50);">
            <h4 style="margin-bottom: 12px;">Requirements</h4>
            <ul style="margin-left: 20px;">
                ${deliverable.requirements.map(r => `<li style="margin-bottom: 8px;">${r}</li>`).join('')}
            </ul>
        </div>` : ''}

        ${renderRubricCard(id)}

        <div id="teacherFeedbackCard" class="card" style="display: none; background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 100%); border-left: 4px solid var(--success); margin-top: 20px;">
            <h3 style="color: var(--success); margin-bottom: 12px;"><i class="fas fa-comment-dots"></i> Teacher Feedback</h3>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                <span style="font-weight: 600;">Your Score:</span>
                <span id="teacherGradeDisplay" style="font-size: 24px; font-weight: 700; color: var(--success);">--</span>
                <span style="color: var(--gray-600);">pts</span>
            </div>
            <div id="teacherFeedbackText" style="background: white; padding: 12px 16px; border-radius: 8px; color: var(--gray-700); font-style: italic; white-space: pre-wrap;">
                No feedback yet.
            </div>
        </div>

        <form id="deliverableForm" style="margin-top: 20px;">

            ${deliverable.hasLevelSelect ? `
            <div class="form-group">
                <label>Completion Level</label>
                <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 6px;">
                    ${[['L1','Level 1 — Replicate exactly'],['L2','Level 2 — Modify + document'],['L3','Level 3 — Custom design']].map(([val, label]) => `
                    <label style="display:flex;align-items:center;gap:8px;cursor:pointer;padding:8px 16px;border:2px solid ${existing.level===val?'var(--primary)':'var(--gray-200)'};border-radius:8px;font-weight:${existing.level===val?'600':'400'};transition:border-color 0.15s;">
                        <input type="radio" name="cadLevel" value="${val}" ${existing.level===val?'checked':''} style="accent-color:var(--primary);">
                        ${label}
                    </label>`).join('')}
                </div>
            </div>` : ''}

            ${deliverable.questions?.length ? `
            <div class="form-group">
                <label>${deliverable.questionsLabel || 'Learning Check — Q1–Q5'}</label>
                <p style="font-size:13px;color:var(--gray-500);margin-bottom:14px;margin-top:4px;">${deliverable.questionsIntro || 'Answer in your own words (2–4 sentences each). Answer from what you built — not from notes.'}</p>
                ${deliverable.questions.map((q, i) => q.parts ? `
                <div style="margin-bottom:16px;">
                    <div style="font-size:14px;font-weight:500;margin-bottom:6px;">Q${i+1}: ${q.text}</div>
                    ${q.parts.map((p, j) => {
                        const key = 'q' + (i+1) + String.fromCharCode(97 + j);
                        return `
                    <div style="margin:0 0 8px 16px;">
                        <label for="cad-${key}" style="font-size:13px;margin-bottom:4px;display:block;">${p.label}</label>
                        <input type="text" id="cad-${key}" placeholder="${p.placeholder || 'Your answer…'}" value="${escapeHtml(existing[key] || '').replace(/"/g, '&quot;')}" style="width:100%;padding:8px;border:1px solid var(--gray-200);border-radius:6px;font-size:13px;box-sizing:border-box;">
                    </div>`;
                    }).join('')}
                </div>` : `
                <div style="margin-bottom:16px;">
                    <label for="cad-q${i+1}" style="font-size:14px;font-weight:500;margin-bottom:6px;display:block;">Q${i+1}: ${q}</label>
                    <textarea id="cad-q${i+1}" rows="3" placeholder="Your answer…" style="width:100%;padding:8px;border:1px solid var(--gray-200);border-radius:6px;font-size:13px;resize:vertical;box-sizing:border-box;">${existing['q'+(i+1)]||''}</textarea>
                </div>`).join('')}
            </div>` : ''}

            ${deliverable.challenges?.length ? `
            <div class="form-group">
                <label>${deliverable.challengesLabel || 'Challenges'}</label>
                <p style="font-size:13px;color:var(--gray-500);margin-bottom:14px;margin-top:4px;">${deliverable.challengesIntro || ''}</p>
                ${deliverable.challenges.map((c, i) => `
                <div style="margin-bottom:16px;">
                    <label for="cad-c${i+1}" style="font-size:14px;font-weight:600;margin-bottom:4px;display:block;">${c.title}</label>
                    <p style="font-size:13px;color:var(--gray-600);margin:0 0 6px;">${c.prompt}</p>
                    <textarea id="cad-c${i+1}" rows="4" placeholder="Resistor used, predicted vs. simulated current, explanation…" style="width:100%;padding:8px;border:1px solid var(--gray-200);border-radius:6px;font-size:13px;resize:vertical;box-sizing:border-box;">${existing['c'+(i+1)]||''}</textarea>
                </div>`).join('')}
            </div>` : ''}

            ${deliverable.timeLimit ? `
            <div class="form-group">
                <label for="completionTime">Completion Time (seconds)</label>
                <div style="display: flex; align-items: center; gap: 12px;">
                    <input type="number" id="completionTime" min="0" max="${deliverable.timeLimit * 2}" step="1"
                           value="${existing.completionTime || ''}"
                           placeholder="e.g. 45"
                           style="width: 120px;">
                    <span style="color: var(--gray-500); font-size: 14px;">
                        Time limit: ${deliverable.timeLimit} seconds (${Math.floor(deliverable.timeLimit / 60)}:${String(deliverable.timeLimit % 60).padStart(2, '0')})
                    </span>
                </div>
            </div>
            ` : ''}


            ${id === 0 ? `
            <div style="margin-bottom:8px;">

              <!-- top bar -->
              <div style="background:var(--gray-50);border-radius:8px;padding:10px 16px;margin-bottom:20px;border:1px solid var(--gray-200);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                <span style="font-size:13px;color:var(--gray-600);">Work through all three days — your draft saves automatically.</span>
                <a href="../../Unit_06_Career_Ready_Practices/CRP_Student_Activity.html" target="_blank"
                   style="font-size:13px;color:var(--primary);font-weight:600;white-space:nowrap;">Printable Version ↗</a>
              </div>

              <!-- DAY 1 -->
              <div style="background:var(--gray-800);color:#fff;padding:12px 16px;border-radius:8px;margin-bottom:14px;">
                <h3 style="margin:0;font-size:15px;font-weight:700;">Day 1 — Where Could This Take You?</h3>
                <p style="margin:3px 0 0;font-size:12px;opacity:.75;">Research at least 3 careers or trades on bls.gov/ooh — engineering AND trades both qualify.</p>
              </div>
              <div class="card" style="margin-bottom:20px;border-left:3px solid var(--primary);overflow-x:auto;">
                <p style="font-size:13px;color:var(--gray-500);margin-bottom:10px;">Browse Architecture &amp; Engineering, Installation &amp; Repair, or Construction &amp; Extraction. Electricians, welders, HVAC techs, CNC machinists, and plumbers all qualify. "Connection to This Class" = something you actually did — motors, wiring, programming, CAD, sensors.</p>
                <div style="overflow-x:auto;">
                  <table style="width:100%;border-collapse:collapse;font-size:13px;min-width:620px;">
                    <thead>
                      <tr style="border-bottom:2px solid var(--gray-200);">
                        <th style="padding:7px 6px;text-align:left;font-size:11px;color:var(--gray-500);font-weight:600;">#</th>
                        <th style="padding:7px 6px;text-align:left;font-size:11px;color:var(--gray-500);font-weight:600;">Career / Trade Title</th>
                        <th style="padding:7px 6px;text-align:left;font-size:11px;color:var(--gray-500);font-weight:600;">Median Annual Salary</th>
                        <th style="padding:7px 6px;text-align:left;font-size:11px;color:var(--gray-500);font-weight:600;">Education / Training</th>
                        <th style="padding:7px 6px;text-align:left;font-size:11px;color:var(--gray-500);font-weight:600;">10-Yr Growth</th>
                        <th style="padding:7px 6px;text-align:left;font-size:11px;color:var(--gray-500);font-weight:600;">Connection to This Class</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${[1,2,3].map(n => `
                      <tr style="border-bottom:1px solid var(--gray-100);">
                        <td style="padding:5px 6px;font-weight:700;color:var(--gray-400);">${n}</td>
                        <td style="padding:4px 3px;"><input type="text" id="d0C${n}Title" value="${existing['career'+n+'Title']||''}" placeholder="e.g. Electrician" style="width:100%;padding:5px;border:1px solid var(--gray-200);border-radius:4px;font-size:12px;min-width:110px;"></td>
                        <td style="padding:4px 3px;"><input type="text" id="d0C${n}Salary" value="${existing['career'+n+'Salary']||''}" placeholder="$61,590" style="width:80px;padding:5px;border:1px solid var(--gray-200);border-radius:4px;font-size:12px;"></td>
                        <td style="padding:4px 3px;"><input type="text" id="d0C${n}Edu" value="${existing['career'+n+'Edu']||''}" placeholder="Apprenticeship" style="width:100%;padding:5px;border:1px solid var(--gray-200);border-radius:4px;font-size:12px;min-width:100px;"></td>
                        <td style="padding:4px 3px;"><input type="text" id="d0C${n}Growth" value="${existing['career'+n+'Growth']||''}" placeholder="11%" style="width:48px;padding:5px;border:1px solid var(--gray-200);border-radius:4px;font-size:12px;"></td>
                        <td style="padding:4px 3px;"><input type="text" id="d0C${n}Connect" value="${existing['career'+n+'Connect']||''}" placeholder="Motor wiring, sensors…" style="width:100%;padding:5px;border:1px solid var(--gray-200);border-radius:4px;font-size:12px;min-width:120px;"></td>
                      </tr>`).join('')}
                    </tbody>
                  </table>
                </div>
              </div>

              <!-- DAY 2 -->
              <div style="background:var(--gray-800);color:#fff;padding:12px 16px;border-radius:8px;margin-bottom:14px;">
                <h3 style="margin:0;font-size:15px;font-weight:700;">Day 2 — The Real Numbers</h3>
                <p style="margin:3px 0 0;font-size:12px;opacity:.75;"><a href="https://smartasset.com/taxes/paycheck-calculator" target="_blank" style="color:#adf;">smartasset.com/taxes/paycheck-calculator</a> (Michigan, Single) &nbsp;·&nbsp; <a href="https://www.nerdwallet.com/cost-of-living-calculator" target="_blank" style="color:#adf;">nerdwallet.com/cost-of-living-calculator</a></p>
              </div>

              <!-- Part A: Paycheck -->
              <div class="card" style="margin-bottom:14px;border-left:3px solid var(--success);">
                <h4 style="margin-bottom:10px;font-size:14px;"><i class="fas fa-dollar-sign"></i> Part A — Your Paycheck</h4>
                <p style="font-size:13px;color:var(--gray-500);margin-bottom:12px;">Pick the career you want to analyze in depth. Enter its median salary into the SmartAsset calculator (Michigan, Single filing status) and record the results.</p>
                <div class="form-group" style="margin-bottom:12px;">
                  <label style="font-size:13px;font-weight:600;">Career chosen for this analysis</label>
                  <input type="text" id="d0Career" value="${existing.careerTitle||''}" placeholder="e.g. Electrician"
                         style="width:100%;padding:8px;border:1px solid var(--gray-200);border-radius:6px;font-size:14px;margin-top:4px;box-sizing:border-box;">
                </div>
                <div style="display:flex;gap:12px;flex-wrap:wrap;">
                  <div style="flex:1;min-width:130px;">
                    <label style="display:block;font-size:12px;font-weight:600;color:var(--gray-600);margin-bottom:4px;">Median Annual Salary (BLS)</label>
                    <input type="number" id="d0Salary" value="${existing.medianSalary||''}" placeholder="e.g. 61590"
                           style="width:100%;padding:8px;border:1px solid var(--gray-200);border-radius:6px;font-size:14px;box-sizing:border-box;">
                  </div>
                  <div style="flex:1;min-width:130px;">
                    <label style="display:block;font-size:12px;font-weight:600;color:var(--gray-600);margin-bottom:4px;">Monthly Take-Home (Net Pay)</label>
                    <input type="number" id="d0MonthlyNet" value="${existing.monthlyNet||''}" placeholder="e.g. 3800"
                           class="d0-net-input"
                           style="width:100%;padding:8px;border:1px solid var(--gray-200);border-radius:6px;font-size:14px;box-sizing:border-box;">
                  </div>
                </div>
              </div>

              <!-- Part B: Monthly Budget -->
              <div class="card" style="margin-bottom:14px;border-left:3px solid #f59e0b;">
                <h4 style="margin-bottom:8px;font-size:14px;"><i class="fas fa-wallet"></i> Part B — Monthly Budget</h4>
                <p style="font-size:13px;color:var(--gray-500);margin-bottom:10px;">Use your monthly take-home as your income. Michigan averages shown as a guide — adjust for your situation.</p>
                <table style="width:100%;border-collapse:collapse;font-size:13px;">
                  <thead>
                    <tr style="border-bottom:2px solid var(--gray-200);">
                      <th style="text-align:left;padding:6px 8px;font-size:12px;color:var(--gray-500);font-weight:600;">Category</th>
                      <th style="text-align:center;padding:6px 8px;font-size:12px;color:var(--gray-500);font-weight:600;">Monthly ($)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style="border-bottom:1px solid var(--gray-100);"><td style="padding:5px 8px;">Housing <span style="font-size:11px;color:var(--gray-400);">~$950–1,100</span></td><td style="padding:4px 8px;text-align:center;"><input type="number" id="d0BudgHousing" value="${existing.budgHousing||''}" placeholder="0" class="d0-budget-input" style="width:84px;padding:5px;text-align:center;border:1px solid var(--gray-200);border-radius:4px;font-size:13px;"></td></tr>
                    <tr style="border-bottom:1px solid var(--gray-100);"><td style="padding:5px 8px;">Transportation <span style="font-size:11px;color:var(--gray-400);">~$400–600</span></td><td style="padding:4px 8px;text-align:center;"><input type="number" id="d0BudgTransport" value="${existing.budgTransport||''}" placeholder="0" class="d0-budget-input" style="width:84px;padding:5px;text-align:center;border:1px solid var(--gray-200);border-radius:4px;font-size:13px;"></td></tr>
                    <tr style="border-bottom:1px solid var(--gray-100);"><td style="padding:5px 8px;">Groceries <span style="font-size:11px;color:var(--gray-400);">~$250–350</span></td><td style="padding:4px 8px;text-align:center;"><input type="number" id="d0BudgGroceries" value="${existing.budgGroceries||''}" placeholder="0" class="d0-budget-input" style="width:84px;padding:5px;text-align:center;border:1px solid var(--gray-200);border-radius:4px;font-size:13px;"></td></tr>
                    <tr style="border-bottom:1px solid var(--gray-100);"><td style="padding:5px 8px;">Utilities <span style="font-size:11px;color:var(--gray-400);">~$150–200</span></td><td style="padding:4px 8px;text-align:center;"><input type="number" id="d0BudgUtilities" value="${existing.budgUtilities||''}" placeholder="0" class="d0-budget-input" style="width:84px;padding:5px;text-align:center;border:1px solid var(--gray-200);border-radius:4px;font-size:13px;"></td></tr>
                    <tr style="border-bottom:1px solid var(--gray-100);"><td style="padding:5px 8px;">Cell phone <span style="font-size:11px;color:var(--gray-400);">~$50–80</span></td><td style="padding:4px 8px;text-align:center;"><input type="number" id="d0BudgPhone" value="${existing.budgPhone||''}" placeholder="0" class="d0-budget-input" style="width:84px;padding:5px;text-align:center;border:1px solid var(--gray-200);border-radius:4px;font-size:13px;"></td></tr>
                    <tr style="border-bottom:1px solid var(--gray-100);"><td style="padding:5px 8px;">Health insurance / co-pays <span style="font-size:11px;color:var(--gray-400);">~$100–200</span></td><td style="padding:4px 8px;text-align:center;"><input type="number" id="d0BudgHealth" value="${existing.budgHealth||''}" placeholder="0" class="d0-budget-input" style="width:84px;padding:5px;text-align:center;border:1px solid var(--gray-200);border-radius:4px;font-size:13px;"></td></tr>
                    <tr style="border-bottom:1px solid var(--gray-100);"><td style="padding:5px 8px;">Savings <span style="font-size:11px;color:var(--gray-400);">goal: 10–20% of take-home</span></td><td style="padding:4px 8px;text-align:center;"><input type="number" id="d0BudgSavings" value="${existing.budgSavings||''}" placeholder="0" class="d0-budget-input" style="width:84px;padding:5px;text-align:center;border:1px solid var(--gray-200);border-radius:4px;font-size:13px;"></td></tr>
                    <tr style="border-bottom:1px solid var(--gray-100);"><td style="padding:5px 8px;">Personal / Entertainment <span style="font-size:11px;color:var(--gray-400);">~$100–200</span></td><td style="padding:4px 8px;text-align:center;"><input type="number" id="d0BudgEntertain" value="${existing.budgEntertain||''}" placeholder="0" class="d0-budget-input" style="width:84px;padding:5px;text-align:center;border:1px solid var(--gray-200);border-radius:4px;font-size:13px;"></td></tr>
                    <tr style="border-top:2px solid var(--gray-200);background:var(--gray-50);">
                      <td style="padding:7px 8px;font-weight:700;font-size:13px;">Total Monthly Expenses</td>
                      <td style="padding:7px 8px;text-align:center;font-weight:700;" id="d0BudgTotal">—</td>
                    </tr>
                    <tr style="background:var(--gray-50);">
                      <td style="padding:7px 8px;font-weight:700;font-size:13px;">Remaining After Expenses</td>
                      <td style="padding:7px 8px;text-align:center;font-weight:700;" id="d0BudgRemaining">—</td>
                    </tr>
                  </tbody>
                </table>
                <div style="margin-top:14px;">
                  <label style="font-size:13px;font-weight:600;display:block;margin-bottom:4px;">Budget Check</label>
                  <p style="font-size:12px;color:var(--gray-500);margin-bottom:6px;">1) Does your budget balance? If not, what would you cut first?&nbsp;&nbsp;2) If an unexpected expense hit ($800 car repair, medical bill) — where does that money come from?</p>
                  <textarea id="d0BudgetResp" rows="3" placeholder="Answer both questions in 2–4 sentences…" style="width:100%;padding:8px;border:1px solid var(--gray-200);border-radius:6px;font-size:13px;resize:vertical;box-sizing:border-box;">${existing.budgetResp||''}</textarea>
                </div>
              </div>

              <!-- Part C: Location -->
              <div class="card" style="margin-bottom:20px;border-left:3px solid var(--primary);">
                <h4 style="margin-bottom:8px;font-size:14px;"><i class="fas fa-map-marker-alt"></i> Part C — Location Matters</h4>
                <p style="font-size:13px;color:var(--gray-500);margin-bottom:12px;">Compare your salary in Kalamazoo, MI to one other city using the NerdWallet cost-of-living calculator. What would you need to earn there to maintain the same lifestyle?</p>
                <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
                  <div style="flex:2;min-width:140px;">
                    <label style="display:block;font-size:12px;font-weight:600;color:var(--gray-600);margin-bottom:4px;">City you compared to Kalamazoo</label>
                    <input type="text" id="d0CompCity" value="${existing.compCity||''}" placeholder="e.g. Austin, TX"
                           style="width:100%;padding:8px;border:1px solid var(--gray-200);border-radius:6px;font-size:14px;box-sizing:border-box;">
                  </div>
                  <div style="flex:1;min-width:120px;">
                    <label style="display:block;font-size:12px;font-weight:600;color:var(--gray-600);margin-bottom:4px;">Salary needed there ($)</label>
                    <input type="number" id="d0CompSalary" value="${existing.compSalary||''}" placeholder="e.g. 82000"
                           style="width:100%;padding:8px;border:1px solid var(--gray-200);border-radius:6px;font-size:14px;box-sizing:border-box;">
                  </div>
                </div>
                <textarea id="d0LocationResp" rows="2" placeholder="What does this tell you about where you might want to live after training or graduation?" style="width:100%;padding:8px;border:1px solid var(--gray-200);border-radius:6px;font-size:13px;resize:vertical;box-sizing:border-box;">${existing.locationResp||''}</textarea>
              </div>

              <!-- DAY 3 -->
              <div style="background:var(--gray-800);color:#fff;padding:12px 16px;border-radius:8px;margin-bottom:14px;">
                <h3 style="margin:0;font-size:15px;font-weight:700;">Day 3 — Your Engineering Career Plan</h3>
                <p style="margin:3px 0 0;font-size:12px;opacity:.75;">Write 2–4 sentences per prompt. This is Deliverable 0 — submit it here when done.</p>
              </div>
              <div class="card" style="margin-bottom:8px;border-left:3px solid var(--primary);">
                <div class="form-group">
                  <label for="d0Prompt1">Prompt 1 — Career Interest</label>
                  <p style="font-size:12px;color:var(--gray-500);margin-bottom:6px;margin-top:-4px;">Which career or trade interests you most, and why? Connect your answer to something specific you built or learned in this class.</p>
                  <textarea id="d0Prompt1" rows="4" placeholder="Write 2–4 sentences…">${existing.prompt1||''}</textarea>
                </div>
                <div class="form-group">
                  <label for="d0Prompt2">Prompt 2 — Education Path</label>
                  <p style="font-size:12px;color:var(--gray-500);margin-bottom:6px;margin-top:-4px;">What education or training would you need? Be specific (e.g., apprenticeship, associate degree, bachelor's).</p>
                  <textarea id="d0Prompt2" rows="4" placeholder="Write 2–4 sentences…">${existing.prompt2||''}</textarea>
                </div>
                <div class="form-group">
                  <label for="d0Prompt3">Prompt 3 — Financial Reality</label>
                  <p style="font-size:12px;color:var(--gray-500);margin-bottom:6px;margin-top:-4px;">What would your monthly take-home be on a starting salary in this field? Was it more or less than you expected, and why does it matter?</p>
                  <textarea id="d0Prompt3" rows="4" placeholder="Write 2–4 sentences…">${existing.prompt3||''}</textarea>
                </div>
                <div class="form-group">
                  <label for="d0Prompt4">Prompt 4 — Financial Goal</label>
                  <p style="font-size:12px;color:var(--gray-500);margin-bottom:6px;margin-top:-4px;">Name one specific financial goal for your first year of working. Include an amount and a purpose — not just "save money."</p>
                  <textarea id="d0Prompt4" rows="4" placeholder="Write 2–4 sentences…">${existing.prompt4||''}</textarea>
                </div>
                <div class="form-group" style="margin-bottom:0;">
                  <label for="d0Prompt5">Prompt 5 — Career Ready Skills</label>
                  <p style="font-size:12px;color:var(--gray-500);margin-bottom:6px;margin-top:-4px;">Name one Career Ready skill you practiced in this class and give a specific example of when you used it.</p>
                  <textarea id="d0Prompt5" rows="4" placeholder="Write 2–4 sentences…">${existing.prompt5||''}</textarea>
                </div>
              </div>
            </div>
            ` : ''}

            ${deliverable.type === 'googleDoc'
                ? renderDocDeliverableUI(id, deliverable, existing)
                : `
            ${id === 10 ? `
            <div style="display:flex;flex-direction:column;gap:14px;margin-top:4px;">

              <div class="card" style="border-left:3px solid var(--primary);padding:16px;">
                <h4 style="margin-bottom:4px;">1 — Entry Questionnaire</h4>
                <p style="font-size:13px;color:var(--gray-500);margin-bottom:18px;">Helps your teacher plan project groups. Fill it out here — all fields required unless marked optional.</p>

                <div class="form-group" style="margin-bottom:14px;">
                  <label for="d10Period" style="font-size:14px;font-weight:600;">Class Period</label>
                  <select id="d10Period" style="width:100%;padding:8px 10px;border:1px solid var(--gray-300);border-radius:6px;font-size:14px;background:var(--card-bg);color:var(--text);">
                    <option value="">— select your period —</option>
                    ${[1,2,3,4,5,6,7].map(n => `<option value="${n}" ${existing.period == n ? 'selected' : ''}>Period ${n}</option>`).join('')}
                  </select>
                </div>

                <div style="margin-bottom:16px;">
                  <div style="font-size:14px;font-weight:600;margin-bottom:10px;">Rate your experience <span style="font-weight:400;font-size:12px;color:var(--gray-500);">(1 = no experience · 4 = confident)</span></div>
                  ${[
                    ['Coding / programming', 'd10ExpCoding', 'expCoding'],
                    ['3D modeling / CAD',    'd10ExpCAD',    'expCAD'],
                    ['Electronics &amp; wiring', 'd10ExpElec', 'expElec'],
                    ['Building with tools', 'd10ExpBuild',   'expBuild'],
                  ].map(([label, selId, key]) => `
                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap;">
                      <span style="font-size:13px;min-width:170px;">${label}</span>
                      <select id="${selId}" style="padding:6px 10px;border:1px solid var(--gray-300);border-radius:6px;font-size:13px;background:var(--card-bg);color:var(--text);">
                        <option value="">—</option>
                        <option value="1" ${existing[key]==='1'||existing[key]===1 ? 'selected':''}>1 — No experience</option>
                        <option value="2" ${existing[key]==='2'||existing[key]===2 ? 'selected':''}>2 — Tried it once or twice</option>
                        <option value="3" ${existing[key]==='3'||existing[key]===3 ? 'selected':''}>3 — Used it in class before</option>
                        <option value="4" ${existing[key]==='4'||existing[key]===4 ? 'selected':''}>4 — Confident, I know what I'm doing</option>
                      </select>
                    </div>
                  `).join('')}
                </div>

                <div class="form-group" style="margin-bottom:14px;">
                  <label for="d10TeamRole" style="font-size:14px;font-weight:600;">Team Role: In a group, I'm usually…</label>
                  <select id="d10TeamRole" style="width:100%;padding:8px 10px;border:1px solid var(--gray-300);border-radius:6px;font-size:14px;background:var(--card-bg);color:var(--text);">
                    <option value="">— select one —</option>
                    <option value="leader" ${existing.teamRole==='leader'?'selected':''}>The leader — I take charge and keep things moving</option>
                    <option value="builder" ${existing.teamRole==='builder'?'selected':''}>The builder — I prefer hands-on making and assembly</option>
                    <option value="planner" ${existing.teamRole==='planner'?'selected':''}>The planner — I map out steps before we dive in</option>
                    <option value="troubleshooter" ${existing.teamRole==='troubleshooter'?'selected':''}>The troubleshooter — I fix what isn't working</option>
                    <option value="flexible" ${existing.teamRole==='flexible'?'selected':''}>It depends on the project and team</option>
                  </select>
                </div>

                <div class="form-group" style="margin-bottom:14px;">
                  <label for="d10WhenStuck" style="font-size:14px;font-weight:600;">When I'm stuck, I…</label>
                  <select id="d10WhenStuck" style="width:100%;padding:8px 10px;border:1px solid var(--gray-300);border-radius:6px;font-size:14px;background:var(--card-bg);color:var(--text);">
                    <option value="">— select one —</option>
                    <option value="solo" ${existing.whenStuck==='solo'?'selected':''}>Keep trying on my own until I figure it out</option>
                    <option value="teammate" ${existing.whenStuck==='teammate'?'selected':''}>Ask a teammate or classmate right away</option>
                    <option value="lookup" ${existing.whenStuck==='lookup'?'selected':''}>Look it up online or in my notes first</option>
                    <option value="teacher" ${existing.whenStuck==='teacher'?'selected':''}>Ask the teacher</option>
                    <option value="break" ${existing.whenStuck==='break'?'selected':''}>Step away, then come back with fresh eyes</option>
                  </select>
                </div>

                <div class="form-group" style="margin-bottom:14px;">
                  <label for="d10WorkPace" style="font-size:14px;font-weight:600;">My work pace: I…</label>
                  <select id="d10WorkPace" style="width:100%;padding:8px 10px;border:1px solid var(--gray-300);border-radius:6px;font-size:14px;background:var(--card-bg);color:var(--text);">
                    <option value="">— select one —</option>
                    <option value="steady" ${existing.workPace==='steady'?'selected':''}>Work steadily from start to finish</option>
                    <option value="slow-start" ${existing.workPace==='slow-start'?'selected':''}>Start slow, then pick up speed toward the end</option>
                    <option value="bursts" ${existing.workPace==='bursts'?'selected':''}>Work in bursts of energy with short breaks</option>
                    <option value="front-loaded" ${existing.workPace==='front-loaded'?'selected':''}>Plan everything carefully, then execute quickly</option>
                  </select>
                </div>

                <div class="form-group" style="margin-bottom:18px;">
                  <label for="d10Excited" style="font-size:14px;font-weight:600;">I'm especially excited about…</label>
                  <textarea id="d10Excited" rows="2" placeholder="What part of this course are you most looking forward to?" style="width:100%;padding:8px 10px;border:1px solid var(--gray-300);border-radius:6px;font-size:14px;background:var(--card-bg);color:var(--text);resize:vertical;">${existing.excited || ''}</textarea>
                </div>

                <div style="border-top:1px solid var(--gray-200);padding-top:14px;">
                  <div style="font-size:14px;font-weight:600;margin-bottom:4px;">Partner preferences <span style="font-weight:400;color:var(--gray-500);font-size:12px;">— optional &amp; confidential</span></div>
                  <p style="font-size:12px;color:var(--gray-500);margin-bottom:12px;">Include a first name and last initial (e.g., <em>Alex S</em>). This is one input among many — it doesn't guarantee a specific partner.</p>
                  <div class="form-group" style="margin-bottom:10px;">
                    <label for="d10PartnerGood" style="font-size:13px;color:var(--gray-600);">Someone you work really well with</label>
                    <input type="text" id="d10PartnerGood" placeholder="First name + last initial  (e.g., Alex S)" value="${existing.partnerGoodWith || ''}" style="width:100%;padding:7px 10px;border:1px solid var(--gray-300);border-radius:6px;font-size:14px;background:var(--card-bg);color:var(--text);">
                  </div>
                  <div class="form-group" style="margin-bottom:0;">
                    <label for="d10PartnerStruggle" style="font-size:13px;color:var(--gray-600);">Someone you'd struggle to work with</label>
                    <input type="text" id="d10PartnerStruggle" placeholder="First name + last initial  (e.g., Alex S)" value="${existing.partnerStruggles || ''}" style="width:100%;padding:7px 10px;border:1px solid var(--gray-300);border-radius:6px;font-size:14px;background:var(--card-bg);color:var(--text);">
                  </div>
                </div>
              </div>

              <div class="card" style="border-left:3px solid var(--success);padding:16px;">
                <h4 style="margin-bottom:8px;">2 — Signed Safety Contract</h4>
                <p style="font-size:14px;color:var(--gray-600);margin-bottom:14px;">The paper copy must be signed by you <em>and</em> a parent/guardian and returned to Mr. Bombich.</p>
                <label style="display:flex;align-items:center;gap:10px;font-size:14px;cursor:pointer;">
                  <input type="checkbox" id="d10ContractTurnedIn" ${existing.contractTurnedIn ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--success);">
                  I have turned in my signed safety contract to Mr. Bombich
                </label>
              </div>
            </div>
            ` : ''}

            ${id === 425 ? `
            <div style="margin-bottom:8px;">
              <div style="background:var(--gray-50);border-radius:8px;padding:10px 16px;margin-bottom:20px;border:1px solid var(--gray-200);">
                <span style="font-size:13px;color:var(--gray-600);">Fill this in during the lesson — use your CAD file for Part 1 and a calculator for Parts 2–3.</span>
              </div>

              <div class="card" style="margin-bottom:16px;">
                <h4 style="margin-bottom:4px;color:var(--primary);">Part 1 — Your Wedge Geometry</h4>
                <p style="font-size:13px;color:var(--gray-500);margin-bottom:14px;">Open your CAD file and record these three dimensions.</p>
                <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;margin-bottom:14px;">
                  <div class="form-group" style="margin:0;">
                    <label for="d425L" style="font-size:13px;">Length <em>L</em> (mm)</label>
                    <input type="number" id="d425L" min="0" step="0.1" placeholder="e.g. 80" value="${existing.wedgeL || ''}" style="width:100%;box-sizing:border-box;">
                  </div>
                  <div class="form-group" style="margin:0;">
                    <label for="d425H" style="font-size:13px;">Max height <em>h</em> (mm)</label>
                    <input type="number" id="d425H" min="0" step="0.1" placeholder="e.g. 12" value="${existing.wedgeH || ''}" style="width:100%;box-sizing:border-box;">
                  </div>
                  <div class="form-group" style="margin:0;">
                    <label for="d425Theta" style="font-size:13px;">Taper angle θ (°)</label>
                    <input type="number" id="d425Theta" min="0" max="45" step="0.1" placeholder="e.g. 8.5" value="${existing.wedgeTheta || ''}" style="width:100%;box-sizing:border-box;">
                  </div>
                </div>
                <div style="background:var(--primary-light,#e8eaf6);border-radius:6px;padding:8px 12px;margin-bottom:12px;font-size:13px;">
                  <strong>MA = L ÷ h</strong>
                </div>
                <div class="form-group" style="margin-bottom:0;">
                  <label for="d425MA" style="font-size:13px;">Your calculated MA</label>
                  <input type="number" id="d425MA" min="0" step="0.01" placeholder="e.g. 6.67" value="${existing.wedgeMA || ''}" style="max-width:180px;">
                </div>
              </div>

              <div class="card" style="margin-bottom:16px;">
                <h4 style="margin-bottom:4px;color:var(--primary);">Part 2 — Force Conversion</h4>
                <p style="font-size:13px;color:var(--gray-500);margin-bottom:12px;">A closing door pushes your wedge with about <strong>15 N</strong> of horizontal force.</p>
                <div style="background:var(--primary-light,#e8eaf6);border-radius:6px;padding:8px 12px;margin-bottom:12px;font-size:13px;">
                  <strong>N<sub>floor</sub> = 15 N × MA</strong>
                </div>
                <div class="form-group" style="margin-bottom:0;">
                  <label for="d425Nfloor" style="font-size:13px;">Floor normal force N<sub>floor</sub> (N)</label>
                  <input type="number" id="d425Nfloor" min="0" step="0.1" placeholder="15 × your MA" value="${existing.nFloor || ''}" style="max-width:200px;">
                </div>
              </div>

              <div class="card" style="margin-bottom:16px;">
                <h4 style="margin-bottom:4px;color:var(--primary);">Part 3 — Will It Hold?</h4>
                <p style="font-size:13px;color:var(--gray-500);margin-bottom:10px;">Self-locking condition: <strong>μ &gt; tan(θ)</strong>. Compute tan(θ) on your calculator, then compare to each μ below.</p>
                <div style="overflow-x:auto;">
                  <table style="width:100%;border-collapse:collapse;font-size:13px;">
                    <thead>
                      <tr style="background:var(--gray-100,#f5f5f5);">
                        <th style="padding:8px 10px;text-align:left;border:1px solid var(--gray-200);font-weight:600;">Floor</th>
                        <th style="padding:8px 10px;text-align:center;border:1px solid var(--gray-200);font-weight:600;">μ (PLA)</th>
                        <th style="padding:8px 10px;text-align:center;border:1px solid var(--gray-200);font-weight:600;">Self-locking?</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td style="padding:8px 10px;border:1px solid var(--gray-200);">Smooth tile</td>
                        <td style="padding:8px 10px;border:1px solid var(--gray-200);text-align:center;">0.27</td>
                        <td style="padding:8px 10px;border:1px solid var(--gray-200);text-align:center;">
                          <select id="d425LockTile" style="font-size:13px;padding:3px 6px;border:1px solid var(--gray-200);border-radius:4px;background:var(--bg,white);">
                            <option value="">—</option>
                            <option value="yes" ${existing.lockTile === 'yes' ? 'selected' : ''}>Yes</option>
                            <option value="no" ${existing.lockTile === 'no' ? 'selected' : ''}>No</option>
                          </select>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:8px 10px;border:1px solid var(--gray-200);">Hardwood / laminate</td>
                        <td style="padding:8px 10px;border:1px solid var(--gray-200);text-align:center;">0.33</td>
                        <td style="padding:8px 10px;border:1px solid var(--gray-200);text-align:center;">
                          <select id="d425LockHardwood" style="font-size:13px;padding:3px 6px;border:1px solid var(--gray-200);border-radius:4px;background:var(--bg,white);">
                            <option value="">—</option>
                            <option value="yes" ${existing.lockHardwood === 'yes' ? 'selected' : ''}>Yes</option>
                            <option value="no" ${existing.lockHardwood === 'no' ? 'selected' : ''}>No</option>
                          </select>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:8px 10px;border:1px solid var(--gray-200);">Carpet</td>
                        <td style="padding:8px 10px;border:1px solid var(--gray-200);text-align:center;">0.50</td>
                        <td style="padding:8px 10px;border:1px solid var(--gray-200);text-align:center;">
                          <select id="d425LockCarpet" style="font-size:13px;padding:3px 6px;border:1px solid var(--gray-200);border-radius:4px;background:var(--bg,white);">
                            <option value="">—</option>
                            <option value="yes" ${existing.lockCarpet === 'yes' ? 'selected' : ''}>Yes</option>
                            <option value="no" ${existing.lockCarpet === 'no' ? 'selected' : ''}>No</option>
                          </select>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div class="card" style="margin-bottom:16px;background:var(--gray-50,#f8f9fa);">
                <h4 style="margin-bottom:4px;color:var(--primary);"><i class="fas fa-calculator"></i> Trig Calculator</h4>
                <p style="font-size:12px;color:var(--gray-500);margin:0 0 12px;">Use these while filling out the table and reflection above.</p>
                <div style="display:flex;gap:16px;flex-wrap:wrap;">
                  <div style="flex:1;min-width:160px;">
                    <label style="font-size:12px;font-weight:600;color:var(--gray-600);display:block;margin-bottom:4px;">tan(θ°)</label>
                    <div style="display:flex;align-items:center;gap:6px;">
                      <input id="calcTanIn" type="number" placeholder="angle °" step="any" style="width:90px;padding:5px 8px;border:1px solid var(--gray-200);border-radius:5px;font-size:13px;"
                        oninput="const v=parseFloat(this.value);document.getElementById('calcTanOut').textContent=isNaN(v)?'—':Math.tan(v*Math.PI/180).toFixed(4);">
                      <span style="font-size:13px;color:var(--gray-500);">→</span>
                      <span id="calcTanOut" style="font-size:14px;font-weight:600;color:var(--primary);min-width:56px;">—</span>
                    </div>
                  </div>
                  <div style="flex:1;min-width:160px;">
                    <label style="font-size:12px;font-weight:600;color:var(--gray-600);display:block;margin-bottom:4px;">arctan(x) → degrees</label>
                    <div style="display:flex;align-items:center;gap:6px;">
                      <input id="calcAtanIn" type="number" placeholder="decimal" step="any" style="width:90px;padding:5px 8px;border:1px solid var(--gray-200);border-radius:5px;font-size:13px;"
                        oninput="const v=parseFloat(this.value);document.getElementById('calcAtanOut').textContent=isNaN(v)?'—':(Math.atan(v)*180/Math.PI).toFixed(2)+'°';">
                      <span style="font-size:13px;color:var(--gray-500);">→</span>
                      <span id="calcAtanOut" style="font-size:14px;font-weight:600;color:var(--primary);min-width:56px;">—</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="card" style="margin-bottom:16px;">
                <h4 style="margin-bottom:12px;color:var(--primary);">Part 4 — Reflect</h4>
                <div class="form-group">
                  <label for="d425Reflect1" style="font-size:13px;">1. Based on today's physics, is there anything about your doorstop design you'd change? Reference a specific dimension or angle.</label>
                  <textarea id="d425Reflect1" rows="3" placeholder="Be specific — reference a dimension or angle from your design." style="width:100%;padding:8px;border:1px solid var(--gray-200);border-radius:6px;font-size:13px;resize:vertical;box-sizing:border-box;">${existing.reflect1 || ''}</textarea>
                </div>
                <div class="form-group" style="margin-bottom:0;">
                  <label style="font-size:13px;display:block;margin-bottom:8px;">2. PLA on tile has μ ≈ 0.27. What's the maximum taper angle that keeps your doorstop self-locking? Is your design under that limit?</label>
                  <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end;">
                    <div>
                      <label for="d425Q2MaxAngle" style="font-size:12px;color:var(--gray-500);">Max angle — arctan(0.27) ≈ ___°</label>
                      <input type="number" id="d425Q2MaxAngle" min="0" max="45" step="0.1" placeholder="°" value="${existing.q2MaxAngle || ''}" style="width:80px;display:block;margin-top:4px;">
                    </div>
                    <div>
                      <label for="d425Q2SelfLocking" style="font-size:12px;color:var(--gray-500);">My design is self-locking on tile:</label>
                      <select id="d425Q2SelfLocking" style="font-size:13px;padding:5px 8px;border:1px solid var(--gray-200);border-radius:4px;display:block;margin-top:4px;background:var(--bg,white);">
                        <option value="">—</option>
                        <option value="yes" ${existing.q2SelfLocking === 'yes' ? 'selected' : ''}>Yes</option>
                        <option value="no" ${existing.q2SelfLocking === 'no' ? 'selected' : ''}>No</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            ` : ''}

            ${id !== 0 && id !== 10 && id !== 425 && !deliverable.questions?.length ? `
            <div class="form-group">
                <label for="deliverableContent">Your Submission</label>
                <textarea id="deliverableContent" rows="8" placeholder="Describe what you did, paste your code, explain your process...">${existing.content || ''}</textarea>
            </div>` : ''}

            ${(id !== 0 && id !== 10 && id !== 425 && !deliverable.hidePhotos) ? `
            <div class="form-group">
                <label>
                    Photos / Screenshots
                    <span style="font-weight: normal; color: var(--gray-500); font-size: 13px;">— if applicable</span>
                </label>
                <div id="deliverablePhotoZone"
                    style="border: 2px dashed var(--gray-300); border-radius: 8px; padding: 16px; text-align: center; cursor: pointer; color: var(--gray-500); font-size: 14px;"
                    onclick="document.getElementById('deliverablePhotoInput').click()"
                    ondragover="event.preventDefault(); this.style.borderColor='var(--primary)';"
                    ondragleave="this.style.borderColor='var(--gray-300)';"
                    ondrop="event.preventDefault(); this.style.borderColor='var(--gray-300)'; handleDeliverablePhotos(event.dataTransfer.files, ${id});">
                    <i class="fas fa-camera" style="font-size: 20px; margin-bottom: 6px; display: block;"></i>
                    Click or drag photos here
                </div>
                <input type="file" id="deliverablePhotoInput" accept="image/*" multiple style="display: none;"
                    onchange="handleDeliverablePhotos(this.files, ${id}); this.value='';">
                <div id="deliverablePhotoPreview" style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px;">
                    ${(existing.photos || []).map(p => `
                        <div class="evidence-thumb" style="position: relative; width: 80px; height: 80px; border-radius: 6px; overflow: hidden;">
                            <img src="${p.thumbnailLink}" alt="${p.filename}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='${PLACEHOLDER_IMG}'">
                            <a href="${p.webViewLink}" target="_blank" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.4); opacity: 0; transition: opacity 0.2s; color: white; font-size: 18px; text-decoration: none;"
                               onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0">
                                <i class="fas fa-expand"></i>
                            </a>
                            <button type="button" onclick="removeDeliverablePhoto('${p.driveId}', ${id}, this.closest('.evidence-thumb'))"
                                style="position: absolute; top: 2px; right: 2px; background: rgba(0,0,0,0.6); color: white; border: none; border-radius: 50%; width: 20px; height: 20px; cursor: pointer; font-size: 11px; display: flex; align-items: center; justify-content: center;">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>` : ''}

            ${id !== 10 && id !== 425 && !deliverable.hideLinks ? `
            <div class="form-group">
                <label for="deliverableLinks">Supporting Documentation</label>
                <textarea id="deliverableLinks" rows="3" placeholder="Links, notes, or brief code snippets">${existing.links || ''}</textarea>
            </div>` : ''}

            <div class="form-actions">
                <button type="button" class="btn btn-secondary" onclick="saveDeliverableDraft(${id})">
                    <i class="fas fa-save"></i> Save Draft
                </button>
                ${id === 0 ? `<button type="button" class="btn btn-secondary" onclick="checkD0Work()">
                    <i class="fas fa-comments"></i> Check My Work
                </button>` : ''}
                ${QUESTION_FEEDBACK[id] && existing.status === 'completed' ? `<button type="button" class="btn btn-secondary" onclick="renderQuestionFeedbackPanel(DELIVERABLES.find(d => d.id === ${id}), state.deliverables[${id}])">
                    <i class="fas fa-lightbulb"></i> View Feedback
                </button>` : ''}
                <button type="submit" class="btn btn-primary">
                    <i class="fas fa-paper-plane"></i> Submit
                </button>
            </div>`}
        </form>
        ${id === 0 ? '<div id="d0FeedbackResult" style="margin-top:16px;"></div>' : ''}
    `;

    // Attach dirty listeners to form inputs
    content.querySelectorAll('textarea, input').forEach(el => {
        el.addEventListener('input', markDirty);
        if (isQuestionDeliverable(id)) el.addEventListener('input', () => saveDeliverableDraftLocal(id));
    });

    // Live budget total/remaining for D0
    if (id === 0) {
        const budgetInputIds = ['d0BudgHousing','d0BudgTransport','d0BudgGroceries','d0BudgUtilities','d0BudgPhone','d0BudgHealth','d0BudgSavings','d0BudgEntertain'];
        function updateBudgetTotals() {
            const net = parseFloat(document.getElementById('d0MonthlyNet')?.value) || 0;
            const total = budgetInputIds.reduce((sum, bid) => sum + (parseFloat(document.getElementById(bid)?.value) || 0), 0);
            const remaining = net - total;
            const totalEl = document.getElementById('d0BudgTotal');
            const remainEl = document.getElementById('d0BudgRemaining');
            if (totalEl) totalEl.textContent = total > 0 ? '$' + total.toLocaleString() : '—';
            if (remainEl) {
                if (net > 0 || total > 0) {
                    remainEl.textContent = (remaining >= 0 ? '+$' : '-$') + Math.abs(remaining).toLocaleString();
                    remainEl.style.color = remaining >= 0 ? 'var(--success)' : 'var(--danger)';
                } else {
                    remainEl.textContent = '—';
                    remainEl.style.color = '';
                }
            }
        }
        content.querySelectorAll('.d0-budget-input, .d0-net-input').forEach(el => el.addEventListener('input', updateBudgetTotals));
        updateBudgetTotals();
    }

    document.getElementById('deliverableForm').addEventListener('submit', (e) => {
        e.preventDefault();
        submitDeliverable(id);
    });

    showTeacherFeedback(existing);
    modal.classList.add('active');
}

// ============================================
// DELIVERABLE PHOTO UPLOAD
// ============================================
async function handleDeliverablePhotos(files, deliverableId) {
    const preview = document.getElementById('deliverablePhotoPreview');
    if (!preview) return;

    for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;

        const thumb = document.createElement('div');
        thumb.className = 'evidence-thumb';
        thumb.style.cssText = 'position: relative; width: 80px; height: 80px; border-radius: 6px; overflow: hidden; background: var(--gray-100); display: flex; align-items: center; justify-content: center;';
        thumb.innerHTML = `<i class="fas fa-spinner fa-spin" style="font-size: 20px; color: var(--gray-400);"></i>`;
        preview.appendChild(thumb);

        const driveFile = await uploadToDrive(file, state.selectedWeek);
        if (driveFile) {
            if (!state.deliverables[deliverableId]) state.deliverables[deliverableId] = {};
            if (!state.deliverables[deliverableId].photos) state.deliverables[deliverableId].photos = [];
            state.deliverables[deliverableId].photos.push({
                driveId: driveFile.id,
                filename: driveFile.name,
                thumbnailLink: driveFile.thumbnailLink,
                webViewLink: driveFile.webViewLink,
                uploadedAt: new Date().toISOString()
            });
            thumb.innerHTML = `
                <img src="${driveFile.thumbnailLink}" alt="${driveFile.name}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='${PLACEHOLDER_IMG}'">
                <a href="${driveFile.webViewLink}" target="_blank" style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.4); opacity: 0; transition: opacity 0.2s; color: white; font-size: 18px; text-decoration: none;"
                   onmouseover="this.style.opacity=1" onmouseout="this.style.opacity=0"><i class="fas fa-expand"></i></a>
                <button type="button" onclick="removeDeliverablePhoto('${driveFile.id}', ${deliverableId}, this.closest('.evidence-thumb'))"
                    style="position: absolute; top: 2px; right: 2px; background: rgba(0,0,0,0.6); color: white; border: none; border-radius: 50%; width: 20px; height: 20px; cursor: pointer; font-size: 11px; display: flex; align-items: center; justify-content: center;">
                    <i class="fas fa-times"></i>
                </button>
            `;
            markDirty();
            showToast('Photo uploaded', 'success');
        } else {
            thumb.remove();
        }
    }
}

function removeDeliverablePhoto(driveId, deliverableId, element) {
    if (state.deliverables[deliverableId]?.photos) {
        state.deliverables[deliverableId].photos = state.deliverables[deliverableId].photos.filter(p => p.driveId !== driveId);
    }
    element.remove();
    markDirty();
}

const CAD_DELIVERABLE_IDS = [21, 22, 23, 24, 25, 26, 27];

// Deliverables whose form is the generic Q1–Qn (+ optional challenges) block
function isQuestionDeliverable(id) {
    return CAD_DELIVERABLE_IDS.includes(id) || !!DELIVERABLES.find(d => d.id === id)?.questions?.length;
}

// ── Question-deliverable draft autosave ──
// Typed answers live only in the form until Save Draft/Submit, so a reload (Ctrl+R)
// or sign-out wiped them. Every keystroke now goes to localStorage, and into state
// so the 30-second cloud auto-save carries it too.
function deliverableDraftKey(id) {
    return 'deliverableDraft_' + (state.student?.email || 'pending') + '_' + id;
}

function saveDeliverableDraftLocal(id) {
    const data = collectCadDeliverableData();
    try { localStorage.setItem(deliverableDraftKey(id), JSON.stringify(data)); } catch (e) {}
    const prev = state.deliverables[id] || {};
    if (prev.status !== 'completed') {
        state.deliverables[id] = { ...prev, ...data, status: 'in-progress', updatedAt: new Date().toISOString() };
    }
}

function loadDeliverableDraft(id) {
    try { return JSON.parse(localStorage.getItem(deliverableDraftKey(id)) || '{}'); } catch (e) { return {}; }
}

function clearDeliverableDraft(id) {
    try { localStorage.removeItem(deliverableDraftKey(id)); } catch (e) {}
}

// Ask before a reload/close while there are unsaved changes
window.addEventListener('beforeunload', (e) => {
    if (state.student && isDirty) {
        e.preventDefault();
        e.returnValue = '';
    }
});

function collectCadDeliverableData() {
    return {
        level: document.querySelector('input[name="cadLevel"]:checked')?.value || '',
        q1: document.getElementById('cad-q1')?.value || '',
        q2: document.getElementById('cad-q2')?.value || '',
        q3: document.getElementById('cad-q3')?.value || '',
        q4: document.getElementById('cad-q4')?.value || '',
        q5: document.getElementById('cad-q5')?.value || '',
        c1: document.getElementById('cad-c1')?.value || '',
        c2: document.getElementById('cad-c2')?.value || '',
        // Multi-part questions: q3a, q3b, …
        ...Object.fromEntries([...document.querySelectorAll('[id^="cad-q"]')]
            .filter(el => /^cad-q\d+[a-z]$/.test(el.id))
            .map(el => [el.id.slice(4), el.value || ''])),
    };
}

// Answer text for question i (0-based): multi-part answers are joined "(a) … / (b) …"
function questionAnswer(q, i, data) {
    if (!q.parts) return data['q' + (i+1)] || '';
    return q.parts.map((p, j) => {
        const a = (data['q' + (i+1) + String.fromCharCode(97 + j)] || '').trim();
        return a ? `${p.label.match(/^\(\w\)/)?.[0] || ''} ${a}`.trim() : '';
    }).filter(Boolean).join('\n   ');
}

function saveDeliverableDraft(id) {
    const completionTimeEl = document.getElementById('completionTime');
    state.deliverables[id] = {
        ...state.deliverables[id],
        content: document.getElementById('deliverableContent')?.value || '',
        links: document.getElementById('deliverableLinks')?.value || '',
        completionTime: completionTimeEl ? parseInt(completionTimeEl.value) || null : null,
        ...(id === 0 ? collectDeliverable0CustomData() : {}),
        ...(id === 10 ? collectD10Data() : {}),
        ...(id === 425 ? collectD425Data() : {}),
        ...(isQuestionDeliverable(id) ? collectCadDeliverableData() : {}),
        // photos are written to state live on upload, preserved here via spread
        status: 'in-progress',
        updatedAt: new Date().toISOString()
    };
    saveToCloud();
    updateUI();
    showToast('Draft saved!', 'success');
}

function formatCadDeliverableContent(id, customData) {
    const deliverable = DELIVERABLES.find(d => d.id === id);
    const levelLabel = { L1: 'Level 1 — Replicate exactly', L2: 'Level 2 — Modify + document', L3: 'Level 3 — Custom design' };
    const plain = s => s.replace(/<sub>(.*?)<\/sub>/g, '_$1').replace(/<[^>]+>/g, '');
    let out = `=== ${deliverable.title} ===\n`;
    if (CAD_DELIVERABLE_IDS.includes(id)) {
        out += `Completion Level: ${levelLabel[customData.level] || customData.level || '(not set)'}\n\n`;
    }
    (deliverable.questions || []).forEach((q, i) => {
        out += `Q${i+1}: ${plain(q.parts ? q.text + ' ' + q.parts.map(p => p.label).join(' ') : q)}\n`;
        out += `A: ${questionAnswer(q, i, customData) || '(not answered)'}\n\n`;
    });
    (deliverable.challenges || []).forEach((c, i) => {
        out += `${c.title}\n`;
        out += `Results: ${customData['c'+(i+1)] || '(not answered)'}\n\n`;
    });
    return out.trim();
}

// ============================================
// D1.0 — ENTRY QUESTIONNAIRE HELPERS
// ============================================
function collectD10Data() {
    return {
        quizDone: true, // completing the inline form = done
        contractTurnedIn: document.getElementById('d10ContractTurnedIn')?.checked || false,
        period:    document.getElementById('d10Period')?.value    || '',
        expCoding: document.getElementById('d10ExpCoding')?.value || '',
        expCAD:    document.getElementById('d10ExpCAD')?.value    || '',
        expElec:   document.getElementById('d10ExpElec')?.value   || '',
        expBuild:  document.getElementById('d10ExpBuild')?.value  || '',
        teamRole:  document.getElementById('d10TeamRole')?.value  || '',
        whenStuck: document.getElementById('d10WhenStuck')?.value || '',
        workPace:  document.getElementById('d10WorkPace')?.value  || '',
        excited:   (document.getElementById('d10Excited')?.value  || '').trim(),
        partnerGoodWith:   (document.getElementById('d10PartnerGood')?.value     || '').trim(),
        partnerStruggles:  (document.getElementById('d10PartnerStruggle')?.value || '').trim(),
    };
}

function formatD10Content(d) {
    const expLabel = v => ({ '1':'1 — No experience','2':'2 — Tried it once or twice','3':'3 — Used it in class before','4':'4 — Confident' }[v] || v || '—');
    const roleLabel = { leader:'The leader', builder:'The builder', planner:'The planner', troubleshooter:'The troubleshooter', flexible:'Depends on situation' };
    const stuckLabel = { solo:'Try on my own', teammate:'Ask a teammate', lookup:'Look it up first', teacher:'Ask the teacher', break:'Step away and return' };
    const paceLabel  = { steady:'Steady from start to finish', 'slow-start':'Slow start, fast finish', bursts:'Work in bursts', 'front-loaded':'Plan carefully, execute fast' };
    let out = '=== Entry Questionnaire ===\n';
    out += `Period: ${d.period || '—'}\n`;
    out += '\nExperience Ratings:\n';
    out += `  Coding/Programming: ${expLabel(d.expCoding)}\n`;
    out += `  3D Modeling/CAD:    ${expLabel(d.expCAD)}\n`;
    out += `  Electronics/Wiring: ${expLabel(d.expElec)}\n`;
    out += `  Building with Tools:${expLabel(d.expBuild)}\n`;
    out += `\nTeam Role:  ${roleLabel[d.teamRole]  || d.teamRole  || '—'}\n`;
    out += `When Stuck: ${stuckLabel[d.whenStuck] || d.whenStuck || '—'}\n`;
    out += `Work Pace:  ${paceLabel[d.workPace]   || d.workPace  || '—'}\n`;
    out += `\nExcited About: ${d.excited || '—'}\n`;
    if (d.partnerGoodWith)  out += `\nWorks Well With: ${d.partnerGoodWith} (confidential)\n`;
    if (d.partnerStruggles) out += `Struggles With:  ${d.partnerStruggles} (confidential)\n`;
    out += `\nSafety Contract Turned In: ${d.contractTurnedIn ? 'Yes' : 'No'}`;
    return out;
}

function collectDeliverable0CustomData() {
    const g = id => (document.getElementById(id)?.value || '').trim();
    const n = id => parseInt(document.getElementById(id)?.value) || 0;
    return {
        // Day 1 research table
        career1Title:   g('d0C1Title'),  career1Salary: g('d0C1Salary'), career1Edu: g('d0C1Edu'), career1Growth: g('d0C1Growth'), career1Connect: g('d0C1Connect'),
        career2Title:   g('d0C2Title'),  career2Salary: g('d0C2Salary'), career2Edu: g('d0C2Edu'), career2Growth: g('d0C2Growth'), career2Connect: g('d0C2Connect'),
        career3Title:   g('d0C3Title'),  career3Salary: g('d0C3Salary'), career3Edu: g('d0C3Edu'), career3Growth: g('d0C3Growth'), career3Connect: g('d0C3Connect'),
        // Day 2 paycheck
        careerTitle:    g('d0Career'),
        medianSalary:   n('d0Salary'),
        monthlyNet:     n('d0MonthlyNet'),
        // Day 2 budget
        budgHousing:    n('d0BudgHousing'),   budgTransport: n('d0BudgTransport'),
        budgGroceries:  n('d0BudgGroceries'), budgUtilities: n('d0BudgUtilities'),
        budgPhone:      n('d0BudgPhone'),      budgHealth:    n('d0BudgHealth'),
        budgSavings:    n('d0BudgSavings'),    budgEntertain: n('d0BudgEntertain'),
        budgetResp:     g('d0BudgetResp'),
        // Day 2 location
        compCity:       g('d0CompCity'),  compSalary: n('d0CompSalary'),
        locationResp:   g('d0LocationResp'),
        // Day 3 prompts
        prompt1: g('d0Prompt1'), prompt2: g('d0Prompt2'), prompt3: g('d0Prompt3'),
        prompt4: g('d0Prompt4'), prompt5: g('d0Prompt5'),
    };
}

function formatDeliverable0Content(d) {
    const fmt = v => v ? '$' + Number(v).toLocaleString() : '—';
    const budgetTotal = ['budgHousing','budgTransport','budgGroceries','budgUtilities','budgPhone','budgHealth','budgSavings','budgEntertain']
        .reduce((sum, k) => sum + (Number(d[k]) || 0), 0);
    const budgetRemaining = (d.monthlyNet || 0) - budgetTotal;

    const careerRow = n => [d['career'+n+'Title'], d['career'+n+'Salary'], d['career'+n+'Edu'], d['career'+n+'Growth'], d['career'+n+'Connect']]
        .map(v => v || '—').join(' | ');

    return [
        'CAREER READY PRACTICES — UNIT 00',
        '',
        '=== DAY 1: CAREER RESEARCH ===',
        'Format: Title | Median Salary | Education | 10-Yr Growth | Connection to Class',
        '1. ' + careerRow(1),
        '2. ' + careerRow(2),
        '3. ' + careerRow(3),
        '',
        '=== DAY 2: PAYCHECK & BUDGET ===',
        `Career analyzed: ${d.careerTitle || '—'}`,
        `Median Annual Salary: ${fmt(d.medianSalary)}`,
        `Monthly Take-Home (Net Pay): ${fmt(d.monthlyNet)}`,
        '',
        'Monthly Budget:',
        `  Housing: ${fmt(d.budgHousing)}`,
        `  Transportation: ${fmt(d.budgTransport)}`,
        `  Groceries: ${fmt(d.budgGroceries)}`,
        `  Utilities: ${fmt(d.budgUtilities)}`,
        `  Cell phone: ${fmt(d.budgPhone)}`,
        `  Health insurance: ${fmt(d.budgHealth)}`,
        `  Savings: ${fmt(d.budgSavings)}`,
        `  Entertainment: ${fmt(d.budgEntertain)}`,
        `  TOTAL EXPENSES: ${fmt(budgetTotal)}`,
        `  REMAINING: ${budgetRemaining >= 0 ? '+' : ''}${fmt(budgetRemaining)}`,
        '',
        d.budgetResp ? 'Budget check response: ' + d.budgetResp : '',
        '',
        `Location comparison: Kalamazoo, MI vs. ${d.compCity || '(not entered)'}`,
        d.compSalary ? `Salary needed in ${d.compCity}: ${fmt(d.compSalary)}` : '',
        d.locationResp ? 'Location reflection: ' + d.locationResp : '',
        '',
        '=== DAY 3: REFLECTION PROMPTS ===',
        'PROMPT 1 — CAREER INTEREST:',
        d.prompt1 || '(not answered)',
        '',
        'PROMPT 2 — EDUCATION PATH:',
        d.prompt2 || '(not answered)',
        '',
        'PROMPT 3 — FINANCIAL REALITY:',
        d.prompt3 || '(not answered)',
        '',
        'PROMPT 4 — FINANCIAL GOAL:',
        d.prompt4 || '(not answered)',
        '',
        'PROMPT 5 — CAREER READY SKILLS:',
        d.prompt5 || '(not answered)',
    ].filter(line => line !== null && line !== undefined).join('\n');
}

function submitDeliverable(id) {
    const deliverable = DELIVERABLES.find(d => d.id === id);
    if (deliverable?.type === 'googleDoc') {
        submitGoogleDocDeliverable(id);
        return;
    }
    if (!deliverable?.alwaysOpen && state.deliverables[id]?.status !== 'completed' && !state.config.deliverableDueDates[deliverable?.id]) {
        showToast('This deliverable hasn\'t been assigned yet.', 'error');
        return;
    }
    const content = document.getElementById('deliverableContent')?.value || '';
    const completionTimeEl = document.getElementById('completionTime');
    const photos = state.deliverables[id]?.photos || [];

    // Deliverable 0: all five prompts must have meaningful text
    if (id === 0) {
        const d0 = collectDeliverable0CustomData();
        if (!d0.careerTitle) { showToast('Please enter the career or trade you chose', 'error'); return; }
        const prompts = [d0.prompt1, d0.prompt2, d0.prompt3, d0.prompt4, d0.prompt5];
        const short = prompts.findIndex(p => !p || p.length < 50);
        if (short >= 0) { showToast(`Prompt ${short + 1} needs more detail (at least 50 characters)`, 'error'); return; }
    } else if (id === 10) {
        // Required selects
        const d10Required = [
            ['d10Period',    'Please select your class period'],
            ['d10ExpCoding', 'Please rate your coding / programming experience'],
            ['d10ExpCAD',    'Please rate your 3D modeling / CAD experience'],
            ['d10ExpElec',   'Please rate your electronics & wiring experience'],
            ['d10ExpBuild',  'Please rate your building with tools experience'],
            ['d10TeamRole',  'Please select your team role'],
            ['d10WhenStuck', 'Please select what you do when stuck'],
            ['d10WorkPace',  'Please select your work pace'],
        ];
        for (const [fid, msg] of d10Required) {
            if (!document.getElementById(fid)?.value) { showToast(msg, 'error'); return; }
        }
        if ((document.getElementById('d10Excited')?.value.trim() || '').length < 10) {
            showToast("Please tell us what you're excited about (at least a sentence)", 'error'); return;
        }
        // Partner names: optional, but if provided must be at least "First Last-or-Initial"
        const validPartnerName = s => !s || /^\s*[A-Za-z'-]+\s+[A-Za-z'-]/.test(s);
        if (!validPartnerName(document.getElementById('d10PartnerGood')?.value || '')) {
            showToast('Partner name needs a first name and last initial — e.g., "Alex S"', 'error'); return;
        }
        if (!validPartnerName(document.getElementById('d10PartnerStruggle')?.value || '')) {
            showToast('Partner name needs a first name and last initial — e.g., "Alex S"', 'error'); return;
        }
        if (!document.getElementById('d10ContractTurnedIn')?.checked) {
            showToast('Please confirm you have turned in your signed safety contract', 'error'); return;
        }
    } else if (id === 425) {
        const d = collectD425Data();
        if (!d.wedgeL || !d.wedgeH || !d.wedgeTheta) { showToast('Fill in all three wedge dimensions (L, h, θ)', 'error'); return; }
        if (!d.wedgeMA) { showToast('Enter your calculated mechanical advantage', 'error'); return; }
        if (!d.nFloor) { showToast('Enter your floor normal force calculation', 'error'); return; }
        if (!d.lockTile || !d.lockHardwood || !d.lockCarpet) { showToast('Complete the self-locking table for all three floor types', 'error'); return; }
        if (!d.reflect1 || d.reflect1.length < 20) { showToast('Answer reflection question 1 with at least a sentence', 'error'); return; }
        if (!d.q2MaxAngle) { showToast('Calculate the max angle for question 2', 'error'); return; }
        if (!d.q2SelfLocking) { showToast('Answer whether your design is self-locking on tile', 'error'); return; }
    } else if (CAD_DELIVERABLE_IDS.includes(id)) {
        const cadData = collectCadDeliverableData();
        if (!cadData.level) {
            showToast('Please select your completion level (Level 1, 2, or 3)', 'error');
            return;
        }
        if (!cadData.q1 || cadData.q1.length < 30) {
            showToast('Q1 needs more detail (at least 30 characters)', 'error');
            return;
        }
        if (photos.length === 0) {
            showToast('Please upload at least one screenshot', 'error');
            return;
        }
    } else if (isQuestionDeliverable(id)) {
        const qa = collectCadDeliverableData();
        for (const [i, q] of deliverable.questions.entries()) {
            if (q.parts) {
                const j = q.parts.findIndex((_, j) => !(qa['q' + (i+1) + String.fromCharCode(97 + j)] || '').trim());
                if (j >= 0) { showToast(`Answer Q${i + 1}${String.fromCharCode(97 + j)}`, 'error'); return; }
            } else if ((qa['q'+(i+1)] || '').trim().length < 5) {
                showToast(`Answer Q${i + 1} — show your math`, 'error'); return;
            }
        }
        const missingC = (deliverable.challenges || []).findIndex((_, i) => (qa['c'+(i+1)] || '').trim().length < 20);
        if (missingC >= 0) { showToast(`Record your Tinkercad results for Challenge ${missingC + 1}`, 'error'); return; }
    } else {
        if (!content || content.length < 50) {
            showToast('Please provide more detail (at least 50 characters)', 'error');
            return;
        }
    }

    const customData = id === 0 ? collectDeliverable0CustomData() : id === 10 ? collectD10Data() : id === 425 ? collectD425Data() : isQuestionDeliverable(id) ? collectCadDeliverableData() : {};
    let finalContent = id === 0 ? formatDeliverable0Content(customData) : id === 10 ? formatD10Content(customData) : id === 425 ? formatD425Content(customData) : isQuestionDeliverable(id) ? formatCadDeliverableContent(id, customData) : content;

    // Append photo links to content for Sheets storage
    if (photos.length > 0) {
        finalContent += '\n\n--- PHOTOS ---\n' + photos.map(p => p.webViewLink).join('\n');
    }

    state.deliverables[id] = {
        content: finalContent,
        links: document.getElementById('deliverableLinks')?.value || '',
        completionTime: completionTimeEl ? parseInt(completionTimeEl.value) || null : null,
        ...customData,
        photos,
        status: 'completed',
        submittedAt: new Date().toISOString()
    };

    saveToCloud(); // immediate save on submission
    if (isQuestionDeliverable(id)) clearDeliverableDraft(id);
    updateUI();
    if (id === 425) {
        renderD425FeedbackPanel(customData);
        showCelebration(`${deliverable.title} Submitted!`);
        return;
    }
    if (QUESTION_FEEDBACK[id]) {
        renderQuestionFeedbackPanel(deliverable, customData);
        showCelebration(`${deliverable.title} Submitted!`);
        return;
    }
    document.getElementById('deliverableModal').classList.remove('active');
    showCelebration(`${deliverable.title} Submitted!`);
}

// ============================================
// D2.5 — WEDGE PHYSICS ACTIVITY (DBL)
// ============================================
function collectD425Data() {
    const g = id => (document.getElementById(id)?.value || '').trim();
    const n = id => parseFloat(document.getElementById(id)?.value) || 0;
    return {
        wedgeL:        n('d425L'),
        wedgeH:        n('d425H'),
        wedgeTheta:    n('d425Theta'),
        wedgeMA:       n('d425MA'),
        nFloor:        n('d425Nfloor'),
        lockTile:      g('d425LockTile'),
        lockHardwood:  g('d425LockHardwood'),
        lockCarpet:    g('d425LockCarpet'),
        reflect1:      g('d425Reflect1'),
        q2MaxAngle:    n('d425Q2MaxAngle'),
        q2SelfLocking: g('d425Q2SelfLocking'),
    };
}

function formatD425Content(d) {
    const tanTheta = d.wedgeTheta ? Math.tan(d.wedgeTheta * Math.PI / 180).toFixed(3) : '?';
    return [
        'WEDGE GEOMETRY',
        `L: ${d.wedgeL} mm  |  h: ${d.wedgeH} mm  |  θ: ${d.wedgeTheta}°  |  tan(θ): ${tanTheta}`,
        `Calculated MA: ${d.wedgeMA}`,
        '',
        'FORCE CONVERSION',
        `N_floor = 15 N × ${d.wedgeMA} = ${d.nFloor} N`,
        '',
        'SELF-LOCKING CHECK',
        `Tile (μ=0.27): ${d.lockTile}  |  Hardwood (μ=0.33): ${d.lockHardwood}  |  Carpet (μ=0.50): ${d.lockCarpet}`,
        '',
        'REFLECTION',
        `Q1 — Design change: ${d.reflect1}`,
        `Q2 — Max angle: arctan(0.27) ≈ ${d.q2MaxAngle}°  |  My design self-locking on tile: ${d.q2SelfLocking}`,
    ].join('\n');
}

function renderD425FeedbackPanel(data) {
    const theta = data.wedgeTheta;
    const tanTheta = Math.tan(theta * Math.PI / 180);
    const ma = data.wedgeMA || '?';

    let mainMsg = '';
    if (theta < 15.1) {
        mainMsg = `Your ${theta}° wedge is well under the 15° self-locking limit for PLA on tile — it holds on every surface in the table. Notice what the math is actually saying: both the friction available and the friction required scale with door force, so F_door cancels out of the inequality. The only thing that decides if your wedge holds is the ratio μ/tan(θ). With your design, that ratio is comfortably above 1 everywhere.`;
    } else if (theta < 18.3) {
        mainMsg = `At ${theta}°, you're just over the tile threshold (15.1°). On smooth tile a hard push could slide your wedge back; hardwood and carpet are fine. You're only a few degrees away from being self-locking everywhere — reducing the height <em>h</em> a couple of millimetres while keeping the same length would do it, since MA = L/h.`;
    } else if (theta < 26.6) {
        mainMsg = `At ${theta}°, only carpet reliably holds your design. On tile and hardwood, a strong enough door force would push it back. This is the tradeoff of a steeper wedge: easier to slide under a narrow door gap, but less friction margin. If your classroom floor is tile, that's worth thinking about.`;
    } else {
        mainMsg = `At ${theta}°, none of the three surfaces are self-locking for your design — the door can push it back on any of them with enough force. Steep wedges need very high-friction surfaces (rubber, grip tape) to compensate. This is why nearly every commercial doorstop combines a shallow angle with a rubber foot.`;
    }

    const nFloorActual = (15 * ma).toFixed(0);
    const maMsg = `Your MA of ${ma} means the wedge converts the door's 15 N into roughly ${nFloorActual} N of floor pressure — that's what friction has to work with.`;

    const deepMsg = `One thing worth sitting with: the self-locking condition (μ &gt; tan θ) has no F<sub>door</sub> in it. If that condition is satisfied, the wedge holds no matter how hard the door pushes — the shape guarantees it. The same principle shows up in self-locking screw threads, lathe chucks, and wedge-type clamps. Mechanism geometry doing the work instead of friction strength.`;

    const panel = document.getElementById('deliverableFormContent');
    if (!panel) return;
    panel.innerHTML = `
      <div style="text-align:center;padding:28px 0 16px;">
        <i class="fas fa-check-circle" style="font-size:52px;color:var(--success);display:block;margin-bottom:12px;"></i>
        <h2 style="margin:0 0 4px;">Activity Submitted!</h2>
        <p style="color:var(--gray-500);font-size:14px;margin:0;">D2.5 — Wedge Physics Activity</p>
      </div>
      <div class="card" style="margin-bottom:20px;border-left:4px solid var(--primary);">
        <h4 style="color:var(--primary);margin-bottom:12px;"><i class="fas fa-lightbulb"></i> Food for Thought</h4>
        <p style="font-size:14px;line-height:1.65;margin-bottom:12px;">${mainMsg}</p>
        <p style="font-size:14px;line-height:1.65;margin-bottom:12px;">${maMsg}</p>
        <p style="font-size:13.5px;line-height:1.65;color:var(--gray-600);margin:0;">${deepMsg}</p>
      </div>
      <div style="text-align:center;">
        <button class="btn btn-primary" onclick="document.getElementById('deliverableModal').classList.remove('active')">
          <i class="fas fa-times"></i> Close
        </button>
      </div>`;
}

// ============================================
// QUESTION FEEDBACK — shown after submitting a Q/challenge deliverable
// ============================================
// Per answer field: expect = accepted numbers (an answer "matches" if any number in it
// is within tolerance), solution = worked answer shown either way. Completion earns the
// credit, so the tone is encouraging whether or not the numbers match.
const QUESTION_FEEDBACK = {
    472: {
        q1:  { expect: [19.1, 0.0191], solution: 'I = V ÷ R = 9 V ÷ 470 Ω = 0.0191 A → × 1000 = <strong>19.1 mA</strong>' },
        q2:  { expect: [220], solution: 'Convert first: 22.7 mA = 0.0227 A. Then R = V ÷ I = 5 V ÷ 0.0227 A = <strong>220 Ω</strong>' },
        q3a: { expect: [290], solution: 'R = (V<sub>supply</sub> − V<sub>f</sub>) ÷ I = (9 − 3.2) ÷ 0.020 = 5.8 ÷ 0.020 = <strong>290 Ω</strong>' },
        q3b: { expect: [330], solution: '<strong>330 Ω</strong> — the smallest kit resistor that is at least 290 Ω' },
        q3c: { expect: [17.6, 0.0176], solution: 'I = 5.8 V ÷ 330 Ω = 0.0176 A = <strong>17.6 mA</strong> — safely under the 20 mA target' },
        q3d: { expect: [21.5, 0.0215], solution: '270 Ω would give 5.8 ÷ 270 = <strong>21.5 mA</strong> — over the 20 mA target, so the LED runs hotter and wears out sooner' },
        q4a: { expect: [4.4], solution: 'In series the LED voltages add: 2.2 V + 2.2 V = <strong>4.4 V</strong>' },
        q4b: { expect: [230], solution: 'R = (9 − 4.4) ÷ 0.020 = 4.6 ÷ 0.020 = <strong>230 Ω</strong>' },
        q4c: { expect: [270], solution: '<strong>270 Ω</strong> — 220 Ω is smaller than 230 Ω and would push the current to 20.9 mA' },
        q4d: { expect: [17, 0.017], solution: 'I = 4.6 V ÷ 270 Ω = 0.0170 A = <strong>17.0 mA</strong>' },
        q5a: { expect: [200], solution: 'Red: R = (5 − 2.0) ÷ 0.015 = 3.0 ÷ 0.015 = <strong>200 Ω</strong>' },
        q5b: { expect: [220], solution: '<strong>220 Ω</strong> — the smallest kit resistor that is at least 200 Ω' },
        q5c: { expect: [120], solution: 'Blue: R = (5 − 3.2) ÷ 0.015 = 1.8 ÷ 0.015 = <strong>120 Ω</strong>' },
        q5d: { expect: [120], solution: '<strong>120 Ω</strong> — an exact match in the kit' },
        q5e: { expect: [13.6, 0.0136], solution: 'Red: I = 3.0 V ÷ 220 Ω = <strong>13.6 mA</strong>' },
        q5f: { expect: [15, 0.015], solution: 'Blue: I = 1.8 V ÷ 120 Ω = <strong>15.0 mA</strong>' },
        q5g: { expect: [28.6, 0.0286], solution: 'Parallel branch currents add: 13.6 + 15.0 = <strong>28.6 mA</strong>' },
        // Challenge readings measured in Tinkercad (Nov 2026): red Vf ≈ 2.02 V, green ≈ 2.47 V, blue ≈ 3.75 V
        c1:  { expect: [15.1, 0.0151], tolerance: 0.1,
               solution: 'Your math predicted 17.0 mA; Tinkercad reads about <strong>15.1 mA</strong>. That gap isn\'t a mistake in your math — Tinkercad\'s green LEDs each drop about 2.47 V, a bit more than the 2.2 V "typical" value. Check it: (9 − 2 × 2.47) ÷ 270 Ω = 15.1 mA. If you saw 0 mA, make sure the meter is in series and both LEDs face the same way.' },
        c2:  { expect: [10.4, 0.0104, 3.75], tolerance: 0.1,
               solution: 'Predicted: red 13.6 mA, blue 15.0 mA, total 28.6 mA. Tinkercad reads about red <strong>13.5 mA</strong> (right on!), blue <strong>10.4 mA</strong>, total <strong>23.9 mA</strong>. The blue gap is the LED, not your math: V<sub>R</sub> = 0.0104 A × 120 Ω = 1.25 V, so V<sub>f</sub> = 5 − 1.25 = <strong>3.75 V</strong> — more than the 3.2 V "typical" value. That\'s why engineers check the datasheet for the exact part. And delete one branch: the other LED stays lit, because each branch has its own path and its own resistor.' },
    },
};

const PRAISE = ['Nailed it!', 'Spot on!', 'Exactly right!', 'Great work!', 'You got it!'];

function answerMatches(text, expect, tolerance = 0.025) {
    const nums = (String(text).match(/\d*\.?\d+/g) || []).map(Number);
    return nums.some(n => expect.some(e => Math.abs(n - e) <= Math.abs(e) * tolerance));
}

function renderQuestionFeedbackPanel(deliverable, data) {
    const key = QUESTION_FEEDBACK[deliverable.id];
    const panel = document.getElementById('deliverableFormContent');
    if (!key || !panel) return;
    let n = 0;

    const row = (field, label) => {
        const fb = key[field];
        if (!fb) return '';
        const answer = (data[field] || '').trim();
        const ok = answer && answerMatches(answer, fb.expect, fb.tolerance);
        const head = ok
            ? `<span style="color:var(--success);font-weight:600;"><i class="fas fa-check-circle"></i> ${PRAISE[n++ % PRAISE.length]}</span>`
            : `<span style="color:#b26a00;font-weight:600;"><i class="fas fa-lightbulb"></i> Good effort — here's how it works out:</span>`;
        return `
        <div style="margin:0 0 10px ${label ? '14px' : '0'};">
            ${label ? `<div style="font-size:13px;font-weight:500;">${label}</div>` : ''}
            ${answer ? `<div style="font-size:12px;color:var(--gray-500);margin:2px 0;">You wrote: ${escapeHtml(answer)}</div>` : ''}
            <div style="font-size:13.5px;line-height:1.55;">${head} ${fb.solution}</div>
        </div>`;
    };

    const questions = deliverable.questions.map((q, i) => `
        <div class="card" style="margin-bottom:12px;">
            <h4 style="margin-bottom:8px;">Q${i+1}</h4>
            ${q.parts
                ? q.parts.map((p, j) => row('q' + (i+1) + String.fromCharCode(97 + j), p.label)).join('')
                : row('q' + (i+1))}
        </div>`).join('');

    const challenges = (deliverable.challenges || []).map((c, i) => `
        <div class="card" style="margin-bottom:12px;">
            <h4 style="margin-bottom:8px;">${c.title}</h4>
            ${row('c' + (i+1))}
        </div>`).join('');

    panel.innerHTML = `
      <div style="text-align:center;padding:24px 0 12px;">
        <i class="fas fa-check-circle" style="font-size:52px;color:var(--success);display:block;margin-bottom:12px;"></i>
        <h2 style="margin:0 0 4px;">Activity Submitted!</h2>
        <p style="color:var(--gray-500);font-size:14px;margin:0;">${deliverable.title}</p>
      </div>
      <div class="card" style="margin-bottom:16px;border-left:4px solid var(--primary);">
        <p style="font-size:14px;line-height:1.6;margin:0;">You earn credit for working through every question — nice job sticking with it! Below is the worked math for each answer. Where your numbers differ, compare your steps to the solution: most mix-ups come from forgetting to convert mA to A, or from forgetting to subtract V<sub>f</sub> before dividing.</p>
      </div>
      ${questions}
      ${challenges}
      <div style="text-align:center;margin-top:8px;">
        <button class="btn btn-primary" onclick="document.getElementById('deliverableModal').classList.remove('active')">
          <i class="fas fa-times"></i> Close
        </button>
      </div>`;
    panel.scrollTop = 0;
}

// ============================================
// D0 FEEDBACK (CHECK MY WORK)
// ============================================
async function checkD0Work() {
    const panel = document.getElementById('d0FeedbackResult');
    if (!panel) return;

    const d0 = collectDeliverable0CustomData();
    if (!d0.careerTitle) {
        panel.innerHTML = `<p style="color:var(--danger,#c62828);font-size:14px;">Enter the career or trade you chose before checking your work.</p>`;
        return;
    }

    panel.innerHTML = `
        <div style="text-align:center;padding:24px;color:var(--gray-500,#888);">
            <i class="fas fa-spinner fa-spin" style="font-size:20px;margin-bottom:10px;display:block;"></i>
            Checking your work…
        </div>`;
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    const content = formatDeliverable0Content(d0);
    try {
        const res = await fetch(CONFIG.SHEETS_API_URL, {
            method: 'POST',
            body: JSON.stringify({ action: 'getStudentAIFeedback', deliverableId: 0, content })
        });
        const data = await res.json();
        console.log('[checkD0Work] backend response:', data);
        if (data.success && data.grades) {
            panel.innerHTML = renderD0FeedbackPanel(data.grades);
        } else {
            panel.innerHTML = `<p style="color:var(--danger,#c62828);font-size:14px;">Feedback unavailable: ${data.error || 'no details returned'}. Check the browser console for more info.</p>`;
        }
    } catch(e) {
        console.error('[checkD0Work] fetch/parse error:', e);
        panel.innerHTML = `<p style="color:var(--danger,#c62828);font-size:14px;">Feedback unavailable: ${e.message}. Check the browser console for more info.</p>`;
    }
}

function renderD0FeedbackPanel(grades) {
    const criteria = [
        { key: 'cr_career',    label: 'Career Interest & Class Connection' },
        { key: 'cr_education', label: 'Education / Training Path' },
        { key: 'cr_financial', label: 'Financial Literacy' },
        { key: 'cr_goal',      label: 'Financial Goal Specificity' },
        { key: 'cr_skills',    label: 'Career Ready Skills' },
    ];
    const total = criteria.reduce((sum, c) => sum + (grades[c.key]?.score || 0), 0);
    const maxTotal = criteria.reduce((sum, c) => sum + (grades[c.key]?.max || 4), 0);

    const rows = criteria.map(c => {
        const g = grades[c.key] || { score: 0, max: 4, feedback: '' };
        const pct = g.max > 0 ? g.score / g.max : 0;
        const color = pct >= 0.75 ? 'var(--success, #2e7d32)' : pct >= 0.5 ? 'var(--warning, #f57c00)' : 'var(--danger, #c62828)';
        return `
            <div style="border:1px solid var(--gray-200,#e0e0e0);border-radius:8px;padding:12px 14px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <span style="font-weight:600;font-size:14px;">${c.label}</span>
                    <span style="font-weight:700;font-size:15px;color:${color};">${g.score}/${g.max}</span>
                </div>
                <p style="font-size:13px;color:var(--gray-700,#444);margin:0;line-height:1.5;">${g.feedback}</p>
            </div>`;
    }).join('');

    return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:var(--gray-100,#f5f5f5);border-radius:8px;margin-bottom:4px;">
            <span style="font-weight:700;">Total</span>
            <span style="font-weight:700;font-size:18px;">${total} / ${maxTotal}</span>
        </div>
        ${rows}
        <p style="font-size:12px;color:var(--gray-500,#999);margin-top:8px;">This feedback is a guide — your teacher assigns the final grade.</p>
    `;
}

// ============================================
// GOOGLE DOC DELIVERABLES
// ============================================

const COMPONENT_RUBRIC_CRITERIA = [
    { key: 'key_dimensions', label: 'Key Dimensions', max: 5 },
    { key: 'version_log',    label: 'Version Log',    max: 5 },
    { key: 'cad_evidence',   label: 'CAD Evidence',   max: 5 },
    { key: 'reflection',     label: 'Reflection',     max: 5 },
];

const DOC_RUBRIC_CRITERIA = {
    11: [
        { key: 'problem_id',             label: 'Client & End User',     max: 4 },
        { key: 'problem_statement',      label: 'Problem Statement',     max: 4 },
        { key: 'criteria_completeness',  label: 'Criteria (quantity)',   max: 4 },
        { key: 'criteria_quality',       label: 'Criteria (quality)',    max: 4 },
        { key: 'constraints',            label: 'Constraints',           max: 4 },
        { key: 'design_statement',       label: 'Design Statement',      max: 4 },
        { key: 'decision_matrix',        label: 'Decision Matrix',       max: 4 },
    ],
    // D21–D27: Completed Component (all share the same 5-criterion rubric)
    21: COMPONENT_RUBRIC_CRITERIA,
    22: COMPONENT_RUBRIC_CRITERIA,
    // DBL deliverables
    421: COMPONENT_RUBRIC_CRITERIA,   // Spinner Body — Completed Component
    422: [                             // Doorstop — Design Brief (same keys as id 11)
        { key: 'problem_id',             label: 'Client & End User',     max: 4 },
        { key: 'problem_statement',      label: 'Problem Statement',     max: 4 },
        { key: 'criteria_completeness',  label: 'Criteria (quantity)',   max: 4 },
        { key: 'criteria_quality',       label: 'Criteria (quality)',    max: 4 },
        { key: 'constraints',            label: 'Constraints',           max: 4 },
        { key: 'design_statement',       label: 'Design Statement',      max: 4 },
        { key: 'decision_matrix',        label: 'Decision Matrix',       max: 4 },
    ],
    423: COMPONENT_RUBRIC_CRITERIA,   // Doorstop CAD Model — Completed Component
    424: [                             // Doorstop Final Documentation — completeness check (pass/fail per item)
        { key: 'settings_complete', label: 'Print Settings — all 7 fields',  max: 1 },
        { key: 'photo_attached',    label: 'Photo of Finished Doorstop',      max: 1 },
        { key: 'does_it_work',      label: '"Does It Work?" Answered',        max: 1 },
        { key: 'post_processing',   label: 'Post-Processing Notes',           max: 1 },
    ],
    426: [                             // CAD Quiz Practical (DBL) — screenshot check, 5 pts each
        { key: 'iso_view',           label: 'Isometric View',            max: 5 },
        { key: 'sketch_constrained', label: 'Fully Constrained Sketch',  max: 5 },
    ],
    427: [                             // D2.6 Fusion 360 Tutorials (DBL) — screenshot check, 10 pts each
        { key: 'soda_bottle', label: 'Soda Bottle Model', max: 10 },
        { key: 'phone_case',  label: 'Phone Case Model',  max: 10 },
    ],
    428: [                             // D2.7 Ice Cube Tray + Coat Hanger (DBL) — screenshot check, 10 pts each
        { key: 'ice_cube_tray', label: 'Ice Cube Tray (isometric)', max: 10 },
        { key: 'coat_hanger',   label: 'Coat Hanger (isometric)',   max: 10 },
    ],
    480: [                             // P2.0 LED Dimensions + Test Fit Log (DBL) — completeness check
        { key: 'shroud_od',  label: 'LED Shroud OD',      max: 5 },
        { key: 'fitter_id',  label: 'Test Fitter ID / Offset (each iteration)', max: 5 },
    ],
    482: [                             // P2.1 Scope Document (DBL) — 4 + 3 + 3 = 10 pts
        { key: 'scope',         label: 'Scope',         max: 4 },
        { key: 'design_intent', label: 'Design Intent', max: 3 },
        { key: 'recipient',     label: 'Recipient',     max: 3 },
    ],
    28: [                              // CAD Quiz Practical (AER) — screenshot check, 5 pts each
        { key: 'iso_view',           label: 'Isometric View',            max: 5 },
        { key: 'sketch_constrained', label: 'Fully Constrained Sketch',  max: 5 },
    ],
    23: COMPONENT_RUBRIC_CRITERIA,
    24: COMPONENT_RUBRIC_CRITERIA,
    25: COMPONENT_RUBRIC_CRITERIA,
    26: COMPONENT_RUBRIC_CRITERIA,
    27: COMPONENT_RUBRIC_CRITERIA,
};

function renderDocDeliverableUI(id, deliverable, existing) {
    const docId       = existing?.docId  || '';
    const docUrl      = existing?.docUrl || '';
    const hasDoc      = !!docId;
    const isSubmitted = existing?.status === 'completed';
    const aiGated     = !!deliverable.aiGated;
    const aiVerified  = !!existing?.aiVerified;
    const fbLabel     = deliverable.feedbackButtonLabel || 'Get Immediate Feedback';
    const fbIcon      = aiGated ? 'fa-check-double' : 'fa-comments';
    // Partial-credit practicals: Submit also unlocks after `partialCreditAfter` checks
    const partialAfter = deliverable.partialCreditAfter || 0;
    const checksUsed   = existing?.aiChecks || 0;
    const checksLeft   = Math.max(0, (deliverable.checkLimit || 0) - checksUsed);
    const submitUnlocked = !aiGated || aiVerified || (partialAfter && checksUsed >= partialAfter);
    const outOfChecks  = partialAfter && deliverable.checkLimit && checksLeft === 0;

    const createBtn = hasDoc
        ? ''
        : `<button type="button" class="btn btn-primary" onclick="createDeliverableDoc(${id})" id="createDocBtn">
               <i class="fas fa-file-alt"></i> Create My ${deliverable.title}
           </button>`;

    const folderBtn = hasDoc && deliverable.folderUrl
        ? `<a href="${deliverable.folderUrl}" target="_blank" rel="noopener"
              style="display:inline-flex;align-items:center;gap:8px;padding:10px 16px;background:var(--gray-100);border:1px solid var(--gray-300);border-radius:8px;color:var(--gray-700);text-decoration:none;font-weight:600;font-size:14px;">
               <i class="fas fa-folder-open"></i> Upload Files to Class Folder
           </a>`
        : '';

    const docLink = hasDoc
        ? `<div style="margin-bottom:16px;display:flex;flex-wrap:wrap;gap:10px;">
               <a href="${docUrl}" target="_blank" rel="noopener"
                  style="display:inline-flex;align-items:center;gap:8px;padding:10px 16px;background:var(--gray-100);border:1px solid var(--gray-300);border-radius:8px;color:var(--primary);text-decoration:none;font-weight:600;font-size:14px;">
                   <i class="fas fa-external-link-alt"></i> Open My ${deliverable.title} in Google Docs
               </a>
               ${folderBtn}
           </div>`
        : '';

    const feedbackSection = hasDoc && !isSubmitted
        ? `<div style="margin-bottom:16px;">
               <button type="button" class="btn btn-secondary" onclick="requestDocFeedback(${id})" id="docFeedbackBtn" ${outOfChecks ? 'disabled' : ''}>
                   <i class="fas ${fbIcon}"></i> ${fbLabel}
               </button>
               ${partialAfter ? `<span id="docChecksLeft" style="margin-left:12px;font-size:13px;color:var(--gray-500);">${checksLeft} of ${deliverable.checkLimit} checks left</span>` : ''}
               <div id="docFeedbackResult" style="margin-top:16px;"></div>
           </div>`
        : hasDoc && isSubmitted
        ? `<div id="docFeedbackResult" style="margin-top:0;"></div>`
        : '';

    // For aiGated deliverables, submit is hidden until AI verification passes
    const submitBtn = isSubmitted
        ? `<div style="display:flex;align-items:center;gap:8px;color:var(--success,#2e7d32);font-weight:600;margin-top:8px;">
               <i class="fas fa-check-circle"></i> Submitted
           </div>`
        : hasDoc
        ? `<div class="form-actions" id="docSubmitSection" style="${submitUnlocked ? '' : 'display:none;'}">
               <button type="button" class="btn btn-primary" onclick="submitDeliverable(${id})" id="docSubmitBtn">
                   <i class="fas fa-paper-plane"></i> ${submitButtonLabel(deliverable, existing?.aiScore)}
               </button>
           </div>`
        : '';

    const unlockStep = partialAfter
        ? `Once everything passes, <strong>Submit</strong> unlocks. After check #${partialAfter} you can also submit for partial credit. You get ${deliverable.checkLimit} checks.`
        : `Once everything passes, <strong>Submit</strong> unlocks.`;

    const verifySteps = deliverable.verifySteps || [
        'Fill in all four sections. For the photo, use <strong>Insert → Image</strong> in Google Docs.',
        'Upload your <strong>.f3d</strong> and <strong>.3mf</strong> files to the class Drive folder (name them <em>LastName_FirstName_doorstop</em>).',
    ];
    const instructions = aiGated
        ? `<div style="background:var(--gray-50,#fafafa);border:1px solid var(--gray-200);border-radius:8px;padding:14px 16px;margin-bottom:20px;font-size:13px;color:var(--gray-600);">
               <strong>How it works:</strong>
               <ol style="margin:8px 0 0 16px;padding:0;line-height:1.8;">
                   <li>Click <strong>Create My ${deliverable.title}</strong> — your personal copy opens in Google Docs.</li>
                   ${verifySteps.map(s => `<li>${s}</li>`).join('')}
                   <li>Click <strong>${fbLabel}</strong> — ${deliverable.verifyCheckText || 'AI checks each section.'} Fix anything that doesn't pass.</li>
                   <li>${unlockStep}</li>
               </ol>
           </div>`
        : `<div style="background:var(--gray-50,#fafafa);border:1px solid var(--gray-200);border-radius:8px;padding:14px 16px;margin-bottom:20px;font-size:13px;color:var(--gray-600);">
               <strong>How it works:</strong>
               <ol style="margin:8px 0 0 16px;padding:0;line-height:1.8;">
                   <li>Click <strong>Create My ${deliverable.title}</strong> — your personal copy opens in Google Docs.</li>
                   <li>Read the yellow instruction boxes, then <strong>delete them</strong> as you complete each section.</li>
                   <li>Fill in all sections. Photos go directly into the doc.</li>
                   <li>Click <strong>Get immediate feedback</strong> to check your work before submitting.</li>
                   <li>When you're satisfied, click <strong>Submit</strong>.</li>
               </ol>
           </div>`;

    return `
        ${instructions}
        <div id="docDeliverableArea">
            ${createBtn}
            ${docLink}
            ${feedbackSection}
            ${submitBtn}
        </div>`;
}

async function createDeliverableDoc(id) {
    const btn = document.getElementById('createDocBtn');
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating…'; }

    try {
        const res = await fetch(CONFIG.SHEETS_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' }, // Required for Google Apps Script CORS
            body: JSON.stringify({
                action: 'createDeliverableDoc',
                email: state.student?.email || '',
                deliverableId: id,
                deliverableTitle: DELIVERABLES.find(d => d.id === id)?.title || '',
                studentName: state.student?.name || '',
                projectName: state.config?.projectName || ''
            })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || 'Unknown error');

        state.deliverables[id] = {
            ...state.deliverables[id],
            docId:  data.docId,
            docUrl: data.editUrl,
            status: 'in-progress',
            updatedAt: new Date().toISOString()
        };
        await saveToCloud();

        // Re-open the form so the doc link and feedback button appear
        window.open(data.editUrl, '_blank');
        openDeliverableForm(id);
    } catch (err) {
        showToast('Could not create document: ' + err.message, 'error');
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-file-alt"></i> Create My Document'; }
    }
}

async function requestDocFeedback(id) {
    const deliverable = DELIVERABLES.find(d => d.id === id);
    const btn    = document.getElementById('docFeedbackBtn');
    const panel  = document.getElementById('docFeedbackResult');
    const docId  = state.deliverables[id]?.docId;
    const aiGated   = !!deliverable?.aiGated;
    const fbLabel   = deliverable?.feedbackButtonLabel || 'Get Immediate Feedback';
    const fbIcon    = aiGated ? 'fa-check-double' : 'fa-comments';

    if (!docId) { showToast('No document linked yet.', 'error'); return; }
    if (btn)   { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Checking…'; }
    if (panel) { panel.innerHTML = ''; }

    try {
        const res = await fetch(CONFIG.SHEETS_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({
                action: 'getDocAIFeedback',
                email: state.student?.email || '',
                deliverableId: id,
                docId
            })
        });
        const data = await res.json();
        const partialAfter = deliverable?.partialCreditAfter || 0;
        if (partialAfter && data.checksUsed !== undefined) {
            state.deliverables[id] = { ...state.deliverables[id], aiChecks: data.checksUsed };
        }
        if (!data.success) {
            if (partialAfter && data.rateLimited) { await saveToCloud(); updateDocSubmitUI(id); }
            throw new Error(data.error || 'Unknown error');
        }

        const criteria = DOC_RUBRIC_CRITERIA[id] || [];
        if (panel) panel.innerHTML = renderDocFeedbackPanel(data.grades, criteria, aiGated, partialAfter ? {
            checksUsed: data.checksUsed, checkLimit: data.checkLimit, partialAfter
        } : null);

        // For AI-gated deliverables, unlock Submit when all criteria pass
        // (partial-credit practicals also unlock after `partialCreditAfter` checks)
        if (aiGated && criteria.length > 0) {
            const allPassed = criteria.every(c => (data.grades[c.key]?.score || 0) >= c.max);
            const update = {};
            if (allPassed) update.aiVerified = true;
            if (partialAfter) update.aiScore = criteria.reduce((sum, c) => sum + (Number(data.grades[c.key]?.score) || 0), 0);
            if (Object.keys(update).length) {
                state.deliverables[id] = { ...state.deliverables[id], ...update };
                await saveToCloud();
            }
            updateDocSubmitUI(id);
        }
    } catch (err) {
        if (panel) panel.innerHTML = `<p style="color:var(--danger,#c62828);font-size:14px;">${err.message}</p>`;
    } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = `<i class="fas ${fbIcon}"></i> ${fbLabel}`; }
        updateDocSubmitUI(id);
    }
}

function submitButtonLabel(deliverable, aiScore) {
    if (!deliverable?.partialCreditAfter || aiScore === undefined || aiScore === null) return 'Submit';
    return `Submit — ${aiScore} point${aiScore === 1 ? '' : 's'}`;
}

// Sync the Submit button, its score label, and the checks-left counter with saved state.
function updateDocSubmitUI(id) {
    const deliverable = DELIVERABLES.find(d => d.id === id);
    const st = state.deliverables[id] || {};
    const partialAfter = deliverable?.partialCreditAfter || 0;
    const unlocked = !deliverable?.aiGated || st.aiVerified || (partialAfter && (st.aiChecks || 0) >= partialAfter);

    const section = document.getElementById('docSubmitSection');
    if (section) section.style.display = unlocked ? '' : 'none';
    const submitBtn = document.getElementById('docSubmitBtn');
    if (submitBtn) submitBtn.innerHTML = `<i class="fas fa-paper-plane"></i> ${submitButtonLabel(deliverable, st.aiScore)}`;

    if (partialAfter && deliverable.checkLimit) {
        const left = Math.max(0, deliverable.checkLimit - (st.aiChecks || 0));
        const counter = document.getElementById('docChecksLeft');
        if (counter) counter.textContent = `${left} of ${deliverable.checkLimit} checks left`;
        const verifyBtn = document.getElementById('docFeedbackBtn');
        if (verifyBtn && left === 0) verifyBtn.disabled = true;
    }
}

function renderDocFeedbackPanel(grades, criteria, isBinaryMode, partial) {
    // Binary mode: pass/fail per criterion — show ✓/✗ instead of scores.
    // `partial` ({checksUsed, checkLimit, partialAfter}) adds part-credit rows and points.
    if (isBinaryMode) {
        const passed = criteria.filter(c => (grades[c.key]?.score || 0) >= c.max).length;
        const allPass = passed === criteria.length;

        const rows = criteria.map(c => {
            const g    = grades[c.key] || { score: 0, feedback: '' };
            const pass = g.score >= c.max;
            const icon = pass ? '✅' : (partial && g.score > 0 ? '🟡' : '❌');
            const pts  = partial ? ` <span style="font-weight:700;color:var(--gray-600);">${g.score || 0}/${c.max}</span>` : '';
            return `
                <div style="display:flex;gap:12px;align-items:flex-start;border:1px solid ${pass ? 'var(--success,#2e7d32)' : 'var(--gray-200,#e0e0e0)'};border-radius:8px;padding:11px 14px;background:${pass ? 'var(--success-bg,#f1f8f1)' : 'var(--surface,#fff)'};">
                    <span style="font-size:18px;line-height:1;flex-shrink:0;">${icon}</span>
                    <div>
                        <div style="font-weight:600;font-size:14px;margin-bottom:${g.feedback ? '4px' : '0'};">${c.label}${pts}</div>
                        ${g.feedback ? `<p style="font-size:13px;color:var(--gray-700,#444);margin:0;line-height:1.5;">${g.feedback}</p>` : ''}
                    </div>
                </div>`;
        }).join('');

        let partialNote = '';
        if (partial && !allPass) {
            const total = criteria.reduce((sum, c) => sum + (Number(grades[c.key]?.score) || 0), 0);
            const max   = criteria.reduce((sum, c) => sum + c.max, 0);
            const left  = Math.max(0, partial.checkLimit - partial.checksUsed);
            partialNote = partial.checksUsed >= partial.partialAfter
                ? `You can submit now for <strong>${total} of ${max} points</strong>${left ? `, or fix the items above and verify again (${left} check${left === 1 ? '' : 's'} left)` : ''}.`
                : `Fix the items above, then click <strong>Verify Work</strong> again. ${partial.partialAfter - partial.checksUsed === 1 ? 'After your next check' : 'After ' + (partial.partialAfter - partial.checksUsed) + ' more checks'} you can submit for partial credit if you need to.`;
        }
        const footer = allPass
            ? `<div style="display:flex;align-items:center;gap:8px;padding:10px 14px;background:var(--success-bg,#f1f8f1);border:1px solid var(--success,#2e7d32);border-radius:8px;font-weight:600;color:var(--success,#2e7d32);">
                   <i class="fas fa-unlock"></i> All items verified — Submit is now unlocked!
               </div>`
            : `<p style="font-size:13px;color:var(--gray-600,#666);margin-top:4px;">${partialNote || 'Fix the items above, then click <strong>Verify Work</strong> again.'}</p>`;

        return `<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">${rows}</div>${footer}`;
    }

    // Standard rubric mode
    const total    = criteria.reduce((sum, c) => sum + (grades[c.key]?.score || 0), 0);
    const maxTotal = criteria.reduce((sum, c) => sum + (c.max || 4), 0);

    const rows = criteria.map(c => {
        const g    = grades[c.key] || { score: 0, max: c.max || 4, feedback: '' };
        const pct  = g.max > 0 ? g.score / g.max : 0;
        const color = pct >= 0.75 ? 'var(--success,#2e7d32)' : pct >= 0.5 ? 'var(--warning,#f57c00)' : 'var(--danger,#c62828)';
        return `
            <div style="border:1px solid var(--gray-200,#e0e0e0);border-radius:8px;padding:12px 14px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <span style="font-weight:600;font-size:14px;">${c.label}</span>
                    <span style="font-weight:700;font-size:15px;color:${color};">${g.score}/${g.max}</span>
                </div>
                <p style="font-size:13px;color:var(--gray-700,#444);margin:0;line-height:1.5;">${g.feedback || ''}</p>
            </div>`;
    }).join('');

    return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 14px;background:var(--gray-100,#f5f5f5);border-radius:8px;margin-bottom:4px;">
            <span style="font-weight:700;">Total</span>
            <span style="font-weight:700;font-size:18px;">${total} / ${maxTotal}</span>
        </div>
        ${rows}
        <p style="font-size:12px;color:var(--gray-500,#999);margin-top:8px;">This feedback is a guide — your teacher assigns the final grade.</p>`;
}

async function submitGoogleDocDeliverable(id) {
    const docId  = state.deliverables[id]?.docId;
    const docUrl = state.deliverables[id]?.docUrl;
    const deliverable = DELIVERABLES.find(d => d.id === id);

    if (!docId) {
        showToast('Create your document first.', 'error');
        return;
    }

    // Show confirmation checklist before finalising — once submitted only
    // your teacher can undo it.
    const confirmed = await confirmDocSubmit(deliverable);
    if (!confirmed) return;

    state.deliverables[id] = {
        ...state.deliverables[id],
        docId,
        docUrl,
        content: docUrl, // store URL as content so Sheets has a reference
        status: 'completed',
        submittedAt: new Date().toISOString()
    };
    await saveToCloud();
    updateUI();
    document.getElementById('deliverableModal').classList.remove('active');
    showCelebration(`${deliverable.title} Submitted!`);
}

/**
 * Show a modal asking the student to confirm their document is truly ready.
 * Resolves true only when every checkbox is ticked and they click Confirm.
 */
function confirmDocSubmit(deliverable) {
    return new Promise(resolve => {
        // Remove any previous instance
        document.getElementById('docSubmitConfirmModal')?.remove();

        const defaultItems = [
            'My document has <strong>all required sections</strong> filled in — nothing is blank or still has placeholder text.',
            'I have re-read my work and it reflects my <strong>best effort</strong>.',
            'I understand my teacher will grade this document and the grade will count.',
        ];
        const aiGatedItems = [
            'I uploaded my <strong>LastName_FirstName_doorstop.f3d</strong> and <strong>.3mf</strong> files to the class Drive folder.',
        ];
        const items = deliverable.aiGated
            ? (deliverable.checklistItems || aiGatedItems)
            : (deliverable.checklistItems && deliverable.checklistItems.length)
            ? deliverable.checklistItems
            : defaultItems;

        const checkboxesHtml = items.map(text => `
            <label style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;font-size:14px;color:var(--gray-800);">
                <input type="checkbox" class="doc-confirm-check" style="margin-top:2px;width:16px;height:16px;accent-color:var(--primary,#0d47a1);flex-shrink:0;">
                ${text}
            </label>`).join('');

        const modal = document.createElement('div');
        modal.id = 'docSubmitConfirmModal';
        modal.style.cssText = `
            position:fixed;inset:0;background:rgba(0,0,0,0.55);
            display:flex;align-items:center;justify-content:center;
            z-index:10000;padding:16px;`;

        modal.innerHTML = `
            <div style="background:var(--surface,#fff);border-radius:12px;padding:28px 28px 24px;
                        max-width:480px;width:100%;box-shadow:0 8px 32px rgba(0,0,0,0.22);">
                <h3 style="margin:0 0 6px;font-size:18px;color:var(--gray-900);">
                    Ready to submit?
                </h3>
                <p style="margin:0 0 18px;font-size:13px;color:var(--gray-600);line-height:1.5;">
                    <strong style="color:var(--warning,#b45309);">Submissions are final</strong>
                    — only your teacher can undo this. Check off each item before continuing.
                </p>
                <div id="docSubmitChecklist" style="display:flex;flex-direction:column;gap:12px;margin-bottom:22px;">
                    ${checkboxesHtml}
                </div>
                <div style="display:flex;gap:10px;justify-content:flex-end;">
                    <button id="docSubmitCancel"
                            style="padding:9px 20px;background:var(--gray-100,#f3f4f6);border:1px solid var(--gray-300);
                                   border-radius:8px;cursor:pointer;font-size:14px;font-weight:600;color:var(--gray-700);">
                        Cancel
                    </button>
                    <button id="docSubmitConfirm" disabled
                            style="padding:9px 20px;background:var(--primary,#0d47a1);color:#fff;border:none;
                                   border-radius:8px;cursor:pointer;font-size:14px;font-weight:600;opacity:0.45;transition:opacity .2s;">
                        <i class="fas fa-paper-plane"></i> Submit
                    </button>
                </div>
            </div>`;

        document.body.appendChild(modal);

        const confirmBtn = modal.querySelector('#docSubmitConfirm');
        const checks = modal.querySelectorAll('.doc-confirm-check');

        function updateConfirmBtn() {
            const allChecked = [...checks].every(c => c.checked);
            confirmBtn.disabled = !allChecked;
            confirmBtn.style.opacity = allChecked ? '1' : '0.45';
        }
        checks.forEach(c => c.addEventListener('change', updateConfirmBtn));

        modal.querySelector('#docSubmitCancel').addEventListener('click', () => {
            modal.remove();
            resolve(false);
        });
        confirmBtn.addEventListener('click', () => {
            modal.remove();
            resolve(true);
        });
    });
}

// ============================================
// CODE LIBRARY
// ============================================
function initCodeLibrary() {
    document.getElementById('codeSnippetForm').addEventListener('submit', (e) => {
        e.preventDefault();
        saveCodeSnippet();
    });
}

function saveCodeSnippet() {
    const snippet = {
        id: Date.now(),
        title: document.getElementById('snippetTitle').value,
        category: document.getElementById('snippetCategory').value,
        code: document.getElementById('snippetCode').value,
        notes: document.getElementById('snippetNotes').value,
        createdAt: new Date().toISOString()
    };

    state.codeSnippets.push(snippet);
    markDirty();
    document.getElementById('codeSnippetForm').reset();
    loadCodeSnippets();
    showToast('Code snippet saved!', 'success');
}

function loadCodeSnippets() {
    const list = document.getElementById('snippetsList');

    if (state.codeSnippets.length === 0) {
        list.innerHTML = '<p class="placeholder-text">No code snippets saved yet.</p>';
        return;
    }

    list.innerHTML = state.codeSnippets.map(s => `
        <div class="card" style="margin-bottom: 12px;">
            <div style="display: flex; justify-content: space-between; align-items: start;">
                <div>
                    <h4 style="margin-bottom: 5px;">${s.title}</h4>
                    <span style="font-size: 12px; color: var(--gray-600);">${formatCategory(s.category)}</span>
                </div>
                <button class="btn btn-small btn-secondary" onclick="copySnippet(${s.id})">
                    <i class="fas fa-copy"></i> Copy
                </button>
            </div>
            <pre style="background: var(--gray-900); color: #fff; padding: 12px; border-radius: 6px; margin-top: 10px; overflow-x: auto; font-size: 12px;"><code>${escapeHtml(s.code)}</code></pre>
            ${s.notes ? `<p style="margin-top: 8px; font-size: 13px; color: var(--gray-600);"><strong>Notes:</strong> ${s.notes}</p>` : ''}
        </div>
    `).join('');
}

function copySnippet(id) {
    const snippet = state.codeSnippets.find(s => s.id === id);
    if (snippet) {
        navigator.clipboard.writeText(snippet.code);
        showToast('Copied to clipboard!', 'success');
    }
}

// ============================================
// RESOURCES
// ============================================
function showResource(key) {
    const resource = RESOURCES[key];
    if (!resource) return;

    const modal = document.getElementById('resourceModal');
    const content = document.getElementById('resourceContent');

    let html = resource.content
        .replace(/^## (.*$)/gm, '<h2>$1</h2>')
        .replace(/^### (.*$)/gm, '<h3>$1</h3>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/```cpp([\s\S]*?)```/g, '<pre style="background:#1e1e1e;color:#ddd;padding:15px;border-radius:8px;overflow-x:auto;"><code>$1</code></pre>')
        .replace(/```([\s\S]*?)```/g, '<pre style="background:#1e1e1e;color:#ddd;padding:15px;border-radius:8px;overflow-x:auto;"><code>$1</code></pre>')
        .replace(/`(.*?)`/g, '<code style="background:#f0f0f0;padding:2px 6px;border-radius:3px;">$1</code>')
        .replace(/^\| (.*) \|$/gm, (match) => {
            const cells = match.split('|').filter(c => c.trim());
            return '<tr>' + cells.map(c => `<td style="padding:8px;border:1px solid #ddd;">${c.trim()}</td>`).join('') + '</tr>';
        })
        .replace(/^- (.*$)/gm, '<li>$1</li>')
        .replace(/^(\d+)\. (.*$)/gm, '<li>$2</li>');

    content.innerHTML = `<h2>${resource.title}</h2>${html}`;
    modal.classList.add('active');
}

// ============================================
// UTILITIES
// ============================================
function hideAllModals() {
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
}

function getInitials(name) {
    if (!name) return '--';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
}

function formatPhase(phase) {
    const names = {
        edp: 'Engineering Design', foundations: 'Foundations',
        cad: 'CAD', mfg: 'Manufacturing', safety: 'Shop Safety',
        linefollow: 'Line Following', scanner: 'Ultrasonic Scanner',
        claw: 'Servo Claw', final: 'Final Demo', ai: 'AI & Machine Learning'
    };
    return names[phase] || phase;
}

function formatStatus(status) {
    const labels = { pending: 'Not Started', 'in-progress': 'In Progress', completed: 'Completed' };
    return labels[status] || status;
}

function formatDeliverableLabel(d) {
    // Accept either a deliverable object or a bare id number (backward compat)
    const id = (typeof d === 'object') ? d.id : d;
    if (id === 0) return '0';
    // Deliverable objects may carry an explicit shortLabel (e.g. 'P2.1', 'P3.4')
    if (typeof d === 'object' && d.shortLabel) return d.shortLabel;
    // DBL deliverables use ids in the 400–599 range: strip the leading 4 to get the display id
    // e.g. 421 → 21 → "2.1",  431 → 31 → "3.1",  471 → 71 → "7.1"
    const n = (id >= 400 && id < 600) ? id - 400 : id;
    return `${Math.floor(n / 10)}.${n % 10}`;
}

function formatCategory(cat) {
    const names = { linefollow: 'Line Following', ultrasonic: 'Ultrasonic Sensor', servo: 'Servo Control', claw: 'Claw Mechanism', motors: 'Motor Control', other: 'Other' };
    return names[cat] || cat;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showOutageBanner(email, name) {
    const existing = document.getElementById('outageBanner');
    if (existing) existing.remove();

    const banner = document.createElement('div');
    banner.id = 'outageBanner';
    banner.style.cssText = `
        position: fixed; top: 0; left: 0; right: 0; z-index: 9999;
        background: #92400e; color: #fef3c7;
        padding: 14px 20px; display: flex; align-items: center; gap: 12px;
        font-size: 14px; font-weight: 500; box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    `;
    banner.innerHTML = `
        <i class="fas fa-exclamation-triangle" style="font-size: 18px; flex-shrink:0;"></i>
        <span style="flex:1;">
            <strong>Unable to load your portfolio.</strong>
            The server may be temporarily unavailable — your work is safe.
            Refresh the page to try again, or wait a moment and click Retry.
        </span>
        <button onclick="retryCloudLoad('${email}','${name.replace(/'/g,"\\'")}');this.closest('#outageBanner').remove();"
            style="background:#d97706; color:#fff; border:none; border-radius:6px;
                   padding:8px 16px; cursor:pointer; font-weight:600; white-space:nowrap;">
            Retry
        </button>
    `;
    document.body.prepend(banner);
}

async function retryCloudLoad(email, name) {
    const cloudData = await loadStudentFromCloud(email);
    if (cloudData && cloudData.student) {
        state = cloudData;
        state.student.name = name;
        restoreEvidenceLocal();
        calculateCurrentWeek();
        hideAllModals();
        onAuthenticated();
    } else if (cloudData && cloudData.loadError) {
        showOutageBanner(email, name);
        showToast('Still unable to reach the server — try again in a moment.', 'error');
    } else {
        // New student (no record found)
        document.getElementById('profileEmail').textContent = email;
        document.getElementById('profileModal').classList.add('active');
        state.student = { email, name };
        initProfileForm();
    }
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function showCelebration(message) {
    // Create overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        animation: fadeIn 0.3s ease;
    `;

    overlay.innerHTML = `
        <div style="font-size: 120px; animation: egyptian 0.6s ease-in-out infinite;">🤖</div>
        <div style="color: white; font-size: 28px; font-weight: bold; margin-top: 20px; text-align: center; padding: 0 20px;">
            ${message}
        </div>
        <div style="color: #10b981; font-size: 18px; margin-top: 10px;">
            <i class="fas fa-check-circle"></i> Submitted successfully!
        </div>
    `;

    // Add Egyptian walk animation style
    const style = document.createElement('style');
    style.textContent = `
        @keyframes egyptian {
            0%, 100% { transform: translateX(-30px) skewY(-5deg); }
            25% { transform: translateX(0px) skewY(5deg) scaleX(-1); }
            50% { transform: translateX(30px) skewY(-5deg); }
            75% { transform: translateX(0px) skewY(5deg) scaleX(-1); }
        }
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    document.body.appendChild(overlay);

    // Click to dismiss or auto-dismiss after 3 seconds
    overlay.addEventListener('click', () => overlay.remove());
    setTimeout(() => {
        if (overlay.parentNode) {
            overlay.style.animation = 'fadeIn 0.3s ease reverse';
            setTimeout(() => overlay.remove(), 300);
        }
    }, 3000);
}

// Expose for inline onclick handlers
window.showToast = showToast;
window.retryCloudLoad = retryCloudLoad;
window.saveDeliverableDraft = saveDeliverableDraft;
window.copySnippet = copySnippet;
window.showResource = showResource;

// ============================================
// AI FEEDBACK MODULE (test mode only)
// ============================================
const AI_FEEDBACK_ENABLED = window.location.pathname.includes('test');

if (AI_FEEDBACK_ENABLED) {
    // Inject AI feedback modal into the page
    document.addEventListener('DOMContentLoaded', () => {
        const modalHtml = `
            <div class="modal" id="aiFeedbackModal">
                <div class="modal-content modal-large">
                    <button class="modal-close" onclick="document.getElementById('aiFeedbackModal').classList.remove('active')">&times;</button>
                    <div id="aiFeedbackContent">
                        <div style="text-align: center; padding: 40px;">
                            <i class="fas fa-robot" style="font-size: 48px; color: var(--primary); margin-bottom: 16px;"></i>
                            <h2>AI Review</h2>
                            <p style="color: var(--gray-600);">Analyzing your submission...</p>
                            <div class="loading-spinner" style="margin: 20px auto;"></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        // Add AI review button to reflection form
        const reflectionActions = document.querySelector('#weeklyReflectionForm .form-actions');
        if (reflectionActions) {
            const aiBtn = document.createElement('button');
            aiBtn.type = 'button';
            aiBtn.className = 'btn btn-secondary';
            aiBtn.innerHTML = '<i class="fas fa-robot"></i> AI Review';
            aiBtn.style.cssText = 'background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none;';
            aiBtn.addEventListener('click', () => requestAIFeedback('reflection'));
            reflectionActions.insertBefore(aiBtn, reflectionActions.firstChild);
        }

        // Add CSS for AI feedback display
        const style = document.createElement('style');
        style.textContent = `
            .ai-score-bar { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
            .ai-score-label { width: 110px; font-size: 13px; font-weight: 500; }
            .ai-score-track { flex: 1; height: 8px; background: var(--gray-200); border-radius: 4px; overflow: hidden; }
            .ai-score-fill { height: 100%; border-radius: 4px; transition: width 0.5s ease; }
            .ai-score-value { width: 30px; text-align: right; font-size: 13px; font-weight: 600; }
            .ai-level-badge { display: inline-block; font-size: 32px; font-weight: 700; width: 56px; height: 56px; line-height: 56px; text-align: center; border-radius: 12px; }
            .ai-level-A { background: #e8f5e9; color: #2e7d32; }
            .ai-level-B { background: #e3f2fd; color: #1565c0; }
            .ai-level-C { background: #fff3e0; color: #e65100; }
            .ai-level-D { background: #fce4ec; color: #c62828; }
            .ai-section { margin-bottom: 16px; }
            .ai-section h4 { margin-bottom: 8px; font-size: 14px; color: var(--gray-700); }
            .ai-improvement { padding: 8px 12px; background: var(--gray-50); border-left: 3px solid var(--primary); margin-bottom: 6px; border-radius: 0 4px 4px 0; font-size: 13px; }
            .ai-example-box { padding: 12px; background: #f0f7ff; border: 1px solid #c2deff; border-radius: 8px; font-size: 13px; line-height: 1.6; }
        `;
        document.head.appendChild(style);
    });

    function requestAIFeedback(type, deliverableId) {
        const modal = document.getElementById('aiFeedbackModal');
        const contentEl = document.getElementById('aiFeedbackContent');

        // Show loading state
        contentEl.innerHTML = `
            <div style="text-align: center; padding: 40px;">
                <i class="fas fa-robot" style="font-size: 48px; color: #764ba2; margin-bottom: 16px; display: block;"></i>
                <h2 style="margin-bottom: 8px;">Analyzing Your Submission</h2>
                <p style="color: var(--gray-600); margin-bottom: 24px;">The AI is reviewing your work for specificity, detail, completeness, and insight...</p>
                <div style="width: 40px; height: 40px; border: 3px solid var(--gray-200); border-top-color: #764ba2; border-radius: 50%; animation: spin 1s linear infinite; margin: 0 auto;"></div>
            </div>
            <style>@keyframes spin { to { transform: rotate(360deg); } }</style>
        `;
        modal.classList.add('active');

        // Gather submission data
        let payload = { action: 'getAIFeedback', type, email: state.student?.email };

        if (type === 'reflection') {
            const data = getReflectionFormData();
            payload.week = data.week;
            payload.content = {
                contributions: data.contributions,
                challenges: data.challenges,
                solutions: data.solutions,
                goals: data.goals
            };
            payload.rubricScores = data.rubric;
        } else if (type === 'deliverable') {
            const deliverable = DELIVERABLES.find(d => d.id === deliverableId);
            payload.title = deliverable?.title || `Deliverable ${deliverableId}`;
            payload.week = deliverable?.week;
            payload.content = {
                text: document.getElementById('deliverableContent')?.value || ''
            };
        }

        // Call the backend
        fetch(CONFIG.SHEETS_API_URL, {
            method: 'POST',
            body: JSON.stringify(payload)
        })
        .then(r => r.json())
        .then(result => {
            if (result.error) {
                contentEl.innerHTML = `
                    <div style="text-align: center; padding: 40px;">
                        <i class="fas fa-exclamation-circle" style="font-size: 48px; color: var(--danger); margin-bottom: 16px; display: block;"></i>
                        <h2>Unable to Get Feedback</h2>
                        <p style="color: var(--gray-600);">${result.error}</p>
                    </div>
                `;
                return;
            }
            displayAIFeedback(result.feedback, type);
        })
        .catch(err => {
            contentEl.innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <i class="fas fa-exclamation-circle" style="font-size: 48px; color: var(--danger); margin-bottom: 16px; display: block;"></i>
                    <h2>Connection Error</h2>
                    <p style="color: var(--gray-600);">Could not reach the server. Please try again.</p>
                </div>
            `;
        });
    }

    function displayAIFeedback(feedback, type) {
        const contentEl = document.getElementById('aiFeedbackContent');
        const scoreColors = { 1: '#c62828', 2: '#e65100', 3: '#1565c0', 4: '#2e7d32' };

        contentEl.innerHTML = `
            <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 20px;">
                <div class="ai-level-badge ai-level-${feedback.level}">${feedback.level}</div>
                <div>
                    <h2 style="margin: 0 0 4px 0;">AI Review</h2>
                    <p style="color: var(--gray-600); margin: 0; font-size: 14px;">${feedback.summary}</p>
                </div>
            </div>

            <div class="ai-section">
                <h4><i class="fas fa-chart-bar"></i> Quality Scores</h4>
                ${['specificity', 'detail', 'completeness', 'insight'].map(key => `
                    <div class="ai-score-bar">
                        <span class="ai-score-label">${key.charAt(0).toUpperCase() + key.slice(1)}</span>
                        <div class="ai-score-track">
                            <div class="ai-score-fill" style="width: ${(feedback.scores[key] / 4) * 100}%; background: ${scoreColors[feedback.scores[key]] || '#999'};"></div>
                        </div>
                        <span class="ai-score-value">${feedback.scores[key]}/4</span>
                    </div>
                `).join('')}
            </div>

            <div class="ai-section">
                <h4><i class="fas fa-star" style="color: #f9a825;"></i> Strengths</h4>
                ${feedback.strengths.map(s => `<div class="ai-improvement" style="border-left-color: var(--success);">${s}</div>`).join('')}
            </div>

            <div class="ai-section">
                <h4><i class="fas fa-arrow-up" style="color: var(--primary);"></i> How to Improve</h4>
                ${feedback.improvements.map(i => `<div class="ai-improvement">${i}</div>`).join('')}
            </div>

            <div class="ai-section">
                <h4><i class="fas fa-edit"></i> Example Improvement</h4>
                <div class="ai-example-box">${feedback.example}</div>
            </div>

            <div style="text-align: center; margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--gray-200);">
                <p style="color: var(--gray-500); font-size: 12px; margin-bottom: 12px;">Use this feedback to improve your submission, then submit when ready.</p>
                <button class="btn btn-secondary" onclick="document.getElementById('aiFeedbackModal').classList.remove('active')">
                    <i class="fas fa-arrow-left"></i> Back to Editing
                </button>
            </div>
        `;
    }

    // Patch the deliverable form to include AI review button
    const _originalOpenDeliverableForm = openDeliverableForm;
    openDeliverableForm = function(id) {
        _originalOpenDeliverableForm(id);
        // Inject AI review button into deliverable form actions
        const formActions = document.querySelector('#deliverableForm .form-actions');
        if (formActions) {
            const aiBtn = document.createElement('button');
            aiBtn.type = 'button';
            aiBtn.className = 'btn btn-secondary';
            aiBtn.innerHTML = '<i class="fas fa-robot"></i> AI Review';
            aiBtn.style.cssText = 'background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none;';
            aiBtn.addEventListener('click', () => requestAIFeedback('deliverable', id));
            formActions.insertBefore(aiBtn, formActions.firstChild);
        }
    };

    window.requestAIFeedback = requestAIFeedback;
}

// ============================================
// QUIZ PAGE
// ============================================

// Quizzes with a Part 1 practical: quizKey → googleDoc deliverable ids (one per track).
// The practical deliverables are `hidden` so they only appear here, on the Quiz page.
const QUIZ_PRACTICALS = {
    cad_quiz: [426, 28],   // DBL: Doorstop Wedge · HS AER + 8AER: Motor L-Bracket
};

function quizPracticalDeliverable() {
    const ids = QUIZ_PRACTICALS[state.config.quizKey] || [];
    return DELIVERABLES.find(d => ids.includes(d.id) && isForCourse(d)) || null;
}

function renderQuizPracticalCard() {
    const d = quizPracticalDeliverable();
    if (!d) return '';
    const existing = state.deliverables[d.id] || {};
    const status = existing.status === 'completed'
        ? { text: 'Submitted', icon: 'fa-check-circle', color: 'var(--success, #10b981)' }
        : existing.aiVerified
        ? { text: 'Verified — ready to submit', icon: 'fa-check-double', color: 'var(--primary)' }
        : existing.docId
        ? { text: 'In progress', icon: 'fa-pen', color: 'var(--warning, #b45309)' }
        : { text: 'Not started', icon: 'fa-circle', color: 'var(--gray-400)' };
    return `
        <div id="quizPracticalPart" class="card" style="border:1px solid var(--gray-200); margin-bottom:24px; padding:24px;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px; gap:12px; flex-wrap:wrap;">
                <span style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var(--gray-400);">Part 1 — Practical</span>
                <span style="font-size:12px; font-weight:700; color:var(--primary); background:var(--primary-light, rgba(99,102,241,0.1)); padding:2px 10px; border-radius:12px;">${d.points} pts</span>
            </div>
            <h3 style="margin-bottom:8px;">${d.title.replace(/^CAD Quiz Practical — /, '')}</h3>
            <p style="font-size:15px; line-height:1.65; margin-bottom:14px; color:var(--gray-700);">${deliverableDescription(d)}</p>
            <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
                <button type="button" class="btn ${existing.status === 'completed' ? 'btn-secondary' : 'btn-primary'}" onclick="openDeliverableForm(${d.id})">
                    <i class="fas fa-file-alt"></i> ${existing.status === 'completed' ? 'View Practical' : 'Open Practical'}
                </button>
                <span style="font-size:14px; font-weight:600; color:${status.color};"><i class="fas ${status.icon}"></i> ${status.text}</span>
            </div>
        </div>`;
}

function refreshQuizPracticalCard() {
    const el = document.getElementById('quizPracticalPart');
    if (el) el.outerHTML = renderQuizPracticalCard();
}

function quizPart2Heading() {
    return quizPracticalDeliverable()
        ? `<h2 style="font-size:1.1rem; margin:8px 0 16px; color:var(--gray-700);">Part 2 — Multiple Choice</h2>`
        : '';
}

// Minimal metadata for results display — question text is fetched from backend (kept private)
const QUIZ_QUESTION_META = [
    { id: 'q1',    pts: 4, label: 'Question 1' },
    { id: 'q2',    pts: 4, label: 'Question 2' },
    { id: 'q3',    pts: 4, label: 'Question 3' },
    { id: 'q4',    pts: 4, label: 'Question 4' },
    { id: 'q5',    pts: 4, label: 'Question 5' },
    { id: 'q6',    pts: 6, label: 'Question 6' },
    { id: 'bonus', pts: 2, label: 'Bonus'       }
];

async function loadQuizPage() {
    const page = document.getElementById('quizPage');
    if (!page) return;

    // If we already have results in state, just render them
    if (state.quiz.submitted && state.quiz.grades) {
        renderQuizResults(page);
        return;
    }

    // Show loading while we check backend
    page.innerHTML = `
        <div class="page-header"><h1 class="page-title"><i class="fas fa-pencil-alt"></i> ${({edp_quiz:'EDP Quiz', cad_quiz:'CAD Quiz'})[state.config.quizKey] || 'Quiz'}</h1></div>
        <div style="text-align:center; padding: 60px 20px; color: var(--gray-500);">
            <i class="fas fa-spinner fa-spin" style="font-size:2rem; margin-bottom:16px;"></i>
            <p>Checking submission status…</p>
        </div>`;

    if (!state.quiz.loaded) {
        try {
            const res = await fetch(`${CONFIG.SHEETS_API_URL}?action=checkQuiz&email=${encodeURIComponent(state.student.email)}&quizId=${encodeURIComponent(state.config.quizKey || 'edp_quiz')}&_t=${Date.now()}`);
            const data = await res.json();
            state.quiz.loaded = true;
            if (data.submitted) {
                state.quiz.submitted      = true;
                state.quiz.grades         = data.grades;
                state.quiz.aiTotal        = data.aiTotal;
                state.quiz.gradingPending = !!data.gradingPending;
                updateUI();
            }
        } catch(e) {
            state.quiz.loaded = true;
        }
    }

    // Fetch quiz meta (question text, per-question points) from backend if not yet loaded.
    // Needed for results too — without it the results fall back to the legacy
    // QUIZ_QUESTION_META point values (4/4/4/4/4/6/bonus).
    if (!state.quiz.meta) {
        try {
            const res = await fetch(`${CONFIG.SHEETS_API_URL}?action=getQuizMeta&quizId=${encodeURIComponent(state.config.quizKey || 'edp_quiz')}&_t=${Date.now()}`);
            const data = await res.json();
            if (data.questions) state.quiz.meta = data;
            else state.quiz.metaError = data.error || 'Backend returned no questions.';
        } catch(e) {
            state.quiz.metaError = 'Network error: ' + (e.message || e);
        }
    }

    if (state.quiz.submitted) {
        renderQuizResults(page);
        if (state.quiz.gradingPending) pollForGrades();
        return;
    }

    if (!state.quiz.meta) {
        const errDetail = state.quiz.metaError ? `<br><br><span style="font-size:12px; color:var(--gray-500);">Detail: ${escapeHtmlQuiz(state.quiz.metaError)}</span>` : '';
        page.innerHTML = `
            <div class="page-header"><h1 class="page-title"><i class="fas fa-pencil-alt"></i> ${({edp_quiz:'EDP Quiz', cad_quiz:'CAD Quiz'})[state.config.quizKey] || 'Quiz'}</h1></div>
            <div class="card" style="color:var(--danger); padding:20px;">
                Unable to load quiz questions. Please refresh the page or notify Mr. Bombich.${errDetail}
            </div>`;
        return;
    }

    renderQuizForm(page);
}

function renderQuizForm(page) {
    const questions = state.quiz.meta?.questions || [];
    const quizName  = state.quiz.meta?.name || 'Quiz';
    const maxPts    = state.quiz.meta?.maxPoints;
    const isMC      = questions.length > 0 && questions.every(q => q.type === 'mc');
    let questionsHtml = '';
    questions.forEach((q) => {
        const isBonus = q.id === 'bonus';
        const cardStyle = isBonus
            ? 'border: 1px solid var(--success); background: rgba(16,185,129,0.04);'
            : 'border: 1px solid var(--gray-200);';
        let inputHtml;
        if (q.type === 'mc' && q.options) {
            inputHtml = `<div style="display:flex; flex-direction:column; gap:10px; margin-top:4px;">` +
                q.options.map(opt => {
                    const val = opt.charAt(0);
                    return `<label style="display:flex; align-items:center; gap:10px; cursor:pointer; font-size:14px; color:var(--gray-700); padding:10px 14px; border:1px solid var(--gray-200); border-radius:6px; transition:background 0.15s;" onmouseover="this.style.background='var(--gray-50)'" onmouseout="this.style.background=''">
                        <input type="radio" name="ans-${q.id}" value="${val}" style="width:16px; height:16px; cursor:pointer; accent-color:var(--primary);" onchange="onQuizAnswerInput('${q.id}', false)">
                        ${escapeHtmlQuiz(opt)}
                    </label>`;
                }).join('') +
                `</div>`;
        } else {
            inputHtml = `<textarea id="ans-${q.id}" rows="4"
                    placeholder="${isBonus ? 'Optional — write your answer here…' : 'Write your answer here…'}"
                    style="width:100%; padding:12px; border:1px solid var(--gray-300); border-radius:6px; font-family:inherit; font-size:14px; resize:vertical; line-height:1.6; transition: border-color 0.2s;"
                    oninput="onQuizAnswerInput('${q.id}', ${isBonus})"
                    onblur="saveQuizDraft()"
                ></textarea>`;
        }
        questionsHtml += `
            <div class="card" id="qcard-${q.id}" style="${cardStyle} margin-bottom: 20px; padding: 24px;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:12px;">
                    <span style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:${isBonus ? 'var(--success)' : 'var(--gray-400)'};">${q.label}</span>
                    <span style="font-size:12px; font-weight:700; color: var(--primary); background: var(--primary-light, rgba(99,102,241,0.1)); padding: 2px 10px; border-radius:12px;">${q.pts} pt${q.pts !== 1 ? 's' : ''}</span>
                </div>
                <p style="font-size:15px; line-height:1.65; margin-bottom:14px; color: var(--gray-700);">${q.text}</p>
                ${inputHtml}
            </div>`;
    });

    const ptsLabel = maxPts != null ? `${maxPts} pts` : '';
    const noticeHtml = isMC
        ? `<div class="card" style="border-left: 4px solid var(--warning, #f59e0b); background: rgba(245,158,11,0.05); margin-bottom:24px; padding:16px 20px;">
            <p style="font-size:14px; color:var(--gray-600); line-height:1.6;">
                <strong style="color:var(--warning, #b45309);">No other browser tabs. No AI tools.</strong>
                Select the best answer for each question.
                You have <strong>one attempt</strong> — once you submit, the exam is locked.
            </p>
           </div>`
        : `<div class="card" style="border-left: 4px solid var(--warning, #f59e0b); background: rgba(245,158,11,0.05); margin-bottom:24px; padding:16px 20px;">
            <p style="font-size:14px; color:var(--gray-600); line-height:1.6;">
                <strong style="color:var(--warning, #b45309);">No notes, no devices, no AI.</strong>
                Answer all required questions in your own words.
                You have <strong>one attempt</strong> — once you submit, the quiz is locked.
                After submitting you will receive AI-generated feedback.
                Mr. Bombich reviews all responses and <strong>has final say on your grade</strong>.
            </p>
           </div>`;

    page.innerHTML = `
        <div class="page-header">
            <h1 class="page-title"><i class="fas fa-pencil-alt"></i> ${escapeHtmlQuiz(quizName)}</h1>
            <p style="color:var(--gray-500); margin-top:6px;">${isMC ? (ptsLabel || '') : (ptsLabel ? `No notes permitted · ${ptsLabel}` : 'No notes permitted')}</p>
        </div>
        ${renderQuizPracticalCard()}
        ${quizPart2Heading()}
        ${noticeHtml}

        <div id="quizSaveIndicator" style="font-size:13px; color:var(--success, #10b981); margin-bottom:14px; min-height:18px; font-weight:600;"></div>

        <form id="quizForm">
            ${questionsHtml}
            <button type="submit" class="btn btn-primary" style="width:100%; padding:14px; font-size:16px; margin-top:8px;">
                <i class="fas fa-paper-plane"></i> Submit ${isMC ? 'Exam' : 'Quiz'}
            </button>
        </form>`;

    document.getElementById('quizForm').addEventListener('submit', submitQuiz);

    // Restore any draft saved from a previous session before the page was lost
    restoreQuizDraft();

    // Warn before closing/refreshing if quiz has typed content (and is not yet submitted)
    if (!quizUnloadHandlerInstalled) {
        window.addEventListener('beforeunload', function(e) {
            if (state.quiz.submitted) return;
            const formExists = !!document.getElementById('quizForm');
            if (!formExists) return;
            const activeQs = state.quiz.meta?.questions || QUIZ_QUESTION_META;
            const hasContent = activeQs.some(q => {
                if (q.type === 'mc') return !!document.querySelector(`input[name="ans-${q.id}"]:checked`);
                const el = document.getElementById('ans-' + q.id);
                return el && el.value.trim().length > 0;
            });
            if (hasContent) {
                e.preventDefault();
                e.returnValue = '';
            }
        });
        quizUnloadHandlerInstalled = true;
    }
}

let quizUnloadHandlerInstalled = false;

// ── Quiz draft autosave (defends against tab close, hard refresh, browser crash) ──
const QUIZ_DRAFT_KEY_PREFIX = 'clawQuizDraft_';

function quizDraftKey() {
    return QUIZ_DRAFT_KEY_PREFIX + (state.student?.email || 'pending');
}

function onQuizAnswerInput(qid, isBonus) {
    const card = document.getElementById('qcard-' + qid);
    if (card) {
        const radio = document.querySelector(`input[name="ans-${qid}"]:checked`);
        const ta = document.getElementById('ans-' + qid);
        const hasAnswer = radio ? true : (ta ? !!ta.value.trim() : false);
        card.style.borderColor = hasAnswer
            ? 'var(--primary)'
            : (isBonus ? 'var(--success)' : 'var(--gray-200)');
    }
    saveQuizDraft();
}
window.onQuizAnswerInput = onQuizAnswerInput;

function saveQuizDraft() {
    const draft = {};
    (state.quiz.meta?.questions || QUIZ_QUESTION_META).forEach(q => {
        if (q.type === 'mc') {
            // Capture the selected radio value (e.g. "A"). Radio state does NOT
            // survive a page reload — without this, MC drafts were always empty.
            const radio = document.querySelector(`input[name="ans-${q.id}"]:checked`);
            if (radio) draft[q.id] = radio.value;
        } else {
            const el = document.getElementById('ans-' + q.id);
            if (el) draft[q.id] = el.value;
        }
    });
    const json = JSON.stringify(draft);
    const key = quizDraftKey();
    try { localStorage.setItem(key, json); }   catch(e) {}
    try { sessionStorage.setItem(key, json); } catch(e) {}
    const indicator = document.getElementById('quizSaveIndicator');
    if (indicator) {
        const t = new Date();
        const hh = String(t.getHours()).padStart(2,'0');
        const mm = String(t.getMinutes()).padStart(2,'0');
        const ss = String(t.getSeconds()).padStart(2,'0');
        indicator.textContent = `✓ Draft saved at ${hh}:${mm}:${ss} — your answers are safe if the page reloads`;
    }
}
window.saveQuizDraft = saveQuizDraft;

function restoreQuizDraft() {
    try {
        const key = quizDraftKey();
        const pending = QUIZ_DRAFT_KEY_PREFIX + 'pending';
        const raw = sessionStorage.getItem(key) || localStorage.getItem(key)
                 || sessionStorage.getItem(pending) || localStorage.getItem(pending);
        if (!raw) return;
        const draft = JSON.parse(raw);
        (state.quiz.meta?.questions || QUIZ_QUESTION_META).forEach(q => {
            if (!draft[q.id]) return;
            if (q.type === 'mc') {
                const radio = document.querySelector(`input[name="ans-${q.id}"][value="${draft[q.id]}"]`);
                if (radio) {
                    radio.checked = true;
                    onQuizAnswerInput(q.id, false);
                }
            } else {
                const el = document.getElementById('ans-' + q.id);
                if (el) {
                    el.value = draft[q.id];
                    onQuizAnswerInput(q.id, q.id === 'bonus');
                }
            }
        });
        const indicator = document.getElementById('quizSaveIndicator');
        if (indicator) indicator.textContent = '↩ Draft restored from your last session — keep typing.';
    } catch(e) {}
}

function clearQuizDraft() {
    const key = quizDraftKey();
    try { localStorage.removeItem(key); }   catch(e) {}
    try { sessionStorage.removeItem(key); } catch(e) {}
}

async function submitQuiz(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type=submit]');
    if (btn.disabled) return;

    const quizQuestions = state.quiz.meta?.questions || QUIZ_QUESTION_META;
    const required = quizQuestions.filter(q => q.id !== 'bonus');
    const missing = required.filter(q => {
        if (q.type === 'mc') return !document.querySelector(`input[name="ans-${q.id}"]:checked`);
        return !document.getElementById('ans-' + q.id)?.value.trim();
    }).map(q => q.id);
    if (missing.length) {
        showToast(`Please answer all required questions (${missing.map(s => s.toUpperCase()).join(', ')})`, 'error');
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving your answers…';

    const payload = {
        action:    'submitQuiz',
        quizId:    state.config.quizKey || 'edp_quiz',
        email:     state.student.email,
        name:      state.student.name,
        timestamp: new Date().toLocaleString()
    };
    quizQuestions.forEach(q => {
        if (q.type === 'mc') {
            payload[q.id] = document.querySelector(`input[name="ans-${q.id}"]:checked`)?.value || '';
        } else {
            payload[q.id] = document.getElementById('ans-' + q.id)?.value || '';
        }
    });

    try {
        const res = await fetch(CONFIG.SHEETS_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' }, // Required for Google Apps Script CORS
            body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (data.success) {
            state.quiz.submitted      = true;
            state.quiz.grades         = null;
            state.quiz.aiTotal        = null;
            state.quiz.gradingPending = true;
            state.quiz.loaded         = true;
            clearQuizDraft();
            updateUI();
            renderQuizResults(document.getElementById('quizPage'));
            showToast('Quiz saved! Getting your score…', 'success');
            pollForGrades();
        } else if (data.error === 'already_submitted') {
            state.quiz.submitted = true;
            state.quiz.loaded    = true;
            clearQuizDraft();
            showToast('Already submitted — reload to see your results.', 'warning');
        } else {
            throw new Error(data.error || 'Submission failed');
        }
    } catch(err) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Quiz';
        showToast('Submission error: ' + err.message + ' — screenshot your answers and notify Mr. Bombich.', 'error');
    }
}

async function pollForGrades() {
    const quizId = state.config.quizKey || 'edp_quiz';
    const email   = state.student.email;
    const maxAttempts = 8;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
        await new Promise(r => setTimeout(r, attempt === 0 ? 3000 : 8000));

        if (!state.quiz.gradingPending) return; // already resolved

        try {
            const url = `${CONFIG.SHEETS_API_URL}?action=gradeQuizPending&email=${encodeURIComponent(email)}&quizId=${encodeURIComponent(quizId)}&_t=${Date.now()}`;
            const data = await (await fetch(url)).json();

            if (data.success && !data.gradingPending) {
                state.quiz.grades         = data.grades;
                state.quiz.aiTotal        = data.aiTotal;
                state.quiz.gradingPending = false;
                const page = document.getElementById('quizPage');
                if (page) renderQuizResults(page);
                showToast('Grading complete!', 'success');
                return;
            }
        } catch(e) { /* keep trying */ }

        const msg = document.getElementById('gradingPendingMsg');
        if (msg) msg.textContent = `Still grading… (check ${attempt + 1} of ${maxAttempts})`;
    }

    const msg = document.getElementById('gradingPendingMsg');
    if (msg) msg.innerHTML = 'Grading is taking longer than usual. <strong>Refresh this page in 1–2 minutes</strong> to see your score.';
}

function renderQuizResults(page) {
    const gradingPending = state.quiz.gradingPending;

    if (gradingPending) {
        page.innerHTML = `
            <div class="page-header">
                <h1 class="page-title"><i class="fas fa-check-circle" style="color:var(--success);"></i> Quiz Submitted</h1>
            </div>
            ${renderQuizPracticalCard()}
            ${quizPart2Heading()}
            <div class="card" style="text-align:center; padding:48px 24px;">
                <i class="fas fa-spinner fa-spin" style="font-size:2.5rem; color:var(--primary); display:block; margin-bottom:20px;"></i>
                <p style="font-size:17px; font-weight:700; color:var(--gray-700); margin-bottom:8px;">Grading in progress…</p>
                <p id="gradingPendingMsg" style="font-size:14px; color:var(--gray-500);">Your answers are saved. Scores will appear here automatically — hang tight.</p>
            </div>`;
        return;
    }

    const grades   = state.quiz.grades || {};
    const aiTotal        = state.quiz.aiTotal ?? '—';

    function badgeStyle(score, max) {
        const pct = score / max;
        if (pct >= 1.0)  return 'background:#d1fae5; color:#065f46;';
        if (pct >= 0.75) return 'background:#fef3c7; color:#92400e;';
        if (pct >= 0.5)  return 'background:#fed7aa; color:#9a3412;';
        return 'background:#fee2e2; color:#991b1b;';
    }

    // Without meta, list the graded questions with no denominator rather than legacy point values.
    const resultQuestions = state.quiz.meta?.questions
        || Object.keys(grades).map((id, i) => ({ id, label: 'Question ' + (i + 1), pts: null }));
    const quizMaxPts = state.quiz.meta?.maxPoints;
    let cardsHtml = '';
    resultQuestions.forEach(q => {
        const g = grades[q.id] || { score: null, feedback: '' };
        const scoreNull = g.score === null || g.score === undefined || g.score === '';
        const score = scoreNull ? null : (q.pts == null ? Number(g.score) || 0 : Math.min(Number(g.score) || 0, q.pts));
        const badgePart = q.excluded && state.quiz.meta?.bonus
            ? `<span style="font-size:13px; font-weight:700; padding:3px 12px; border-radius:12px; ${score ? 'background:#d1fae5; color:#065f46;' : 'background:#f3f4f6; color:#6b7280;'}">Extra credit ${score ? '+' + score : '+0'}</span>`
            : q.excluded
            ? `<span style="font-size:13px; font-weight:700; padding:3px 12px; border-radius:12px; background:#f3f4f6; color:#6b7280;">Not scored</span>`
            : scoreNull
            ? `<span style="font-size:13px; font-weight:700; padding:3px 12px; border-radius:12px; background:#f3f4f6; color:#6b7280;">Pending</span>`
            : `<span style="font-size:13px; font-weight:700; padding:3px 12px; border-radius:12px; ${badgeStyle(score, q.pts ?? Math.max(score, 1))}">${q.pts == null ? score + ' pts' : score + ' / ' + q.pts}</span>`;
        const answerBlock = g.answer
            ? `<p style="font-size:11px; text-transform:uppercase; letter-spacing:1px; color:var(--gray-400); margin-bottom:6px;">Your Answer</p>
               <p style="font-size:14px; color:var(--gray-700); line-height:1.65; background:#f8fafc; border-radius:6px; padding:12px 14px; border-left:3px solid var(--gray-300); margin-bottom:12px; white-space:pre-wrap;">${escapeHtmlQuiz(g.answer)}</p>`
            : '';
        const feedbackLabel = q.type === 'mc' ? 'Result' : 'AI Feedback';
        const feedbackBlock = g.feedback
            ? `<p style="font-size:11px; text-transform:uppercase; letter-spacing:1px; color:var(--gray-400); margin-bottom:6px;">${feedbackLabel}</p>
               <p style="font-size:14px; color:var(--gray-600); line-height:1.65; background:var(--gray-50); border-radius:6px; padding:12px 14px; border-left:3px solid var(--primary);">${escapeHtmlQuiz(g.feedback)}</p>`
            : '';
        cardsHtml += `
            <div class="card" style="margin-bottom:18px; padding:22px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px; flex-wrap:wrap; gap:8px;">
                    <span style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var(--gray-400);">${q.label}</span>
                    ${badgePart}
                </div>
                <p style="font-size:14px; color:var(--gray-400); font-style:italic; line-height:1.6; margin-bottom:12px; padding-bottom:12px; border-bottom:1px solid var(--gray-100);">${q.text}</p>
                ${answerBlock}
                ${feedbackBlock}
            </div>`;
    });

    const disclaimerHtml = gradingPending
        ? `<div class="card" style="border-left:4px solid #ef4444; background:rgba(239,68,68,0.05); margin-bottom:24px; padding:18px 22px;">
            <p style="font-size:14px; line-height:1.65; color:var(--gray-600);">
                <strong style="color:#b91c1c;">AI grading is temporarily unavailable.</strong>
                Your answers were saved successfully. Mr. Bombich will grade your quiz manually.
            </p>
           </div>`
        : '';

    const totalHtml = gradingPending ? '' : `
        <div class="card" style="text-align:center; padding:30px; background: linear-gradient(135deg, rgba(99,102,241,0.05), rgba(99,102,241,0.1)); border:2px solid var(--primary);">
            <p style="font-family:monospace; font-size:3rem; font-weight:900; color:var(--primary); line-height:1;">${aiTotal}</p>
            <p style="font-size:13px; color:var(--gray-400); margin-top:6px;">out of ${quizMaxPts || '—'} points</p>
        </div>`;

    page.innerHTML = `
        <div class="page-header">
            <h1 class="page-title"><i class="fas fa-check-circle" style="color:var(--success);"></i> Quiz Submitted</h1>
        </div>
        ${renderQuizPracticalCard()}
        ${quizPart2Heading()}
        ${disclaimerHtml}
        ${cardsHtml}
        ${totalHtml}`;
}

function escapeHtmlQuiz(str) {
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ============================================
// SAFETY TESTS — pass/fail, unlimited attempts
// ============================================
// Questions live in the backend's private SAFETY_QUIZ_REGISTRY. Each attempt is graded
// right away; missed questions are flagged without revealing the right answer, and the
// student can retake until they pass. Independent of the teacher-activated quiz above.
const safetyState = { list: null, error: null, active: null, meta: null, result: null };

async function loadSafetyPage() {
    const page = document.getElementById('safetyPage');
    if (!page || !state.student) return;
    safetyState.active = null;
    safetyState.result = null;
    page.innerHTML = `
        <div class="page-header"><h1 class="page-title"><i class="fas fa-hard-hat"></i> Safety Tests</h1></div>
        <div style="text-align:center; padding:60px 20px; color:var(--gray-500);">
            <i class="fas fa-spinner fa-spin" style="font-size:2rem; margin-bottom:16px;"></i>
            <p>Loading your safety tests…</p>
        </div>`;
    try {
        const res = await fetch(`${CONFIG.SHEETS_API_URL}?action=listSafetyQuizzes&email=${encodeURIComponent(state.student.email)}&_t=${Date.now()}`);
        const data = await res.json();
        safetyState.list = data.quizzes || [];
        safetyState.error = data.error || null;
    } catch (e) {
        safetyState.list = null;
        safetyState.error = 'Network error: ' + (e.message || e);
    }
    renderSafetyList();
}

function renderSafetyList() {
    const page = document.getElementById('safetyPage');
    if (!page) return;
    const list = safetyState.list;
    let body;
    if (!list) {
        body = `<div class="card" style="color:var(--danger); padding:20px;">Unable to load safety tests. Refresh the page or tell Mr. Bombich.
                <br><span style="font-size:12px; color:var(--gray-500);">${escapeHtmlQuiz(safetyState.error || '')}</span></div>`;
    } else if (!list.length) {
        body = `<div class="card" style="padding:20px; color:var(--gray-600);">No safety tests are posted for your class yet.</div>`;
    } else {
        body = list.map(q => {
            const status = q.passed
                ? `<span style="font-weight:700; color:#065f46; background:#d1fae5; padding:3px 12px; border-radius:12px;"><i class="fas fa-check"></i> PASSED</span>`
                : q.attempts
                ? `<span style="font-weight:700; color:#92400e; background:#fef3c7; padding:3px 12px; border-radius:12px;">Not passed yet · ${q.attempts} attempt${q.attempts !== 1 ? 's' : ''}</span>`
                : `<span style="font-weight:700; color:#6b7280; background:#f3f4f6; padding:3px 12px; border-radius:12px;">Not started</span>`;
            const btn = q.passed
                ? ''
                : `<button type="button" class="btn btn-primary" onclick="startSafetyQuiz('${escapeHtmlQuiz(q.quizId)}')">
                       <i class="fas ${q.attempts ? 'fa-redo' : 'fa-play'}"></i> ${q.attempts ? 'Retake Test' : 'Start Test'}
                   </button>`;
            return `
                <div class="card" style="border:1px solid var(--gray-200); margin-bottom:18px; padding:22px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; margin-bottom:8px;">
                        <h3 style="margin:0;">${escapeHtmlQuiz(q.name)}</h3>
                        ${status}
                    </div>
                    <p style="font-size:14px; color:var(--gray-600); margin-bottom:${btn ? '14px' : '0'};">
                        ${q.questionCount} questions · pass with ${q.passPct}% · unlimited attempts
                        ${q.review ? `<br>Review: ${escapeHtmlQuiz(q.review)}` : ''}
                    </p>
                    ${btn}
                </div>`;
        }).join('');
    }
    page.innerHTML = `
        <div class="page-header">
            <h1 class="page-title"><i class="fas fa-hard-hat"></i> Safety Tests</h1>
            <p style="color:var(--gray-500); margin-top:6px;">Pass each test before you are trained to Operator level on that equipment.</p>
        </div>
        <div class="card" style="border-left:4px solid var(--warning, #f59e0b); background:rgba(245,158,11,0.05); margin-bottom:24px; padding:16px 20px;">
            <p style="font-size:14px; color:var(--gray-600); line-height:1.6; margin:0;">
                These tests are <strong>pass / fail</strong>. You must answer <strong>every question correctly</strong> to pass.
                If you miss any, you'll see which ones. Review that topic and retake the test as many times as you need.
            </p>
        </div>
        ${body}`;
}

function shuffleSafety(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

async function startSafetyQuiz(quizId) {
    const page = document.getElementById('safetyPage');
    safetyState.active = quizId;
    safetyState.result = null;
    page.innerHTML = `<div style="text-align:center; padding:60px 20px; color:var(--gray-500);"><i class="fas fa-spinner fa-spin" style="font-size:2rem;"></i></div>`;
    try {
        const res = await fetch(`${CONFIG.SHEETS_API_URL}?action=getQuizMeta&quizId=${encodeURIComponent(quizId)}&_t=${Date.now()}`);
        const data = await res.json();
        if (!data.questions) throw new Error(data.error || 'No questions returned');
        safetyState.meta = data;
    } catch (e) {
        showToast('Could not load the test: ' + e.message, 'error');
        renderSafetyList();
        return;
    }
    const meta = safetyState.meta;
    // Shuffle question order and option order on every attempt; values stay the original letters.
    const questionsHtml = shuffleSafety(meta.questions).map((q, i) => `
        <div class="card" id="sq-${q.id}" style="border:1px solid var(--gray-200); margin-bottom:18px; padding:22px;">
            <span style="font-size:12px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var(--gray-400);">Question ${i + 1}</span>
            <p style="font-size:15px; line-height:1.65; margin:8px 0 14px; color:var(--gray-700);">${escapeHtmlQuiz(q.text)}</p>
            <div style="display:flex; flex-direction:column; gap:10px;">
                ${shuffleSafety(q.options || []).map(opt => `
                    <label style="display:flex; align-items:center; gap:10px; cursor:pointer; font-size:14px; color:var(--gray-700); padding:10px 14px; border:1px solid var(--gray-200); border-radius:6px;">
                        <input type="radio" name="sans-${q.id}" value="${escapeHtmlQuiz(String(opt).charAt(0))}" style="width:16px; height:16px; accent-color:var(--primary);"
                               onchange="document.getElementById('sq-${q.id}').style.borderColor='var(--primary)'">
                        ${escapeHtmlQuiz(String(opt).replace(/^\s*[A-Z]\)\s*/, ''))}
                    </label>`).join('')}
            </div>
        </div>`).join('');
    page.innerHTML = `
        <div class="page-header">
            <h1 class="page-title"><i class="fas fa-hard-hat"></i> ${escapeHtmlQuiz(meta.name)}</h1>
            <p style="color:var(--gray-500); margin-top:6px;">${meta.questions.length} questions · answer every question correctly to pass</p>
        </div>
        <form id="safetyForm">
            ${questionsHtml}
            <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:8px;">
                <button type="button" class="btn btn-secondary" onclick="loadSafetyPage()"><i class="fas fa-arrow-left"></i> Back</button>
                <button type="submit" class="btn btn-primary" style="flex:1; padding:14px; font-size:16px;"><i class="fas fa-paper-plane"></i> Submit Test</button>
            </div>
        </form>`;
    document.getElementById('safetyForm').addEventListener('submit', submitSafetyQuiz);
    window.scrollTo(0, 0);
}

async function submitSafetyQuiz(e) {
    e.preventDefault();
    const meta = safetyState.meta;
    const quizId = safetyState.active;
    const btn = e.target.querySelector('button[type=submit]');
    if (btn.disabled) return;
    const missing = meta.questions.filter(q => !document.querySelector(`input[name="sans-${q.id}"]:checked`));
    if (missing.length) {
        missing.forEach(q => { document.getElementById('sq-' + q.id).style.borderColor = 'var(--danger, #ef4444)'; });
        showToast(`Answer every question before submitting (${missing.length} left).`, 'error');
        return;
    }
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Grading…';
    const payload = { action: 'submitQuiz', quizId, email: state.student.email, name: state.student.name,
                      timestamp: new Date().toLocaleString() };
    meta.questions.forEach(q => { payload[q.id] = document.querySelector(`input[name="sans-${q.id}"]:checked`).value; });
    try {
        const post = async () => (await fetch(CONFIG.SHEETS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(payload) })).json();
        let data = await post();
        if (data.error === 'grading_pending') {
            // An earlier attempt was saved but never graded (tab closed mid-grade): grade it, then submit this one
            await fetch(`${CONFIG.SHEETS_API_URL}?action=gradeQuizPending&email=${encodeURIComponent(state.student.email)}&quizId=${encodeURIComponent(quizId)}&_t=${Date.now()}`);
            data = await post();
        }
        if (!data.success) {
            if (data.error === 'already_passed') { showToast('You already passed this test.', 'success'); loadSafetyPage(); return; }
            throw new Error(data.error || 'Submission failed');
        }
        // MC grading is instant on the backend; retry a few times in case of a slow response
        let graded = null;
        for (let i = 0; i < 4 && !graded; i++) {
            const r = await fetch(`${CONFIG.SHEETS_API_URL}?action=gradeQuizPending&email=${encodeURIComponent(state.student.email)}&quizId=${encodeURIComponent(quizId)}&_t=${Date.now()}`);
            const d = await r.json();
            if (d.success && d.grades) graded = d;
            else await new Promise(r2 => setTimeout(r2, 2000));
        }
        if (!graded) throw new Error('Grading did not finish — refresh in a minute to see your result.');
        safetyState.result = graded;
        renderSafetyResult();
    } catch (err) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Test';
        showToast('Submission error: ' + err.message, 'error');
    }
}

function renderSafetyResult() {
    const page = document.getElementById('safetyPage');
    const meta = safetyState.meta;
    const r = safetyState.result;
    const missed = meta.questions.filter(q => !(r.grades[q.id] && Number(r.grades[q.id].score) >= (q.pts || 1)));
    const correct = meta.questions.length - missed.length;
    const banner = r.passed
        ? `<div class="card" style="border-left:4px solid var(--success, #10b981); background:rgba(16,185,129,0.06); padding:24px; margin-bottom:24px;">
               <h2 style="margin:0 0 6px; color:#065f46;"><i class="fas fa-check-circle"></i> PASSED</h2>
               <p style="margin:0; color:var(--gray-700);">${correct} / ${meta.questions.length} correct on attempt ${r.attempt}. Mr. Bombich can now train you to the next level on this equipment.</p>
           </div>`
        : `<div class="card" style="border-left:4px solid var(--danger, #ef4444); background:rgba(239,68,68,0.05); padding:24px; margin-bottom:24px;">
               <h2 style="margin:0 0 6px; color:#991b1b;"><i class="fas fa-redo"></i> Not passed yet</h2>
               <p style="margin:0; color:var(--gray-700);">${correct} / ${meta.questions.length} correct on attempt ${r.attempt}. You need every question right.
               Review the questions below${meta.review ? ` and <strong>${escapeHtmlQuiz(meta.review)}</strong>` : ''}, then retake the test.</p>
           </div>`;
    const missedHtml = missed.length
        ? `<h3 style="margin:0 0 12px;">Questions to review</h3>` + missed.map(q => `
            <div class="card" style="border:1px solid var(--gray-200); margin-bottom:14px; padding:18px;">
                <p style="font-size:15px; line-height:1.6; margin:0; color:var(--gray-700);"><i class="fas fa-times-circle" style="color:var(--danger, #ef4444);"></i> ${escapeHtmlQuiz(q.text)}</p>
                ${q.hint ? `<p style="font-size:14px; margin:8px 0 0 22px; color:var(--gray-700);"><i class="fas fa-lightbulb" style="color:#f59e0b;"></i> Hint: ${escapeHtmlQuiz(q.hint)}</p>` : ''}
                ${q.ref ? `<p style="font-size:12px; margin:4px 0 0 22px; color:var(--gray-500);"><i class="fas fa-book-open"></i> Review: ${escapeHtmlQuiz(q.ref)}</p>` : ''}
            </div>`).join('')
        : '';
    page.innerHTML = `
        <div class="page-header"><h1 class="page-title"><i class="fas fa-hard-hat"></i> ${escapeHtmlQuiz(meta.name)}</h1></div>
        ${banner}
        ${missedHtml}
        <div style="display:flex; gap:12px; flex-wrap:wrap; margin-top:8px;">
            <button type="button" class="btn btn-secondary" onclick="loadSafetyPage()"><i class="fas fa-arrow-left"></i> All Safety Tests</button>
            ${r.passed ? '' : `<button type="button" class="btn btn-primary" onclick="startSafetyQuiz('${escapeHtmlQuiz(safetyState.active)}')"><i class="fas fa-redo"></i> Retake Test</button>`}
        </div>`;
    window.scrollTo(0, 0);
}

window.loadSafetyPage = loadSafetyPage;
window.startSafetyQuiz = startSafetyQuiz;

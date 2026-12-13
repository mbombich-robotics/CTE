// Teacher Portal - Dashboard for viewing student portfolios
// Tracks: HS AE&R (hsaer), 8th Grade AE&R (8aer), Design & Build Lab (dbl)

// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
    // App version - update when deploying changes
    VERSION: 'v2.9.91',

    // Google OAuth Client ID (same as student portals)
    GOOGLE_CLIENT_ID: '1002661691088-8g0dskdehhmgc8jigbua15l3ih7td4ka.apps.googleusercontent.com',

    // Teacher email(s) - add your email here
    TEACHER_EMAILS: [
        'mbombich@vicksburgschools.org',
        // Add more teacher emails as needed
    ],

    // Course configurations
    COURSES: {
        hsaer: {
            name: 'HS Applied Engineering & Robotics',
            apiUrl: 'https://script.google.com/macros/s/AKfycbxKkugJxRzBOUzSF52btnOa8PmE_B87Fi0vJSA8s-L179KWlA71jUgUhjdUMzNomRgE/exec',
            currentAppVersion: 'v2.14.78',
            hasTeams: false,
            totalPoints: 755,
            deliverablePoints: {
                0: 20, 10: 10, 11: 28,
                21: 20, 22: 20, 23: 20, 24: 20, 25: 20, 26: 20, 27: 20, 28: 10,
                31: 50,
                41: 50, 42: 50, 43: 50, 44: 50, 52: 75,
                147: 20,   // A4.7–4.8 Drive Straight + Driving Course
                71: 25, 72: 30,
                86: 30, 87: 30, 88: 25,
                55: 50, 53: 100, 54: 50,
                91: 25, 92: 20, 93: 50,
                1: 50, 2: 75, 3: 40, 4: 50, 5: 75, 6: 50, 7: 50, 8: 50, 9: 75
            },
            deliverableWeeks: { 8: 10, 9: 11 },
            quizzes: [
                { id: 'edp_quiz',   name: 'EDP Quiz',   questionCount: 12, maxPoints: 24 },
                { id: 'cad_quiz',   name: 'CAD Quiz',   questionCount: 10, maxPoints: 10, practicalId: 28 }
            ]
        },
        '8aer': {
            name: '8th Grade Applied Engineering & Robotics',
            apiUrl: 'https://script.google.com/macros/s/AKfycbz9JkbfmqlgDdcpCBSIiEifnTu6HK1Q1-KJi0KYdB16u-UnLVZZdxeDPqeHQErrvE-y/exec',
            currentAppVersion: 'v2.14.78',
            hasTeams: false,
            totalPoints: 755,        // TODO: update when pacing is finalized
            deliverablePoints: {
                0: 20, 10: 10, 11: 24,
                21: 20, 22: 20, 28: 10,
                31: 50,
                89: 20, 90: 25, 94: 25, 95: 30, 96: 40,
                147: 20,   // A4.7–4.8 Drive Straight + Driving Course
                81: 25, 82: 25, 83: 20, 84: 25, 85: 20,
                1: 50, 2: 75, 3: 40, 4: 50, 5: 75, 6: 50, 7: 50, 8: 50, 9: 75
            },
            deliverableWeeks: { 8: 10, 9: 11 },
            quizzes: [
                { id: 'edp_quiz',   name: 'EDP Quiz',   questionCount: 12, maxPoints: 24 },
                { id: 'cad_quiz',   name: 'CAD Quiz',   questionCount: 10, maxPoints: 10, practicalId: 28 }
            ]
        },
        dbl: {
            name: 'Design & Build Lab',
            apiUrl: 'https://script.google.com/macros/s/AKfycbxdoDufO0qoot1SekT6O8l8pPCCQLcOY49vxnb0SnNqd4ebtrRYgOyb-LLmk0-Tj-BCfw/exec',
            currentAppVersion: 'v2.14.78',
            hasTeams: false,
            totalPoints: 0,          // TODO: update when D&B Lab grading is defined
            deliverablePoints: {
                0: 20, 10: 10, 11: 28,
                421: 20, 422: 20, 423: 20, 424: 4, 425: 10, 426: 10, 427: 20, 428: 20,
                480: 10,  // P2 total = 40: 480 + 482 + 483 + 484
                431: 50,
                471: 40, 472: 20,
                481: 30, 482: 10, 483: 10, 484: 10,
                491: 20, 492: 20, 493: 25, 494: 50,
                501: 20, 502: 25, 503: 50,
                511: 20, 512: 25, 513: 75,
                521: 20, 522: 25, 523: 20, 524: 50, 525: 100
            },
            deliverableWeeks: {},
            quizzes: [
                { id: 'edp_quiz',   name: 'EDP Quiz',   questionCount: 12, maxPoints: 24 },
                { id: 'cad_quiz',   name: 'CAD Quiz',   questionCount: 10, maxPoints: 10, practicalId: 426 }
            ]
        }
    },

    // Semester start date
    SEMESTER_START: new Date('2026-08-31'),

    // First day of each marking period (day after Records Day). Reminder emails only list
    // work from the current marking period; earlier work can't be made up.
    MARKING_PERIOD_STARTS: ['2026-08-31', '2026-11-02', '2027-01-25'],

    // Shared secret for writing config to the backend (must match TEACHER_TOKEN in both Apps Scripts)
    TEACHER_TOKEN: 'rp-portal-teach-2026'
};

// ============================================
// TRACK DELIVERABLES
// ============================================
const TRACK_DELIVERABLES = {
    // ── HS AE&R ─────────────────────────────────────────────────────────
    hsaer: [
        // Unit 1: Orientation
        { id: 10, label: 'D1.0 — Signed Syllabus & Safety Contract',    week: 1  },
        { id: 11, label: 'D1.1 — Design Brief',                         week: 1  },
        // Unit 2: Component deliverables (Google Doc template)
        { id: 21, label: 'D2.1 — C1: Wheel Hub',                        week: 4  },
        { id: 22, label: 'D2.2 — C2: Wheel Hub Cap',                    week: 7  },
        { id: 23, label: 'D2.3 — C3: Motor Sleeve Mount',               week: 9  },
        { id: 25, label: 'D2.4 — C5: Omni Wheel Mount',                 week: 11 },
        { id: 26, label: 'D2.5 — C6: IR Sensor Mount',                  week: 12 },
        { id: 27, label: 'D2.6 — C7: Ultrasonic Sensor Mount',          week: 12 },
        { id: 24, label: 'D2.7 — C4: Robot Deck (Final)',               week: 14 },
        { id: 28, label: 'CAD Quiz Practical — Motor L-Bracket',        week: 8  },
        // Unit 3: Shop Safety
        { id: 31, label: 'D3.1 — Tool Safety Certifications',           week: 10 },
        // Unit 4: Programming & sensors
        { id: 147, label: 'A4.7–4.8 — Drive Straight + Driving Course',             week: 16 },
        { id: 41, label: 'D4.1 — Programming Basics: Lessons 4.1–4.3', week: 13 },
        { id: 42, label: 'D4.2 — Programming Basics: Lessons 4.4–4.6', week: 15 },
        { id: 43, label: 'D4.3 — IMU Navigation',                      week: 18 },
        { id: 44, label: 'D4.4 — Ultrasonic: Obstacle & Wall Following', week: 21 },
        { id: 52, label: 'D4.5 — Line Following Practical',             week: 23 },
        // Unit 5: AI & ML
        { id: 54, label: 'D5.1 — Teachable Machine Project',           week: 24 },
        // Unit 6: Career Readiness
        { id:  0, label: 'D6.1 — Career Ready Practices',              week: null },
        // Unit 7: Electrical Systems
        { id: 71, label: 'D7.1 — Multimeter Lab',                      week: 25 },
        { id: 72, label: 'D7.2 — LED Circuit: Schematic + Build + Calculations', week: 26 },
        // Unit 8: Mechanisms
        { id: 86, label: 'D8.1 — Simple Machines + Pulleys: IMA Calculations', week: 28 },
        { id: 87, label: 'D8.2 — Tug of War: Design + Results + Reflection',   week: 29 },
        { id: 88, label: 'D8.3 — Fix Fran\'s Farm: Problem + Pitch',           week: 30 },
        { id: 55, label: 'D8.4 — Servo Design Brief',                  week: 31 },
        { id: 53, label: 'D8.5 — Servo Mechanism Project',             week: 33 },
        // Unit 9: Capstone
        { id: 91, label: 'D9.1 — Capstone Design Brief',               week: 34 },
        { id: 92, label: 'D9.2 — Capstone Progress Check',             week: 36 },
        { id: 93, label: 'D9.3 — Capstone Presentation + Final Portfolio', week: 37 },
    ],
    // ── 8th Grade AE&R ──────────────────────────────────────────────────
    '8aer': [
        { id: 10, label: 'D10 — Signed Syllabus & Safety Contract', week: 1  },
        { id: 11, label: 'D11 — Design Brief',                     week: 2  },
        // Unit 2: Component deliverables
        { id: 21, label: 'D2.1 — C1: Wheel Hub',                    week: 4  },
        { id: 22, label: 'D2.2 — C2: Wheel Hub Cap',               week: 7  },
        { id: 28, label: 'CAD Quiz Practical — Motor L-Bracket',   week: 8  },
        { id: 89, label: 'D2.3 — Robot Assembly',                  week: 9  },
        // Unit 3: Safety
        { id: 31, label: 'D3.1 — Tool Safety Certifications',      week: 10 },
        // Unit 4: Programming
        { id: 147, label: 'A4.7–4.8 — Drive Straight + Driving Course',        week: 16 },
        { id: 90, label: 'D4.1 — Blink (A4.1)',                   week: 9  },
        { id: 94, label: 'D4.2 — SOS with Functions',              week: 10 },
        { id: 95, label: 'D4.3 — Robot Drives a Square',           week: 11 },
        { id: 96, label: 'D4.4 — Robot Driving Challenge',         week: 12 },
        // Unit 6: Career Readiness
        { id:  0, label: 'D6.0 — Career Ready Practices',          week: null },
        // Unit 8: Mechanisms (weeks 14–18)
        { id: 81, label: 'D8.1 — Gear Ratio Calculation Sheet',     week: 14 },
        { id: 82, label: 'D8.2 — Mechanism CAD Housing + Reflection', week: 15 },
        { id: 83, label: 'D8.3 — Holiday 3D Print',                 week: 16 },
        { id: 84, label: 'D8.4 — Pulley System — Ratio & CAD',      week: 17 },
        { id: 85, label: 'D8.5 — Mechanism Showcase — Portfolio Evidence', week: 18 },
    ],
    // ── Design & Build Lab ───────────────────────────────────────────────
    dbl: [
        { id:  10, label: 'D1.0 — Signed Syllabus & Safety Contract',     week: 1  },
        { id:  11, label: 'D1.1 — Design Brief',                           week: 2  },
        // Unit 2: CAD — Fidget Spinner (P1)
        { id: 421, label: 'D2.1 — Spinner Body CAD File',                  week: 3  },
        { id: 422, label: 'D2.2 — Doorstop Design Brief',                   week: 5  },
        { id: 423, label: 'D2.3 — Doorstop CAD Model',                     week: 6  },
        { id: 431, label: 'D3.1 — Tool Cert Card',                         week: 6  },
        { id: 424, label: 'D2.4 — Doorstop Final Documentation',           week: 8  },
        { id: 425, label: 'D2.5 — Wedge Physics Activity',                 week: 9  },
        { id: 426, label: 'CAD Quiz Practical — Doorstop Wedge',           week: 9  },
        { id: 427, label: 'D2.6 — Fusion 360 Tutorials: Soda Bottle + Phone Case', week: 11 },
        { id: 428, label: 'D2.7 — Fusion 360: Ice Cube Tray + Coat Hanger',  week: 12 },
        // Unit 7: Electrical Systems
        { id: 472, label: "D7.1 — Ohm's Law & LED Circuits Activity",      week: 10 },
        { id: 471, label: 'D7.2 — Unit 7 Lab Results',                     week: 11 },
        // Project 2: Christmas Ornament / Gift
        { id: 480, label: 'P2.0 — LED Dimensions + Test Fit Log',          week: 12 },
        { id: 482, label: 'P2.1 — Scope Document',                         week: 14 },
        { id: 483, label: 'P2.2 — F360 Model + Bambu Studio Screenshot',  week: 14 },
        { id: 484, label: 'P2.3 — Finished Ornament',                      week: 15 },
        // Project 3: LED Sign / Wall Art
        { id: 491, label: 'P3.1 — P3 Design Brief',                        week: 17 },
        { id: 492, label: 'P3.2 — Design File Approved',                   week: 18 },
        { id: 493, label: 'P3.3 — Wired LED Strip Demo',                   week: 20 },
        { id: 494, label: 'P3.4 — Completed Sign + Portfolio Photo',       week: 21 },
        // Project 4: Silicone Mold Making
        { id: 501, label: 'P4.1 — Design Brief + Partner Review',          week: 22 },
        { id: 502, label: 'P4.2 — F360 Model + Cavity Volume Screenshot',  week: 23 },
        { id: 503, label: 'P4.3 — Mold + Cast Product + Reflection',       week: 25 },
        // Unit 8: Mechanisms
        { id: 481, label: 'D8.1 — Fix Fran\'s Farm',                       week: 29 },
        // Project 5: Useless Box
        { id: 511, label: 'P5.1 — Design Brief + Concept Sketch',          week: 30 },
        { id: 512, label: 'P5.2 — CAD Files Approved',                     week: 31 },
        { id: 513, label: 'P5.3 — Working Useless Box + Portfolio Photo',  week: 32 },
        // Project 6: Capstone
        { id: 521, label: 'P6.1 — Project Idea Pitch',                     week: 33 },
        { id: 522, label: 'P6.2 — Design Brief + CAD Approved',            week: 34 },
        { id: 523, label: 'P6.3 — Progress Check',                         week: 35 },
        { id: 524, label: 'P6.4 — Capstone Complete',                      week: 36 },
        { id: 525, label: 'P6.5 — Capstone Presentation + Final Portfolio', week: 37 },
        // Career Readiness
        { id:   0, label: 'D6.0 — Career Ready Practices',                 week: null },
    ],
};

// ============================================
// GRADING RUBRICS
// ============================================
const RUBRICS = {
    hsaer: {
        4: {
            categories: [
                { name: 'Customized CAD Model', points: 20 },
                { name: 'CAD Assembly Screenshot', points: 15 },
                { name: 'Sweep Code', points: 15 }
            ]
        }
    },
    frc: {
        4: {
            categories: [
                { name: 'Pugh Matrix', points: 25 },
                { name: 'Justification', points: 15 },
                { name: 'Personal Contribution', points: 10 }
            ]
        }
    }
};

// Criteria for component-design googleDoc deliverables (D21, D22, D421, D423)
const COMPONENT_BATCH_CRITERIA = [
    { id: 'key_dimensions',  label: 'Key Dimensions',  max: 4 },
    { id: 'version_log',     label: 'Version Log',     max: 4 },
    { id: 'iteration_logic', label: 'Iteration Logic', max: 4 },
    { id: 'cad_evidence',    label: 'CAD Evidence',    max: 4 },
    { id: 'reflection',      label: 'Reflection',      max: 4 },
];

// Deliverable IDs that support Batch AI Grade and the per-student "Re-grade with AI" button.
// CAD Quiz practicals (28, 426) are left out: Verify Work grades them before the student submits.
const DOC_GRADABLE_IDS = new Set([11, 21, 22, 23, 147, 421, 422, 423, 424, 425, 480, 482, 483, 484]);

// Criteria definitions for Design Brief AI grading
const BRIEF_CRITERIA = {
    0: [
        { id: 'cr_career',    label: 'Career Interest & Class Connection', max: 4 },
        { id: 'cr_education', label: 'Education / Training Path',          max: 4 },
        { id: 'cr_financial', label: 'Financial Literacy',                 max: 4 },
        { id: 'cr_goal',      label: 'Financial Goal Specificity',         max: 4 },
        { id: 'cr_skills',    label: 'Career Ready Skills',                max: 4 },
    ],
    8: [
        { id: 's1_purpose',      label: 'S1 — Purpose & Context',    max: 3 },
        { id: 's1_goals',        label: 'S1 — Learning Goals',        max: 3 },
        { id: 's2_completeness', label: 'S2 — BOM Completeness',      max: 4 },
        { id: 's2_links',        label: 'S2 — Datasheet Links',       max: 4 },
        { id: 's3_pins',         label: 'S3 — Pin Table',             max: 5 },
        { id: 's3_diagram',      label: 'S3 — Diagram / Photo',       max: 3 },
        { id: 's4_pwm',          label: 'S4 — PWM Explanation',       max: 6 },
        { id: 's4_adc',          label: 'S4 — ADC Explanation',       max: 6 },
        { id: 's4_additional',   label: 'S4 — Additional Concept',    max: 6 },
        { id: 's8_prompts',      label: 'S8 — AI Log: Prompts',       max: 5 },
        { id: 's8_reflection',   label: 'S8 — AI Log: Reflection',    max: 5 },
    ],
    9: [
        { id: 's5_flowchart',    label: 'S5 — Flowchart/Pseudocode',  max: 4 },
        { id: 's5_clarity',      label: 'S5 — Clarity',               max: 2 },
        { id: 's6_annotations',  label: 'S6 — Annotation Quality',    max: 5 },
        { id: 's6_accuracy',     label: 'S6 — Code Accuracy',         max: 3 },
        { id: 's7_table',        label: 'S7 — Testing Data Table',    max: 3 },
        { id: 's7_analysis',     label: 'S7 — Analysis',              max: 2 },
        { id: 's9_challenges',   label: 'S9 — Challenges',            max: 3 },
        { id: 's9_solutions',    label: 'S9 — Solutions',             max: 3 },
    ],
    // D1.1 Design Brief — 7 criteria × 4 pts = 28 pts
    // design_statement (§5) is not graded for 8AER — mark skipFor8AER: true
    11: [
        { id: 'problem_id',            label: '§1 — Client / End User',       max: 4 },
        { id: 'problem_statement',     label: '§2 — Problem Statement',        max: 4 },
        { id: 'criteria_completeness', label: '§3 — Criteria Completeness',    max: 4 },
        { id: 'criteria_quality',      label: '§3 — Criteria Quality',         max: 4 },
        { id: 'constraints',           label: '§4 — Constraints',              max: 4 },
        { id: 'design_statement',      label: '§5 — Design Statement',         max: 4, skipFor8AER: true },
        { id: 'decision_matrix',       label: '§7 — Decision Matrix',          max: 4 },
    ],
    // Component Design deliverables — 5 criteria × 4 pts = 20 pts
    21:  COMPONENT_BATCH_CRITERIA,   // AER D2.1 — Wheel Hub
    22:  COMPONENT_BATCH_CRITERIA,   // AER D2.2 — Wheel Hub Cap
    23:  COMPONENT_BATCH_CRITERIA,   // AER D2.3 — Motor Sleeve Mount
    421: COMPONENT_BATCH_CRITERIA,   // DBL D2.1 — Spinner Body
    423: COMPONENT_BATCH_CRITERIA,   // DBL D2.3 — Doorstop CAD Model
    // 422 (DBL Doorstop Design Brief) resolves to BRIEF_CRITERIA[11] at runtime
    // DBL D2.4: Doorstop Final Documentation — binary completeness check (4 × 1 pt = 4 pts)
    424: [
        { id: 'settings_complete', label: 'Print Settings (all 7 fields)', max: 1 },
        { id: 'photo_attached',    label: 'Photo of Finished Doorstop',    max: 1 },
        { id: 'does_it_work',      label: '"Does It Work?" Answered',       max: 1 },
        { id: 'post_processing',   label: 'Post-Processing Notes',          max: 1 },
    ],
    // DBL P2.0: LED Dimensions + Test Fit Log — completeness check (2 × 5 pts = 10 pts)
    480: [
        { id: 'shroud_od', label: 'LED Shroud OD',          max: 5 },
        { id: 'fitter_id', label: 'Test Fitter ID / Offset (each iteration)', max: 5 },
    ],
    // DBL P2.1: Scope Document — scope, design intent, recipient (4 + 3 + 3 = 10 pts)
    482: [
        { id: 'scope',         label: 'Scope',         max: 4 },
        { id: 'design_intent', label: 'Design Intent', max: 3 },
        { id: 'recipient',     label: 'Recipient',     max: 3 },
    ],
    // HS AER + 8AER A4.7–4.8: Drive Straight + Driving Course — 5 criteria × 4 pts = 20 pts
    147: [
        { id: 'math',       label: 'Math (straight + turn)',          max: 4 },
        { id: 'run25',      label: '25-Foot Run',                     max: 4 },
        { id: 'spin_test',  label: 'Spin Test (TURN_FIX)',            max: 4 },
        { id: 'code_defs',  label: 'Code: drive + turn functions',    max: 4 },
        { id: 'code_calls', label: 'Code: calls for my course part',  max: 4 },
    ],
    // DBL P2.2 / P2.3 — image count only, no AI judging (backend IMAGE_COUNT_GRADING)
    483: [ { id: 'screenshots', label: 'Screenshots (5 pts each, F360 + Bambu)', max: 10 } ],
    484: [ { id: 'photo',       label: 'Photo of Finished Piece',                max: 10 } ],
    // CAD Quiz Practicals — screenshot check, pass/fail (2 × 5 pts = 10 pts)
    426: [   // DBL: Doorstop Wedge
        { id: 'iso_view',           label: 'Isometric View',           max: 5 },
        { id: 'sketch_constrained', label: 'Fully Constrained Sketch', max: 5 },
    ],
    28: [    // HS AER + 8AER: Motor L-Bracket
        { id: 'iso_view',           label: 'Isometric View',           max: 5 },
        { id: 'sketch_constrained', label: 'Fully Constrained Sketch', max: 5 },
    ],
    // DBL D2.5: Wedge Physics Activity — math + reflection (5 × 2 pts = 10 pts)
    425: [
        { id: 'geometry_ma',       label: 'Geometry + MA Calculation',     max: 2 },
        { id: 'force_conversion',  label: 'Force Conversion (N_floor)',     max: 2 },
        { id: 'self_locking',      label: 'Self-Locking Check',            max: 2 },
        { id: 'reflection_design', label: 'Q1 — Design Reflection',        max: 2 },
        { id: 'q2_analysis',       label: 'Q2 — Max Angle Analysis',       max: 2 },
    ],
};

function escHtml(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// manualTitle: set when grading work that was never turned in (creates the sheet row).
function renderGradeSection(courseKey, deliverableId, maxPoints, existingGrade, existingFeedback, email, manualTitle = '') {
    const rubric = RUBRICS[courseKey]?.[deliverableId];
    const manualAttrs = manualTitle ? ` data-manual="1" data-title="${escHtml(manualTitle)}"` : '';
    const gradeInputHtml = `
        <input type="number" class="grade-input" data-type="deliverable" data-id="${deliverableId}" data-email="${email}"${manualAttrs}
               value="${existingGrade}" min="0" max="${maxPoints}" step="1"
               style="width: 60px; padding: 4px 8px; border: 1px solid var(--gray-300); border-radius: 4px;">
        <span style="color: var(--gray-500); font-size: 12px;">/ ${maxPoints} pts</span>`;

    const feedbackHtml = `
        <textarea class="feedback-input" data-type="deliverable" data-id="${deliverableId}" data-email="${email}"
                  placeholder="Feedback for student..."
                  style="width: 100%; padding: 8px; border: 1px solid var(--gray-300); border-radius: 4px; font-size: 13px; resize: vertical; min-height: 60px;">${escHtml(existingFeedback)}</textarea>`;

    if (!rubric) {
        return `
            <div class="grade-section" style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--gray-200);">
                <div style="display: flex; gap: 12px; align-items: center; margin-bottom: 8px;">
                    <label style="font-size: 13px; font-weight: 500;">${manualTitle ? 'Grade without a submission:' : 'Grade:'}</label>
                    ${gradeInputHtml}
                </div>
                ${feedbackHtml}
            </div>`;
    }

    const uid = `rubric-${courseKey}-${deliverableId}-${email.replace(/[^a-z0-9]/gi, '')}`;
    const categoryRows = rubric.categories.map((cat, i) => `
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 6px;">
            <span style="flex: 1; font-size: 13px;">${cat.name}</span>
            <input type="number" class="rubric-cat-input" data-uid="${uid}" min="0" max="${cat.points}" step="1"
                   placeholder="—"
                   style="width: 50px; padding: 3px 6px; border: 1px solid var(--gray-300); border-radius: 4px; text-align: center; font-size: 13px;"
                   oninput="tallyRubric('${uid}', ${deliverableId}, '${email}')">
            <span style="font-size: 12px; color: var(--gray-500); width: 45px;">/ ${cat.points}</span>
        </div>
    `).join('');

    return `
        <div class="grade-section" style="margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--gray-200);">
            <div style="margin-bottom: 10px;">
                <div style="font-size: 13px; font-weight: 500; margin-bottom: 8px; color: var(--gray-600);">Rubric Worksheet:</div>
                ${categoryRows}
                <div style="display: flex; align-items: center; gap: 8px; padding-top: 8px; border-top: 1px solid var(--gray-200); margin-top: 4px;">
                    <span style="flex: 1; font-size: 13px; font-weight: 600;">Total</span>
                    ${gradeInputHtml}
                </div>
            </div>
            ${feedbackHtml}
        </div>`;
}

function tallyRubric(uid, deliverableId, email) {
    const inputs = document.querySelectorAll(`.rubric-cat-input[data-uid="${uid}"]`);
    let total = 0;
    inputs.forEach(inp => { total += parseInt(inp.value) || 0; });
    const gradeInput = document.querySelector(`.grade-input[data-type="deliverable"][data-id="${deliverableId}"][data-email="${email}"]`);
    if (gradeInput) gradeInput.value = total;
}

// ============================================
// WEEK SETTINGS (localStorage)
// ============================================
let weekSettings = {
    hsaer: { skipDeliverables: [], quizEnabled: false, quizKey: 'edp_quiz', deliverableDueDates: {} },
    '8aer':     { skipDeliverables: [], quizEnabled: false, quizKey: 'edp_quiz', deliverableDueDates: {} },
    dbl:      { skipDeliverables: [], quizEnabled: false, quizKey: 'edp_quiz', deliverableDueDates: {} },
    currentWeekOverride: null
};

function loadWeekSettings() {
    try {
        const saved = localStorage.getItem('teacherPortalWeekSettings');
        if (saved) {
            const parsed = JSON.parse(saved);
            weekSettings = { ...weekSettings, ...parsed };
            weekSettings.hsaer = { skipDeliverables: [], quizEnabled: false, quizKey: 'edp_quiz', deliverableDueDates: {}, ...parsed.hsaer };
            weekSettings['8aer']     = { skipDeliverables: [], quizEnabled: false, quizKey: 'edp_quiz', deliverableDueDates: {}, ...parsed['8aer'] };
            weekSettings.dbl      = { skipDeliverables: [], quizEnabled: false, quizKey: 'edp_quiz', deliverableDueDates: {}, ...parsed.dbl };
        }
    } catch(e) {}
}

function saveWeekSettings() {
    localStorage.setItem('teacherPortalWeekSettings', JSON.stringify(weekSettings));
}

function isDeliverableRequired(courseId, deliverableId) {
    return !(weekSettings[courseId]?.skipDeliverables || []).includes(deliverableId);
}

// No Count (accommodations): per-student excused deliverables, stored by the backend.
// Excused work leaves the Behind count, reminder emails and grade-report totals.
function isNoCount(email, deliverableId) {
    const ids = state.rawData?.noCount?.[String(email || '').toLowerCase().trim()] || [];
    return ids.map(Number).includes(Number(deliverableId));
}

async function setNoCount(email, deliverableId, noCount) {
    const course = CONFIG.COURSES?.[state.activeCourse];
    const label = (TRACK_DELIVERABLES[state.activeCourse] || []).find(d => d.id === deliverableId)?.label || ('Deliverable ' + deliverableId);
    const name = state.students.find(s => s.email === email)?.name || email;
    if (noCount && !confirm(`No Count "${label}" for ${name}?\n\nIt won't count as missing, won't be in reminder emails, and won't count toward their grade.`)) return;
    try {
        const res = await fetch(course.apiUrl, {
            method: 'POST',
            body: JSON.stringify({ action: 'setNoCount', token: CONFIG.TEACHER_TOKEN, email, deliverableId, noCount })
        });
        const data = await res.json();
        if (!data.success) {
            showToast('No Count failed: ' + (data.error || 'update the Apps Script to v2.14.99'), 'error', 6000);
            return;
        }
        if (!state.rawData.noCount) state.rawData.noCount = {};
        state.rawData.noCount[String(email).toLowerCase().trim()] = data.ids;
        processStudentData();
        applyFilters();
        if (document.getElementById('gradeEntryModal')?.classList.contains('active'))  refreshGradeView();
        if (document.getElementById('gradeReportModal')?.classList.contains('active')) updateGradeReport();
        if (document.getElementById('studentModal')?.classList.contains('active') && state.detailEmail) openStudentDetail(state.detailEmail);
        showToast(noCount ? `No Count: ${label} for ${name}` : `${label} counts again for ${name}`, 'success');
    } catch (err) {
        showToast('No Count error: ' + (err.message || err), 'error', 5000);
    }
}

function noCountButtonHtml(email, deliverableId) {
    const on = isNoCount(email, deliverableId);
    return `<button onclick="setNoCount('${email.replace(/'/g, "\\'")}', ${deliverableId}, ${!on})"
                style="padding:4px 10px; background:${on ? 'var(--gray-100)' : 'transparent'}; border:1px solid var(--gray-400); border-radius:4px; cursor:pointer; font-size:11px; color:var(--gray-700); display:inline-flex; align-items:center; gap:5px; white-space:nowrap;">
                <i class="fas ${on ? 'fa-undo' : 'fa-ban'}"></i> ${on ? 'Undo No Count' : 'No Count'}
            </button>`;
}

const NO_COUNT_BADGE = '<span class="status-badge" style="background:var(--gray-100); color:var(--gray-600); border:1px solid var(--gray-300);">No Count</span>';

// Every required deliverable whose deadline has passed. Deadline = the due date in
// schedule-data.json when there is one (active course only), otherwise Friday 3 PM
// of the deliverable's week (only for weeks up to the current week). Drives both the
// "done/due" count and the Behind badge, so the two always agree.
function dueDeliverablesSoFar(courseId) {
    const now = new Date();
    return (TRACK_DELIVERABLES[courseId] || []).filter(d => {
        if (!isDeliverableRequired(courseId, d.id)) return false;
        const dueDates = courseId === state.activeCourse ? (state.deliverableDueDates || {}) : {};
        if (!dueDates[d.id] && (d.week == null || d.week > state.currentWeek)) return false;   // no week (e.g. D6.0) = not scheduled yet
        const deadline = deliverableDeadline(courseId, d);
        return deadline != null && now > deadline;
    });
}

// Deadline of a deliverable: schedule-data.json due date (active course) or Friday 3 PM of its week.
function deliverableDeadline(courseId, d) {
    const dueDates = courseId === state.activeCourse ? (state.deliverableDueDates || {}) : {};
    if (dueDates[d.id]) return new Date(dueDates[d.id]);
    if (d.week == null) return null;
    const start = CONFIG.SEMESTER_START;   // parsed as UTC midnight; rebuild as a local date
    return new Date(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + (d.week - 1) * 7 + 4, 15, 0, 0);
}

// Local midnight on the first day of the current marking period.
function currentMarkingPeriodStart() {
    const now = new Date();
    let start = null;
    CONFIG.MARKING_PERIOD_STARTS.forEach(iso => {
        const [y, m, day] = iso.split('-').map(Number);
        const d = new Date(y, m - 1, day);
        if (d <= now) start = d;
    });
    return start;
}

// Returns the first deliverable record due in a given week for a course (or null).
// Still used by the all-classes overview; student status uses dueDeliverablesSoFar().
function deliverableForWeek(courseId, week) {
    return (TRACK_DELIVERABLES[courseId] || []).find(d => d.week === week) ?? null;
}

// Builds { portfolioId: isoDateString } from schedule-data.json for the active course.
// For 8aer, picks g1 (fall) or g2 (spring) based on today's date.
function buildDueDateMap(schedData, courseKey) {
    const tracks = schedData?.tracks;
    if (!tracks) return {};
    let weeks;
    if (courseKey === '8aer') {
        const isSpring = new Date() >= new Date('2027-01-01');
        weeks = isSpring ? tracks['8aer']?.g2?.weeks : tracks['8aer']?.g1?.weeks;
    } else {
        weeks = tracks[courseKey]?.weeks;
    }
    if (!weeks) return {};
    const map = {};
    weeks.forEach(w => {
        const d = w.deliverable;
        if (d?.portfolioId != null && d.dueDate) map[d.portfolioId] = d.dueDate;
    });
    return map;
}

// Returns whole days late for a submission, or 0 if on time / no timestamp.
// Uses the explicit due date from backend config when set; falls back to
// Friday 3pm of the deliverable's assigned week.
function daysLate(submittedAtStr, deliverableId, courseId) {
    if (!submittedAtStr) return 0;
    const submittedAt = new Date(submittedAtStr);
    if (isNaN(submittedAt)) return 0;

    let deadline;
    const explicit = state.deliverableDueDates?.[deliverableId] || state.deliverableDueDates?.[String(deliverableId)];
    if (explicit) {
        deadline = new Date(explicit);
    } else {
        const delRecord = (TRACK_DELIVERABLES[courseId || state.activeCourse] || []).find(d => d.id === deliverableId);
        if (!delRecord || !delRecord.week) return 0;
        deadline = new Date(CONFIG.SEMESTER_START);
        deadline.setDate(deadline.getDate() + (delRecord.week - 1) * 7 + 4); // Friday of that week
        deadline.setHours(15, 0, 0, 0);
    }

    if (isNaN(deadline)) return 0;
    const msDiff = submittedAt - deadline;
    return msDiff > 0 ? Math.floor(msDiff / (1000 * 60 * 60 * 24)) : 0;
}

// ============================================
// APPLICATION STATE
// ============================================
let state = {
    teacherEmail: null,
    activeCourse: '8aer',
    rawData: null,        // Raw data from API
    students: [],         // Processed student list
    filters: {
        period: 'all',
        team: 'all',
        search: '',
        sort: 'behind'
    },
    currentWeek: 1,
    deliverableDueDates: {}  // { [deliverableId]: ISO date string } from backend config
};

// Grade Entry view mode: 'cards' (default scrollable review) | 'table' (bulk table)
let gradeViewMode = 'cards';
// Debounce timers for auto-save per student email
let autoSaveTimers = {};

// ============================================
// INITIALIZATION
// ============================================
window.onload = function() {
    try {
        // Display app version (header and sign-in screen)
        const versionEl = document.getElementById('appVersion');
        if (versionEl) versionEl.textContent = CONFIG.VERSION;
        const signinVersionEl = document.getElementById('signinVersion');
        if (signinVersionEl) signinVersionEl.textContent = CONFIG.VERSION;

        loadWeekSettings();
        calculateCurrentWeek();
        initEventListeners();

        // Wait for Google Identity Services to load
        console.log('Teacher Portal: Waiting for Google Sign-In...');
        waitForGoogleSignIn();
    } catch (error) {
        console.error('Teacher Portal initialization error:', error);
    }
};

let googleRetryCount = 0;
const MAX_GOOGLE_RETRIES = 50; // 5 seconds max

function waitForGoogleSignIn() {
    if (typeof google !== 'undefined' && google.accounts && google.accounts.id) {
        console.log('Teacher Portal: Google loaded, initializing sign-in...');
        initGoogleSignIn();
    } else if (googleRetryCount < MAX_GOOGLE_RETRIES) {
        googleRetryCount++;
        if (googleRetryCount % 10 === 0) {
            console.log('Teacher Portal: Still waiting for Google... attempt', googleRetryCount);
        }
        setTimeout(waitForGoogleSignIn, 100);
    } else {
        // Show error message after timeout
        console.error('Google Identity Services failed to load after 5 seconds');
        console.log('google object:', typeof google, google);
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
    }
}

function calculateCurrentWeek() {
    const now = new Date();
    const diffTime = now - CONFIG.SEMESTER_START;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffWeeks = Math.floor(diffDays / 7) + 1;
    state.currentWeek = Math.min(Math.max(1, diffWeeks), 38);
    if (weekSettings.currentWeekOverride !== null) {
        state.currentWeek = weekSettings.currentWeekOverride;
    }
}

function initGoogleSignIn() {
    google.accounts.id.initialize({
        client_id: CONFIG.GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse
    });

    google.accounts.id.renderButton(
        document.getElementById('googleSignInBtn'),
        { theme: 'outline', size: 'large', width: 280, text: 'signin_with' }
    );
}

function initEventListeners() {
    // Course tabs
    document.querySelectorAll('.course-tab').forEach(tab => {
        tab.addEventListener('click', () => switchCourse(tab.dataset.course));
    });

    // Filters
    document.getElementById('periodFilter').addEventListener('change', applyFilters);
    document.getElementById('teamFilter').addEventListener('change', applyFilters);
    document.getElementById('searchInput').addEventListener('input', debounce(applyFilters, 300));
    document.getElementById('sortOrder').addEventListener('change', applyFilters);

    // Export
    document.getElementById('exportBtn').addEventListener('click', exportCSV);

    // Modal
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('studentModal').addEventListener('click', (e) => {
        if (e.target.id === 'studentModal') closeModal();
    });

    // Detail tabs
    document.querySelectorAll('.detail-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.detail-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.detail-panel').forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(tab.dataset.panel + 'Panel').classList.add('active');
        });
    });

    // Sign out
    document.getElementById('signOutBtn').addEventListener('click', signOut);

    // Leaderboard
    document.getElementById('leaderboardBtn').addEventListener('click', openLeaderboard);
    document.getElementById('leaderboardModal').addEventListener('click', (e) => {
        if (e.target.id === 'leaderboardModal') closeLeaderboard();
    });

    // Grade entry
    initGradeEntry();
}

// ============================================
// AUTHENTICATION
// ============================================
function handleCredentialResponse(response) {
    const payload = decodeJwtPayload(response.credential);
    const email = payload.email;

    if (!isTeacher(email)) {
        document.getElementById('accessDenied').style.display = 'block';
        return;
    }

    state.teacherEmail = email;
    document.getElementById('teacherEmail').textContent = email;
    document.getElementById('signOutBtn').style.display = 'inline-flex';
    document.getElementById('signinModal').classList.add('hidden');

    loadCourseData();
}

function decodeJwtPayload(token) {
    const base64 = token.split('.')[1];
    const jsonPayload = decodeURIComponent(
        atob(base64).split('').map(c =>
            '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
        ).join('')
    );
    return JSON.parse(jsonPayload);
}

function isTeacher(email) {
    return CONFIG.TEACHER_EMAILS.some(te =>
        te.toLowerCase() === email.toLowerCase()
    );
}

function signOut() {
    google.accounts.id.revoke(state.teacherEmail, () => {
        state.teacherEmail = null;
        state.rawData = null;
        state.students = [];
        document.getElementById('signinModal').classList.remove('hidden');
        document.getElementById('signOutBtn').style.display = 'none';
        document.getElementById('accessDenied').style.display = 'none';
    });
}

// ============================================
// COURSE SWITCHING
// ============================================
function switchCourse(courseId) {
    state.activeCourse = courseId;
    state.rawData = null;
    state.students = [];

    // Update tabs
    document.querySelectorAll('.course-tab').forEach(tab => {
        tab.classList.toggle('active', tab.dataset.course === courseId);
    });

    // Show/hide team filter
    const course = CONFIG.COURSES[courseId];
    document.getElementById('teamFilterContainer').style.display = course.hasTeams ? 'flex' : 'none';
    document.getElementById('teamHeader').style.display = course.hasTeams ? '' : 'none';

    // Reset filters
    state.filters = { period: 'all', team: 'all', search: '', sort: 'behind' };
    document.getElementById('periodFilter').value = 'all';
    document.getElementById('teamFilter').value = 'all';
    document.getElementById('searchInput').value = '';

    loadCourseData();
}

// ============================================
// DATA LOADING
// ============================================
async function loadCourseData() {
    const course = CONFIG.COURSES[state.activeCourse];
    const tbody = document.getElementById('studentTableBody');

    tbody.innerHTML = `
        <tr>
            <td colspan="8" class="loading">
                <i class="fas fa-spinner fa-spin"></i>
                <p>Loading ${course.name} data...</p>
            </td>
        </tr>
    `;

    const controller = new AbortController();
    const fetchTimeout = setTimeout(() => controller.abort(), 60000); // 60-second hard timeout

    try {
        const [response, scheduleResponse] = await Promise.all([
            fetch(course.apiUrl + '?action=all&_t=' + Date.now(), { signal: controller.signal }),
            fetch('https://mbombich-robotics.github.io/CTE/schedule-data.json?_t=' + Date.now()).catch(() => null)
        ]);
        clearTimeout(fetchTimeout);
        state.rawData = await response.json();
        if (scheduleResponse?.ok) {
            const sched = await scheduleResponse.json().catch(() => ({}));
            state.deliverableDueDates = buildDueDateMap(sched, state.activeCourse);
        }
        processStudentData();
        applyFilters();
        return true;
    } catch (error) {
        clearTimeout(fetchTimeout);
        const isTimeout = error.name === 'AbortError';
        console.error('Failed to load data:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <i class="fas fa-exclamation-triangle"></i>
                    <p>${isTimeout ? 'Request timed out (>60s). The backend may be overloaded — try again in a moment.' : 'Failed to load data. Please try again.'}</p>
                </td>
            </tr>
        `;
        return false;
    }
}

// Reload the current course's data in place (no page reload, so you stay signed in)
// and redraw whichever view is open.
async function refreshData() {
    const btns = document.querySelectorAll('.refresh-data-btn');
    btns.forEach(b => { b.disabled = true; b.querySelector('i')?.classList.add('fa-spin'); });

    // Let any card grade still waiting on its auto-save finish first.
    const pending = Object.keys(autoSaveTimers);
    pending.forEach(email => clearTimeout(autoSaveTimers[email]));
    if (pending.length && gradeViewMode === 'cards') {
        const assignmentId = parseInt(document.getElementById('assignmentSelect')?.value);
        await Promise.allSettled(pending.map(email =>
            saveStudentGradeInline(email, assignmentId, `ss-${email.replace(/[^a-zA-Z0-9]/g, '-')}`)));
    }
    autoSaveTimers = {};

    const studentOpen = document.getElementById('studentModal')?.classList.contains('active');
    if (await loadCourseData()) {
        if (document.getElementById('gradeEntryModal')?.classList.contains('active'))  refreshGradeView();
        if (document.getElementById('gradeReportModal')?.classList.contains('active')) updateGradeReport();
        if (studentOpen && state.detailEmail) openStudentDetail(state.detailEmail);
        showToast('Data refreshed', 'success');
    } else {
        showToast('Refresh failed — try again in a moment', 'error', 6000);
    }
    btns.forEach(b => { b.disabled = false; b.querySelector('i')?.classList.remove('fa-spin'); });
}

function processStudentData() {
    if (!state.rawData || !state.rawData.students) {
        state.students = [];
        return;
    }

    const course = CONFIG.COURSES[state.activeCourse];
    const dueList = dueDeliverablesSoFar(state.activeCourse);

    state.students = state.rawData.students.map(row => {
        const email = row[0];
        const name = row[1];
        const team = row[2] || '';
        const period = row[3] || '';
        const fullStateJson = row[8];

        // Try to parse full state JSON for draft data
        let fullState = null;
        if (fullStateJson) {
            try {
                fullState = JSON.parse(fullStateJson);
            } catch (e) {
                // JSON parse failed
            }
        }

        // Merge evidence from Evidence sheet (not stored in fullState JSON due to size)
        if (state.rawData.evidence) {
            const studentEvidence = state.rawData.evidence
                .filter(e => e[0] === email)
                .map(e => ({
                    week: e[2],
                    filename: e[3],
                    uploadedAt: e[4],
                    data: e[5] || '',
                    driveId: e[6] || '',
                    thumbnailLink: e[7] || '',
                    webViewLink: e[8] || ''
                }));
            if (!fullState) fullState = {};
            fullState.evidence = studentEvidence;
        }

        // Count deliverables
        let completedDeliverables = 0;
        let draftDeliverables = 0;
        let ungradedDeliverables = 0;

        // Track completed IDs for specific-deliverable status check below
        const completedIdSet = new Set();

        if (state.rawData.deliverables) {
            const studentDeliverables = state.rawData.deliverables.filter(
                d => d[0] === email && d[7] === 'completed'
            );
            // Deduplicate by deliverable id, preferring graded rows
            const seen = {};
            studentDeliverables.forEach(d => {
                const id = d[2];
                if (!seen[id] || (d[9] !== '' && d[9] !== null && d[9] !== undefined)) seen[id] = d;
            });
            const deduped = Object.values(seen);
            completedDeliverables = deduped.length;
            deduped.forEach(d => completedIdSet.add(Number(d[2])));
            // Count ungraded (column J = index 9 is Grade)
            ungradedDeliverables = deduped.filter(d => !d[9] && d[9] !== 0).length;
        }

        if (fullState && fullState.deliverables) {
            Object.entries(fullState.deliverables).forEach(([dId, d]) => {
                if (d.status === 'in-progress' && d.content) {
                    draftDeliverables++;
                } else if (d.status === 'completed' && d.content) {
                    // Check if this completed deliverable is missing from the sheet
                    const inSheet = state.rawData.deliverables?.some(
                        row => row[0] === email && row[2] == dId && row[7] === 'completed'
                    );
                    if (!inSheet) {
                        completedDeliverables++;
                        ungradedDeliverables++;
                        completedIdSet.add(Number(dId));
                    }
                }
            });
        }

        // Calculate points using actual grades when available
        let points = 0;
        if (state.rawData.deliverables) {
            state.rawData.deliverables
                .filter(d => d[0] === email && d[7] === 'completed' && !isNoCount(email, d[2]))
                .forEach(d => {
                    const id = d[2];
                    // Use teacher grade (column J = index 9) if available, otherwise default points
                    const grade = d[9];
                    const defaultPoints = course.deliverablePoints[id] || 0;
                    points += (grade !== '' && grade !== undefined && grade !== null) ? Number(grade) : defaultPoints;
                });
        }

        // Determine status — check whether each past-due deliverable is specifically completed.
        // Previously this compared counts (expected vs total completed), which let a student
        // appear on-track if they had SOME completed items even if the specific past-due one
        // was missing. Now we check each expected deliverable by ID.
        // Every deliverable past its deadline is checked (not just the first one in its week).
        // No Count deliverables (accommodations) are not due for this student at all.
        const myDue = dueList.filter(d => !isNoCount(email, d.id));
        const missing = myDue.filter(d => !completedIdSet.has(d.id));
        const missingTitles = missing.map(d => d.label);
        // Reminder emails skip work from earlier marking periods (it can't be made up).
        const mpStart = currentMarkingPeriodStart();
        const reminderTitles = missing
            .filter(d => { const dl = deliverableDeadline(state.activeCourse, d); return !mpStart || !dl || dl >= mpStart; })
            .map(d => d.label);
        const dueCount = myDue.length;
        const dueDone = dueCount - missing.length;
        const totalBehind = missing.length;

        let status = 'on-track';
        if (totalBehind >= 4) status = 'very-behind';
        else if (totalBehind >= 1) status = 'behind';

        const progress = course.totalPoints > 0 ? Math.round((points / course.totalPoints) * 100) : 0;

        return {
            email,
            name,
            team,
            period,
            completedDeliverables,
            dueCount,
            dueDone,
            draftDeliverables,
            ungradedDeliverables,
            ungradedTotal: ungradedDeliverables,
            points,
            progress,
            behindCount: totalBehind,
            missingTitles,
            reminderTitles,
            status,
            fullState
        };
    });

    // Sort by last name at the source so every render path inherits the order
    state.students.sort((a, b) => {
        const aLast = a.name.split(' ').pop() || a.name;
        const bLast = b.name.split(' ').pop() || b.name;
        return aLast.localeCompare(bLast);
    });
}

// ============================================
// FILTERING & RENDERING
// ============================================
function applyFilters() {
    state.filters.period = document.getElementById('periodFilter').value;
    state.filters.team = document.getElementById('teamFilter').value;
    state.filters.search = document.getElementById('searchInput').value.toLowerCase();
    state.filters.sort = document.getElementById('sortOrder').value;

    const filtered = state.students.filter(s => {
        if (state.filters.period !== 'all' && s.period !== state.filters.period) return false;
        if (state.filters.team !== 'all' && s.team !== state.filters.team) return false;
        if (state.filters.search &&
            !s.name.toLowerCase().includes(state.filters.search) &&
            !s.email.toLowerCase().includes(state.filters.search)) return false;
        return true;
    });

    const lastName = s => s.name.split(' ').pop() || s.name;
    if (state.filters.sort === 'behind') {
        filtered.sort((a, b) =>
            b.behindCount !== a.behindCount
                ? b.behindCount - a.behindCount
                : lastName(a).localeCompare(lastName(b))
        );
    } else if (state.filters.sort === 'period') {
        filtered.sort((a, b) =>
            a.period !== b.period
                ? (a.period || '').localeCompare(b.period || '')
                : lastName(a).localeCompare(lastName(b))
        );
    }
    // 'name' keeps the last-name order already applied in processStudentData

    renderStudentTable(filtered);
    updateStats(filtered);
}

function renderStudentTable(students) {
    const tbody = document.getElementById('studentTableBody');
    const course = CONFIG.COURSES[state.activeCourse];

    if (students.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="empty-state">
                    <i class="fas fa-search"></i>
                    <p>No students found matching your filters.</p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = students.map(s => `
        <tr data-email="${s.email}">
            <td>
                <div class="student-name">
                    <div class="avatar">${getInitials(s.name)}</div>
                    ${s.name}
                </div>
            </td>
            <td>${formatPeriod(s.period)}</td>
            ${course.hasTeams ? `<td>${formatTeam(s.team)}</td>` : ''}
            <td>
                <span title="${s.dueDone} of ${s.dueCount} due so far · ${s.completedDeliverables} submitted in all">${s.dueDone}/${s.dueCount}</span>
                ${s.draftDeliverables > 0 ? `<span style="color: var(--warning); font-size: 12px;"> (+${s.draftDeliverables} draft)</span>` : ''}
            </td>
            <td>${s.points}</td>
            <td>
                <div class="progress-cell">
                    <div class="mini-progress">
                        <div class="mini-progress-fill" style="width: ${s.progress}%"></div>
                    </div>
                    <span>${s.progress}%</span>
                </div>
            </td>
            <td>
                <span class="status-badge status-${s.status}">${formatStatus(s.status)}${s.behindCount > 0 ? ` (${s.behindCount})` : ''}</span>
                ${s.ungradedTotal > 0 ? `<span class="status-badge" style="background: #fef3c7; color: #92400e; margin-left: 4px;" title="${s.ungradedDeliverables} deliverable(s) need grading"><i class="fas fa-pen"></i> ${s.ungradedTotal}</span>` : ''}
                <button class="repair-btn" data-email="${s.email}" title="Repair student data (use if student's work isn't loading)" style="margin-left:6px;padding:2px 6px;border:1px solid #d1d5db;border-radius:4px;background:#fff;color:#6b7280;font-size:11px;cursor:pointer;vertical-align:middle;"><i class="fas fa-wrench"></i></button>
            </td>
        </tr>
    `).join('');

    // Add click handlers
    tbody.querySelectorAll('tr').forEach(row => {
        row.addEventListener('click', () => openStudentDetail(row.dataset.email));
    });

    // Repair buttons — stop propagation so the row click doesn't open student detail
    tbody.querySelectorAll('.repair-btn').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            try {
                if (!confirm(`Repair portfolio for ${btn.dataset.email}?\n\nThis clears their cached state and rebuilds it from the individual sheet rows. Use this only if their portfolio won't load.`)) return;
                repairStudentData(btn.dataset.email);
            } catch (err) {
                console.error('Repair click handler threw:', err);
                showToast('Repair handler error: ' + err.message, 'error', 6000);
            }
        });
    });
}

function updateStats(students) {
    const course = CONFIG.COURSES[state.activeCourse];

    document.getElementById('totalStudents').textContent = students.length;

    // Students on track (no missing deliverables)
    const onTrack = students.filter(s => s.status === 'on-track').length;
    document.getElementById('submittedThisWeek').textContent = onTrack;

    // Students behind
    const behind = students.filter(s => s.status !== 'on-track').length;
    document.getElementById('studentsBehind').textContent = behind;

    // Average progress
    const avgProgress = students.length > 0
        ? Math.round(students.reduce((sum, s) => sum + s.progress, 0) / students.length)
        : 0;
    document.getElementById('avgProgress').textContent = avgProgress + '%';
}

// ============================================
// STUDENT DETAIL MODAL
// ============================================
async function repairStudentData(email) {
    if (!email) {
        showToast('Repair: missing email', 'error', 5000);
        return;
    }

    // Look up student name from current state — but don't fail if the list isn't loaded
    const student = (state.students || []).find(s => s.email === email);
    const name = student ? student.name : email;

    // Resolve the backend URL safely — surface a clear toast if something is off
    const courseCfg = CONFIG.COURSES?.[state.activeCourse];
    if (!courseCfg || !courseCfg.apiUrl) {
        showToast(`Repair: no API URL configured for course "${state.activeCourse}"`, 'error', 6000);
        return;
    }
    const apiUrl = courseCfg.apiUrl;

    const btn = document.querySelector(`.repair-btn[data-email="${CSS.escape(email)}"]`);
    if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    }
    showToast(`Repairing ${name}…`, 'info', 3000);

    try {
        const res = await fetch(`${apiUrl}?action=repair&email=${encodeURIComponent(email)}`);
        if (!res.ok) {
            showToast(`Repair HTTP ${res.status} ${res.statusText}`, 'error', 6000);
            return;
        }
        const text = await res.text();
        let data;
        try { data = JSON.parse(text); }
        catch (e) {
            showToast(`Repair: backend returned non-JSON (${text.slice(0,80)}…)`, 'error', 7000);
            return;
        }

        if (data.success) {
            const r = data.recovered || {};
            showToast(`Repaired ${name}: recovered ${r.deliverables ?? '?'} deliverable(s), ${r.evidence ?? '?'} photo(s). Ask them to refresh.`, 'success', 7000);
        } else {
            showToast(`Repair failed for ${name}: ${data.error || 'unknown error'}`, 'error', 6000);
        }
    } catch (err) {
        console.error('repairStudentData fetch threw:', err);
        showToast(`Repair request failed: ${err.message || err}`, 'error', 5000);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-wrench"></i>';
        }
    }
}

// Teacher-facing: record a URL for a deliverable a student submitted via email.
// Creates (or updates) a Deliverables row in the active course's backend, then
// reloads course data and reopens the student detail modal so the new card
// renders normally with the grading UI.
async function recordDeliverableUrl(email, deliverableId, url) {
    url = (url || '').trim();
    if (!url) {
        showToast('Please paste a URL before saving.', 'error', 4000);
        return;
    }
    const course = CONFIG.COURSES?.[state.activeCourse];
    if (!course || !course.apiUrl) {
        showToast(`Record URL: no API URL for course "${state.activeCourse}"`, 'error', 6000);
        return;
    }

    showToast('Saving email submission…', 'info', 2500);

    try {
        const res = await fetch(course.apiUrl, {
            method: 'POST',
            body: JSON.stringify({
                action: 'recordDeliverableUrl',
                token: CONFIG.TEACHER_TOKEN,
                email,
                deliverableId,
                url
            })
        });
        const data = await res.json();
        if (!data.success) {
            showToast('Save failed: ' + (data.error || 'unknown error'), 'error', 6000);
            return;
        }
        showToast('Recorded — refreshing…', 'success', 2500);
        await loadCourseData();
        openStudentDetail(email);
    } catch (err) {
        console.error('recordDeliverableUrl threw:', err);
        showToast('Save error: ' + (err.message || err), 'error', 5000);
    }
}

// Reset a submitted deliverable back to in-progress so the student can fix and resubmit.
async function unsubmitDeliverable(email, deliverableId, delLabel, studentName) {
    if (!confirm(`Unsubmit "${delLabel}" for ${studentName}?\n\nThis resets their submission to in-progress. They will need to resubmit once it's corrected.`)) return;

    const course = CONFIG.COURSES?.[state.activeCourse];
    if (!course?.apiUrl) {
        showToast('No API URL for this course.', 'error');
        return;
    }

    showToast('Resetting submission…', 'info', 2500);
    try {
        const res = await fetch(course.apiUrl, {
            method: 'POST',
            body: JSON.stringify({
                action: 'resetDeliverable',
                token: CONFIG.TEACHER_TOKEN,
                email,
                deliverableId
            })
        });
        const data = await res.json();
        if (!data.success) {
            showToast('Reset failed: ' + (data.error || 'unknown'), 'error', 6000);
            return;
        }
        showToast(`${delLabel} unsubmitted — ${studentName} can now resubmit.`, 'success', 4000);
        await loadCourseData();
        openStudentDetail(email);
    } catch (err) {
        showToast('Error: ' + (err.message || err), 'error', 5000);
    }
}

function openStudentDetail(email) {
    const student = state.students.find(s => s.email === email);
    if (!student) return;
    state.detailEmail = email;   // so Refresh can reopen the same student

    const course = CONFIG.COURSES[state.activeCourse];

    // Header
    document.getElementById('modalStudentName').textContent = student.name;
    document.getElementById('modalStudentNameLarge').textContent = student.name;
    document.getElementById('modalAvatar').textContent = getInitials(student.name);

    let info = `Period: ${formatPeriod(student.period)}`;
    if (course.hasTeams) info += ` | Team: ${formatTeam(student.team)}`;
    document.getElementById('modalStudentInfo').textContent = info;

    document.getElementById('modalDeliverables').textContent = student.completedDeliverables;
    document.getElementById('modalPoints').textContent = student.points;

    // Deliverables panel
    const deliverablesPanel = document.getElementById('deliverablesPanel');
    deliverablesPanel.innerHTML = '';

    for (const del of (TRACK_DELIVERABLES[state.activeCourse] || [])) {
        const id = del.id;
        const delLabel = del.label;
        const submitted = state.rawData.deliverables?.find(d => d[0] === email && d[2] == id);
        const draft = student.fullState?.deliverables?.[id];

        if (submitted && submitted[7] === 'completed') {
            const existingGrade = draft?.teacherGrade ?? submitted[9] ?? '';
            const existingFeedback = draft?.teacherFeedback ?? submitted[10] ?? '';
            const gradedAt = submitted[11] || '';
            const submittedAt = submitted[8] || '';
            const maxPoints = course.deliverablePoints?.[id] || 50;
            const isUngraded = existingGrade === '' || existingGrade === null || existingGrade === undefined;
            const isResubmitted = !isUngraded && gradedAt && submittedAt && new Date(submittedAt) > new Date(gradedAt);
            const contentId = `deliverable-content-${id}`;
            const content = submitted[4] || '';
            const selfAssessmentText = submitted[6] !== '' && submitted[6] !== null && submitted[6] !== undefined ? `<br><br><strong>Self-Assessment:</strong> ${submitted[6]}/10` : '';
            const linksText = submitted[5] ? `<br><br><strong>Links:</strong> ${submitted[5]}` : '';
            const hasStructured = draft && (draft.criteria || draft.wiring || draft.photos?.length);
            const structuredHtml = hasStructured ? renderStructuredContent(draft, content) : '';
            const fullContent = hasStructured ? structuredHtml + selfAssessmentText + linksText : `<div style="white-space: pre-wrap;">${content}</div>` + selfAssessmentText + linksText;
            const needsExpand = hasStructured || content.length > 300;
            const previewContent = hasStructured ? content.substring(0, 200) + '...' + selfAssessmentText + linksText : (needsExpand ? content.substring(0, 300) + '...' + selfAssessmentText + linksText : fullContent);
            const dStatusLabel = isResubmitted ? 'Resubmitted' : (isUngraded ? 'Needs Grading' : 'Graded');
            const dStatusClass = isResubmitted ? 'status-behind' : (isUngraded ? 'status-behind' : 'status-on-track');
            const dBorderStyle = isResubmitted ? 'border-left: 4px solid #e53935;' : (isUngraded ? 'border-left: 4px solid var(--warning);' : '');
            // For Design Briefs students submit the Google Doc URL as the content (submitted[4]);
            // fall back to submitted[5] or draft links for other deliverables.
            const isDesignBrief = delLabel.toLowerCase().includes('design brief');
            const docUrl = submitted[5] || draft?.links ||
                (isDesignBrief && /docs\.google\.com\/document/.test(submitted[4] || '') ? submitted[4] : '') || '';
            const briefInputId = `brief-url-${email.replace(/[^a-zA-Z0-9]/g,'-')}-${id}`;
            const aiBriefBtn = id === 0 ? `
                <div style="margin-top:10px;">
                    <button onclick="openD0Grader('${email.replace(/'/g,"\\'")}', '${(submitted[4]||'').replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\n/g,'\\n')}', '${(student.name||'').replace(/'/g,"\\'")}' )"
                            style="padding:6px 14px; background:var(--primary); color:white; border:none; border-radius:6px; cursor:pointer; font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:6px;">
                        <i class="fas fa-robot"></i> AI Grade Reflection
                    </button>
                </div>` : isDesignBrief ? `
                <div style="margin-top:10px; display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                    ${docUrl ? `<a href="${docUrl.replace(/"/g,'&quot;')}" target="_blank" rel="noopener"
                        style="padding:5px 12px; border:1px solid var(--gray-300); border-radius:6px; font-size:12px; color:var(--primary); text-decoration:none; white-space:nowrap; display:inline-flex; align-items:center; gap:5px;">
                        <i class="fas fa-external-link-alt"></i> Open Doc
                    </a>` : ''}
                    <input id="${briefInputId}" type="text" placeholder="Paste Google Doc URL here"
                           value="${docUrl.replace(/"/g,'&quot;')}"
                           style="flex:1; min-width:180px; padding:5px 10px; border:1px solid var(--gray-300); border-radius:6px; font-size:12px;"/>
                    <button onclick="openDesignBriefGrader('${email.replace(/'/g,"\\'")}', ${id}, document.getElementById('${briefInputId}').value, '${(submitted[3]||'Deliverable '+id).replace(/'/g,"\\'")}', '${(student.name||'').replace(/'/g,"\\'")}' )"
                            style="padding:6px 14px; background:var(--primary); color:white; border:none; border-radius:6px; cursor:pointer; font-size:12px; font-weight:600; display:inline-flex; align-items:center; gap:6px;">
                        <i class="fas fa-robot"></i> AI Grade Design Brief
                    </button>
                </div>` : '';
            const unsubmitBtn = `
                <button onclick="unsubmitDeliverable('${email.replace(/'/g,"\\'")}', ${id}, '${delLabel.replace(/'/g,"\\'")}', '${(student.name||'').replace(/'/g,"\\'")}')"
                        style="margin-top:8px; padding:4px 10px; background:transparent; border:1px solid var(--gray-400); border-radius:4px; cursor:pointer; font-size:11px; color:var(--gray-600); display:inline-flex; align-items:center; gap:5px;">
                    <i class="fas fa-undo"></i> Unsubmit
                </button>`;
            deliverablesPanel.innerHTML += `
                <div class="item-card" style="${dBorderStyle}">
                    <div class="item-header">
                        <span class="item-title">${delLabel}</span>
                        ${isNoCount(email, id) ? NO_COUNT_BADGE : ''}
                        <span class="item-status status-badge ${dStatusClass}">${dStatusLabel}</span>
                    </div>
                    <div class="item-content" id="${contentId}" data-expanded="false">
                        ${previewContent}
                    </div>
                    ${needsExpand ? `<button onclick="toggleDeliverableContent('${contentId}', ${id})" style="margin-top: 8px; padding: 4px 12px; background: var(--gray-100); border: 1px solid var(--gray-300); border-radius: 4px; cursor: pointer; font-size: 12px; color: var(--primary);">Show More</button>` : ''}
                    ${aiBriefBtn}
                    <div style="display:flex; gap:8px; align-items:flex-end; flex-wrap:wrap;">${unsubmitBtn}${noCountButtonHtml(email, id)}</div>
                    ${renderGradeSection(state.activeCourse, id, maxPoints, existingGrade, existingFeedback, email)}
                </div>
            `;
        } else if (draft && draft.status === 'completed' && (draft.content || draft.criteria)) {
            // Completed in student state but missing from Deliverables sheet (sync issue)
            const maxPoints = course.deliverablePoints?.[id] || 50;
            const draftUnsubmitBtn = `
                <button onclick="unsubmitDeliverable('${email.replace(/'/g,"\\'")}', ${id}, '${delLabel.replace(/'/g,"\\'")}', '${(student.name||'').replace(/'/g,"\\'")}')"
                        style="margin-top:8px; padding:4px 10px; background:transparent; border:1px solid var(--gray-400); border-radius:4px; cursor:pointer; font-size:11px; color:var(--gray-600); display:inline-flex; align-items:center; gap:5px;">
                    <i class="fas fa-undo"></i> Unsubmit
                </button>`;
            deliverablesPanel.innerHTML += `
                <div class="item-card" style="border-left: 4px solid var(--warning);">
                    <div class="item-header">
                        <span class="item-title">${delLabel}</span>
                        <span class="item-status status-badge status-behind">Needs Grading</span>
                    </div>
                    <div class="item-content">
                        ${(draft.criteria || draft.wiring) ? renderStructuredContent(draft, draft.content) : `<div style="white-space: pre-wrap;">${(draft.content || '').substring(0, 300)}${draft.content?.length > 300 ? '...' : ''}</div>`}
                        ${draft.selfAssessment ? `<br><br><strong>Self-Assessment:</strong> ${draft.selfAssessment}/10` : ''}
                        ${draft.links ? `<br><br><strong>Links:</strong> ${draft.links}` : ''}
                    </div>
                    ${draftUnsubmitBtn}
                    ${renderGradeSection(state.activeCourse, id, maxPoints, '', '', email)}
                </div>
            `;
        } else if (draft && draft.status === 'in-progress' && (draft.content || draft.criteria)) {
            const nc = isNoCount(email, id);
            const maxPoints = course.deliverablePoints?.[id] || 50;
            deliverablesPanel.innerHTML += `
                <div class="item-card" style="border-left: 3px solid ${nc ? 'var(--gray-300)' : 'var(--warning)'};">
                    <div class="item-header">
                        <span class="item-title">${delLabel}</span>
                        ${nc ? NO_COUNT_BADGE : '<span class="item-status status-badge status-behind">In Progress</span>'}
                    </div>
                    <div class="item-content">
                        ${(draft.criteria || draft.wiring) ? renderStructuredContent(draft, draft.content) : `<div style="white-space: pre-wrap;">${(draft.content || '').substring(0, 300)}${draft.content?.length > 300 ? '...' : ''}</div>`}
                    </div>
                    <div style="margin-top:8px;">${noCountButtonHtml(email, id)}</div>
                    ${nc ? '' : renderGradeSection(state.activeCourse, id, maxPoints, '', '', email, delLabel)}
                </div>
            `;
        } else {
            // No submission, no draft — placeholder for teacher to record an email submission URL
            const skipped = !isDeliverableRequired(state.activeCourse, id);
            const nc = isNoCount(email, id);
            if (!skipped && nc) {
                deliverablesPanel.innerHTML += `
                    <div class="item-card" style="opacity: 0.85; border-left: 3px dashed var(--gray-300);">
                        <div class="item-header">
                            <span class="item-title">${delLabel}</span>
                            ${NO_COUNT_BADGE}
                        </div>
                        <div class="item-content"><em>No Count for this student: not missing, no reminders, not in their grade.</em></div>
                        <div style="margin-top:8px;">${noCountButtonHtml(email, id)}</div>
                    </div>
                `;
            } else if (!skipped) {
                const urlInputId = `email-url-${email.replace(/[^a-zA-Z0-9]/g,'-')}-${id}`;
                const maxPoints = course.deliverablePoints?.[id] || 50;
                deliverablesPanel.innerHTML += `
                    <div class="item-card" style="opacity: 0.85; border-left: 3px dashed var(--gray-400);">
                        <div class="item-header">
                            <span class="item-title">${delLabel}</span>
                            <span class="item-status status-badge status-very-behind">Not Submitted</span>
                        </div>
                        <div class="item-content"><em>Student has not submitted via the portfolio.</em></div>
                        <div style="margin-top:8px;">${noCountButtonHtml(email, id)}</div>
                        ${renderGradeSection(state.activeCourse, id, maxPoints, '', '', email, delLabel)}
                        <div style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--gray-200);">
                            <label style="font-size:12px; color:var(--gray-600); display:block; margin-bottom:4px;">Recorded an email submission? Paste the URL here:</label>
                            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
                                <input id="${urlInputId}" type="text" placeholder="https://docs.google.com/..."
                                       style="flex:1; min-width:220px; padding:5px 10px; border:1px solid var(--gray-300); border-radius:6px; font-size:12px;"/>
                                <button onclick="recordDeliverableUrl('${email.replace(/'/g,"\\'")}', ${id}, document.getElementById('${urlInputId}').value)"
                                        style="padding:6px 14px; background:var(--primary); color:white; border:none; border-radius:6px; cursor:pointer; font-size:12px; font-weight:600;">
                                    <i class="fas fa-save"></i> Record URL
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            }
        }
    }

    if (deliverablesPanel.innerHTML === '') {
        deliverablesPanel.innerHTML = '<p class="empty-state">No deliverables yet.</p>';
    }

    // Evidence panel
    const evidencePanel = document.getElementById('evidencePanel');
    const evidenceItems = student.fullState?.evidence || [];

    if (evidenceItems.length === 0) {
        evidencePanel.innerHTML = '<p class="empty-state">No evidence photos uploaded.</p>';
    } else {
        // Check if any items have Drive links (new system) vs base64 (legacy)
        const hasDriveLinks = evidenceItems.some(item => item.thumbnailLink || item.webViewLink);

        evidencePanel.innerHTML = `
            <p style="margin-bottom: 12px; color: var(--gray-600); font-size: 13px;">
                <i class="fas fa-info-circle"></i> ${evidenceItems.length} photo(s) uploaded.
                ${hasDriveLinks ? 'Click images to view full size in Google Drive.' : 'Legacy images stored on student devices.'}
            </p>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px;">
                ${evidenceItems.map(item => {
                    // Try to show thumbnail, fall back to placeholder on error
                    const fileId = item.driveId;
                    const viewLink = item.webViewLink || (fileId ? 'https://drive.google.com/file/d/' + fileId + '/view' : '#');
                    // Use stored thumbnailLink, or construct from fileId, or use base64 data
                    let imgSrc = item.thumbnailLink || (fileId ? 'https://drive.google.com/uc?export=view&id=' + fileId : null) || item.data || null;

                    return `
                        <div style="background: var(--gray-50); border-radius: 8px; overflow: hidden; border: 1px solid var(--gray-200);">
                            <a href="${viewLink}" target="_blank" style="display: block; position: relative; height: 120px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                                ${imgSrc ? `<img src="${imgSrc}" alt="${item.filename || 'Evidence'}"
                                    style="width: 100%; height: 120px; object-fit: cover; display: block;"
                                    onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">` : ''}
                                <div style="display: ${imgSrc ? 'none' : 'flex'}; position: absolute; inset: 0; flex-direction: column; align-items: center; justify-content: center; color: white;">
                                    <i class="fas fa-image" style="font-size: 32px; margin-bottom: 8px;"></i>
                                    <span style="font-size: 12px; font-weight: 500;">Click to View</span>
                                </div>
                            </a>
                            <div style="padding: 8px; font-size: 12px; color: var(--gray-600);">
                                <div style="font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${item.filename || 'Photo'}">${item.filename || 'Photo'}</div>
                                <div>Week ${item.week || '?'} &middot; ${item.uploadedAt ? new Date(item.uploadedAt).toLocaleDateString() : 'Unknown date'}</div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    // Show modal
    document.getElementById('studentModal').classList.add('active');

    // Reset to first tab
    document.querySelectorAll('.detail-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.detail-panel').forEach(p => p.classList.remove('active'));
    document.querySelector('.detail-tab').classList.add('active');
    document.getElementById('deliverablesPanel').classList.add('active');
}

function closeModal() {
    document.getElementById('studentModal').classList.remove('active');
}

// Toggle reflection content expansion
function toggleContent(contentId) {
    const element = document.getElementById(contentId);
    const button = element.nextElementSibling;

    if (element.style.maxHeight === '150px') {
        element.style.maxHeight = 'none';
        element.style.overflow = 'visible';
        button.textContent = 'Show Less';
    } else {
        element.style.maxHeight = '150px';
        element.style.overflow = 'hidden';
        button.textContent = 'Show More';
    }
}

// Toggle deliverable content expansion
// Render structured deliverable data as HTML tables when available
function renderStructuredContent(draft, contentText) {
    if (!draft) return `<div style="white-space: pre-wrap;">${contentText || ''}</div>`;

    let html = '';

    // Pugh Matrix (FRC deliverable 4)
    if (draft.criteria && draft.options) {
        const optNames = [draft.options[0] || 'Baseline', draft.options[1] || 'Option 2', draft.options[2] || 'Option 3'];
        const scoreSymbol = (s) => s === 1 ? '+' : s === -1 ? '-' : s === 0 ? 'S' : '—';
        const totals = [0, 0, 0];
        html += `<div style="margin-bottom: 12px;"><strong>Pugh Decision Matrix</strong></div>`;
        html += `<table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 12px;">
            <thead><tr style="background: #f5f5f5;">
                <th style="padding: 6px 8px; text-align: left; border: 1px solid #ddd;">Criteria</th>
                <th style="padding: 6px 8px; text-align: center; border: 1px solid #ddd; width: 50px;">Weight</th>
                <th style="padding: 6px 8px; text-align: center; border: 1px solid #ddd;">${optNames[0]} (Baseline)</th>
                <th style="padding: 6px 8px; text-align: center; border: 1px solid #ddd;">${optNames[1]}</th>
                <th style="padding: 6px 8px; text-align: center; border: 1px solid #ddd;">${optNames[2]}</th>
            </tr></thead><tbody>`;
        draft.criteria.forEach(c => {
            if (!c.name) return;
            html += `<tr>
                <td style="padding: 6px 8px; border: 1px solid #ddd;">${c.name}</td>
                <td style="padding: 6px 8px; text-align: center; border: 1px solid #ddd;">${c.weight}</td>
                <td style="padding: 6px 8px; text-align: center; border: 1px solid #ddd;">0</td>`;
            [1, 2].forEach(col => {
                const s = c.scores?.[col];
                const weighted = (s !== '' && s !== undefined) ? s * c.weight : '';
                if (weighted !== '') totals[col] += weighted;
                const sym = scoreSymbol(s);
                const wStr = weighted !== '' ? ` (${weighted > 0 ? '+' : ''}${weighted})` : '';
                html += `<td style="padding: 6px 8px; text-align: center; border: 1px solid #ddd;">${sym}${wStr}</td>`;
            });
            html += `</tr>`;
        });
        const fmtT = (v) => v > 0 ? `+${v}` : `${v}`;
        html += `<tr style="font-weight: bold; background: #f9f9f9;">
            <td style="padding: 6px 8px; border: 1px solid #ddd;">TOTAL</td>
            <td style="border: 1px solid #ddd;"></td>
            <td style="padding: 6px 8px; text-align: center; border: 1px solid #ddd;">0</td>
            <td style="padding: 6px 8px; text-align: center; border: 1px solid #ddd; color: ${totals[1] > 0 ? '#4caf50' : totals[1] < 0 ? '#e53935' : '#666'};">${fmtT(totals[1])}</td>
            <td style="padding: 6px 8px; text-align: center; border: 1px solid #ddd; color: ${totals[2] > 0 ? '#4caf50' : totals[2] < 0 ? '#e53935' : '#666'};">${fmtT(totals[2])}</td>
        </tr></tbody></table>`;
        if (draft.justification) html += `<div style="margin-bottom: 8px;"><strong>Justification:</strong><br><span style="white-space: pre-wrap;">${draft.justification}</span></div>`;
        if (draft.contribution) html += `<div style="margin-bottom: 8px;"><strong>My Contribution:</strong><br><span style="white-space: pre-wrap;">${draft.contribution}</span></div>`;
        return html;
    }

    // Wiring + Accuracy (Robotics deliverable 3)
    if (draft.wiring && draft.accuracyData) {
        html += `<div style="margin-bottom: 12px;"><strong>Wire Connections</strong></div>`;
        html += `<table style="border-collapse: collapse; font-size: 13px; margin-bottom: 12px;">
            <thead><tr style="background: #f5f5f5;">
                <th style="padding: 6px 8px; text-align: left; border: 1px solid #ddd;">Arduino Pin</th>
                <th style="padding: 6px 8px; text-align: center; border: 1px solid #ddd;">→</th>
                <th style="padding: 6px 8px; text-align: left; border: 1px solid #ddd;">Sensor Pin</th>
            </tr></thead><tbody>`;
        draft.wiring.forEach(w => {
            if (w.arduino || w.sensor) {
                html += `<tr>
                    <td style="padding: 4px 8px; border: 1px solid #ddd;">${w.arduino}</td>
                    <td style="padding: 4px 8px; text-align: center; border: 1px solid #ddd;">→</td>
                    <td style="padding: 4px 8px; border: 1px solid #ddd;">${w.sensor}</td>
                </tr>`;
            }
        });
        html += `</tbody></table>`;

        const distances = [5, 10, 20, 50, 100];
        html += `<div style="margin-bottom: 8px;"><strong>Distance Accuracy Test</strong></div>`;
        html += `<table style="width: 100%; border-collapse: collapse; font-size: 13px; text-align: center; margin-bottom: 12px;">
            <thead><tr style="background: #f5f5f5;">
                <th style="padding: 6px 8px; border: 1px solid #ddd;">Actual (cm)</th>
                <th style="padding: 6px 8px; border: 1px solid #ddd;">Reading 1</th>
                <th style="padding: 6px 8px; border: 1px solid #ddd;">Reading 2</th>
                <th style="padding: 6px 8px; border: 1px solid #ddd;">Reading 3</th>
                <th style="padding: 6px 8px; border: 1px solid #ddd;">Avg Error</th>
            </tr></thead><tbody>`;
        draft.accuracyData.forEach((row, i) => {
            const readings = [row.r1, row.r2, row.r3].map(r => parseFloat(r)).filter(r => !isNaN(r));
            const avgError = readings.length > 0
                ? (readings.reduce((sum, r) => sum + Math.abs(r - distances[i]), 0) / readings.length).toFixed(1)
                : '—';
            const errColor = avgError !== '—' ? (parseFloat(avgError) <= 2 ? '#4caf50' : parseFloat(avgError) <= 5 ? '#f59e0b' : '#e53935') : '#666';
            html += `<tr>
                <td style="padding: 4px 8px; border: 1px solid #ddd; font-weight: bold;">${distances[i]}</td>
                <td style="padding: 4px 8px; border: 1px solid #ddd;">${row.r1 || '—'}</td>
                <td style="padding: 4px 8px; border: 1px solid #ddd;">${row.r2 || '—'}</td>
                <td style="padding: 4px 8px; border: 1px solid #ddd;">${row.r3 || '—'}</td>
                <td style="padding: 4px 8px; border: 1px solid #ddd; font-weight: bold; color: ${errColor};">${avgError}${avgError !== '—' ? ' cm' : ''}</td>
            </tr>`;
        });
        html += `</tbody></table>`;

        // Show remaining content (code & observations)
        if (draft.rawContent) {
            html += `<div><strong>Code & Observations:</strong><br><span style="white-space: pre-wrap;">${draft.rawContent}</span></div>`;
        }
        return html;
    }

    // Render photos from draft if present
    if (draft.photos && draft.photos.length > 0) {
        html += `<div style="margin-bottom: 10px;"><strong>Photos:</strong></div>`;
        html += `<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px;">`;
        draft.photos.forEach(p => {
            html += `<a href="${p.webViewLink}" target="_blank" style="display: block; width: 100px; height: 100px; border-radius: 6px; overflow: hidden; border: 1px solid #ddd;">
                <img src="${p.thumbnailLink}" alt="${p.filename}" style="width: 100%; height: 100%; object-fit: cover;">
            </a>`;
        });
        html += `</div>`;
    }

    // Fallback: plain text with whitespace preservation (strip photo URLs from text since we rendered them above)
    const textForDisplay = (contentText || draft.content || '').replace(/\n\n--- PHOTOS ---\n[\s\S]*$/, '').trim();
    if (textForDisplay) html += `<div style="white-space: pre-wrap;">${textForDisplay}</div>`;
    return html || `<div style="white-space: pre-wrap;">${contentText || draft.content || ''}</div>`;
}

function toggleDeliverableContent(contentId, deliverableId) {
    const element = document.getElementById(contentId);
    const button = element.nextElementSibling;
    const isExpanded = element.dataset.expanded === 'true';

    if (!isExpanded) {
        // Find the student and get full content
        const modalEmail = document.querySelector('#studentModal .item-card .grade-input')?.dataset.email;
        if (!modalEmail) return;

        const submitted = state.rawData.deliverables?.find(d => d[0] === modalEmail && d[2] == deliverableId);
        if (!submitted) return;

        const content = submitted[4] || '';
        const selfAssessmentText = submitted[6] !== '' && submitted[6] !== null && submitted[6] !== undefined ? `<br><br><strong>Self-Assessment:</strong> ${submitted[6]}/10` : '';
        const linksText = submitted[5] ? `<br><br><strong>Links:</strong> ${submitted[5]}` : '';

        // Check for structured data in fullState
        const student = state.students?.find(s => s.email === modalEmail);
        const draft = student?.fullState?.deliverables?.[deliverableId];
        const hasStructured = draft && (draft.criteria || draft.wiring || draft.photos?.length);

        if (hasStructured) {
            element.innerHTML = renderStructuredContent(draft, content) + selfAssessmentText + linksText;
        } else {
            element.innerHTML = `<div style="white-space: pre-wrap;">${content}</div>` + selfAssessmentText + linksText;
        }
        element.dataset.expanded = 'true';
        button.textContent = 'Show Less';
    } else {
        const modalEmail = document.querySelector('#studentModal .item-card .grade-input')?.dataset.email;
        const submitted = state.rawData.deliverables?.find(d => d[0] === (modalEmail || '') && d[2] == deliverableId);
        if (!submitted) return;

        const content = submitted[4] || '';
        const selfAssessmentText = submitted[6] !== '' && submitted[6] !== null && submitted[6] !== undefined ? `<br><br><strong>Self-Assessment:</strong> ${submitted[6]}/10` : '';
        const linksText = submitted[5] ? `<br><br><strong>Links:</strong> ${submitted[5]}` : '';

        element.innerHTML = content.substring(0, 300) + '...' + selfAssessmentText + linksText;
        element.dataset.expanded = 'false';
        button.textContent = 'Show More';
    }
}

async function saveStudentGrades() {
    const grades = [];
    const course = CONFIG.COURSES[state.activeCourse];

    // Collect all grade inputs
    document.querySelectorAll('.grade-input').forEach(input => {
        const feedbackEl = document.querySelector(
            `.feedback-input[data-type="${input.dataset.type}"][data-id="${input.dataset.id}"][data-email="${input.dataset.email}"]`
        );

        if (input.value || feedbackEl?.value) {
            grades.push({
                email: input.dataset.email,
                type: input.dataset.type,
                assignmentId: parseInt(input.dataset.id),
                grade: input.value,
                feedback: feedbackEl?.value || '',
                manual: input.dataset.manual === '1',
                title: input.dataset.title || ''
            });
        }
    });

    if (grades.length === 0) {
        showToast('No grades to save', 'info');
        return;
    }

    // Show loading state
    const saveBtn = document.getElementById('saveGradesBtn');
    const originalText = saveBtn.innerHTML;
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    saveBtn.disabled = true;

    try {
        console.log('Saving grades to:', course.apiUrl);
        console.log('Grades data:', grades);
        const response = await fetch(course.apiUrl, {
            method: 'POST',
            redirect: 'follow',
            body: JSON.stringify({
                action: 'saveGrades',
                grades: grades
            })
        });

        console.log('Response status:', response.status);
        const text = await response.text();
        console.log('Response text:', text);

        let result;
        try {
            result = JSON.parse(text);
        } catch (e) {
            console.error('Failed to parse response:', text);
            showToast('Server error - check console', 'error');
            return;
        }

        if (result.success) {
            if (result.missed && result.missed.length > 0) {
                const names = result.missed.map(m => `${m.email} (${m.type} ${m.assignmentId})`).join(', ');
                showToast(`⚠️ ${result.missed.length} grade(s) had no matching sheet row — student may be on the wrong track: ${names}`, 'error', 8000);
            } else {
                showToast(`Saved ${result.rowsUpdated ?? grades.length} grade(s) - refreshing data...`, 'success');
            }
            await loadCourseData();
            closeModal();
        } else {
            showToast('Failed to save grades: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('Save grades error:', error);
        showToast('Failed to save grades: ' + error.message, 'error');
    } finally {
        saveBtn.innerHTML = originalText;
        saveBtn.disabled = false;
    }
}

// ============================================
// GRADE REPORT
// ============================================
function showGradeReport() {
    document.getElementById('gradeReportModal').classList.add('active');
    updateGradeReport();
}

function closeGradeReport() {
    document.getElementById('gradeReportModal').classList.remove('active');
}

function updateGradeReport() {
    const course = CONFIG.COURSES[state.activeCourse];
    const periodFilter = document.getElementById('reportPeriodFilter').value;
    const typeFilter = document.getElementById('reportTypeFilter').value;

    // Filter students by period
    let students = state.students;
    if (periodFilter !== 'all') {
        students = students.filter(s => s.period === periodFilter);
    }

    // Sort by last name
    students = [...students].sort((a, b) => {
        const aLast = a.name.split(' ').pop() || a.name;
        const bLast = b.name.split(' ').pop() || b.name;
        return aLast.localeCompare(bLast);
    });

    const thead = document.getElementById('gradeReportHead');
    const tbody = document.getElementById('gradeReportBody');

    const showQuizzes = (typeFilter === 'quiz' || typeFilter === 'all') && course.quizzes?.length;

    // Build headers based on type filter
    // Quiz practicals (e.g. CAD Quiz Part 1) are scored inside their quiz's column, not on their own.
    const quizPracticalIds = new Set((course.quizzes || []).map(q => q.practicalId).filter(id => id !== undefined));
    const reportDeliverables = (typeFilter === 'deliverables' || typeFilter === 'all')
        ? (TRACK_DELIVERABLES[state.activeCourse] || []).filter(del => !quizPracticalIds.has(del.id)) : [];

    let headers = ['Name', 'Period'];
    reportDeliverables.forEach(del => {
        headers.push(del.label.split(' — ')[0].trim()); // e.g. "D1.0"
    });
    if (showQuizzes) {
        course.quizzes.forEach(q => headers.push(q.name));
    }
    // Pass/fail safety tests (unlimited retakes) — shown as PASS / Not yet, not in Total.
    const safetyQuizzes = (typeFilter === 'quiz' || typeFilter === 'all') ? (state.rawData?.safetyQuizzes || []) : [];
    safetyQuizzes.forEach(q => headers.push(q.name));
    headers.push('Total');

    thead.innerHTML = `<tr>${headers.map(h => `<th style="position: sticky; top: 0; background: var(--gray-100); padding: 8px; text-align: left; font-size: 12px; white-space: nowrap;">${h}</th>`).join('')}</tr>`;

    // Build rows
    tbody.innerHTML = students.map(student => {
        const email = student.email;
        let row = [`<td style="padding: 6px 8px; white-space: nowrap;">${student.name}</td>`];
        row.push(`<td style="padding: 6px 8px;">${formatPeriod(student.period)}</td>`);

        let total = 0;
        let maxTotal = 0;

        // Grade: prefer sheet grade, then fullState teacherGrade, then auto-score D1.0,
        // then (quiz practicals) the Verify Work score the student submitted with.
        // isCompleted: either in Deliverables sheet OR fullState-only (not yet synced)
        const deliverableGrade = d => {
            const draft = student.fullState?.deliverables?.[d];
            const submitted = state.rawData.deliverables?.find(sub => sub[0] === email && sub[2] == d && sub[7] === 'completed');
            const isCompleted = (submitted != null) || (draft?.status === 'completed');
            let grade = '';
            if (submitted?.[9] !== '' && submitted?.[9] !== null && submitted?.[9] !== undefined) {
                grade = submitted[9];
            } else if (draft?.teacherGrade !== undefined && draft.teacherGrade !== '') {
                grade = draft.teacherGrade;
            } else if (isCompleted && d === 10) {
                grade = course.deliverablePoints?.[10] ?? 10; // D1.0 pass/fail
            } else if (isCompleted && quizPracticalIds.has(d) && draft?.aiScore !== undefined) {
                grade = draft.aiScore;
            }
            return { grade, isCompleted };
        };

        // Deliverable grades
        reportDeliverables.forEach(del => {
            const d = del.id;
            if (isNoCount(email, d)) {
                row.push(`<td style="padding: 6px 8px; text-align: center; color: var(--gray-400);" title="No Count">NC</td>`);
                return;
            }
            const { grade, isCompleted } = deliverableGrade(d);
            const maxPts = course.deliverablePoints?.[d];

            if (grade !== '' && grade !== undefined) {
                total += parseFloat(grade) || 0;
            }
            if (isCompleted && maxPts !== undefined) {
                maxTotal += maxPts;
            }

            const cellStyle = grade !== '' ? '' : (isCompleted ? 'color: var(--warning);' : 'color: var(--gray-300);');
            row.push(`<td style="padding: 6px 8px; text-align: center; ${cellStyle}">${grade !== '' && grade !== undefined ? grade : (isCompleted ? '-' : '')}</td>`);
        });

        // Quiz scores
        if (showQuizzes) {
            course.quizzes.forEach(quiz => {
                // Per-quiz rows from the backend, keyed by quizId.
                const quizRows = state.rawData?.quizzes?.[quiz.id]
                              || [];
                const quizRow = quizRows.find(r => r[1] === email);
                let quizScore = '';
                if (quizRow) {
                    const aiTotalIdx    = 3 + quiz.questionCount * 3;
                    const teacherFinalIdx = aiTotalIdx + 1;
                    const tf = quizRow[teacherFinalIdx];
                    const ai = quizRow[aiTotalIdx];
                    quizScore = (tf !== '' && tf !== null && tf !== undefined) ? tf
                              : (ai !== '' && ai !== null && ai !== undefined) ? ai : '';
                    maxTotal += quizMax(quiz);
                }

                // Quizzes with a practical (CAD Quiz): questions + practical in one cell.
                let started = !!quizRow, waiting = !!quizRow && quizScore === '', parts = '';
                if (quiz.practicalId !== undefined) {
                    const practical = deliverableGrade(quiz.practicalId);
                    const practicalMax = course.deliverablePoints?.[quiz.practicalId] ?? 0;
                    if (practical.isCompleted) maxTotal += practicalMax;
                    started = started || practical.isCompleted;
                    waiting = waiting || (practical.isCompleted && practical.grade === '');
                    parts = `Questions: ${quizRow ? (quizScore !== '' ? quizScore : 'pending') : 'not taken'}/${quizMax(quiz)} · `
                          + `Practical: ${practical.isCompleted ? (practical.grade !== '' ? practical.grade : 'pending') : 'not submitted'}/${practicalMax}`;
                    if (practical.grade !== '') {
                        quizScore = (parseFloat(quizScore) || 0) + (parseFloat(practical.grade) || 0);
                    }
                    if (!quizRow || !practical.isCompleted) waiting = true; // one part still missing
                }
                if (quizScore !== '') total += parseFloat(quizScore) || 0;

                const cellStyle = !started ? 'color: var(--gray-300);' : (waiting ? 'color: var(--warning);' : '');
                const title = parts ? ` title="${parts}"` : '';
                row.push(`<td style="padding: 6px 8px; text-align: center; ${cellStyle}"${title}>${quizScore !== '' ? quizScore : (started ? '-' : '')}</td>`);
            });
        }

        safetyQuizzes.forEach(sq => {
            const n = sq.questionCount;
            const rows = (state.rawData?.quizzes?.[sq.id] || [])
                .filter(r => String(r[1]).toLowerCase().trim() === String(email).toLowerCase().trim());
            let text = '', style = 'color: var(--gray-300);', title = '';
            if (rows.length) {
                // Search the whole row: rows from before a question-count change have PASS in a different column.
                const passed = rows.some(r => r.slice(3).some(v => v === 'PASS'));
                const last = rows[rows.length - 1];
                const pending = !passed && (last[3 + n * 3] === '' || last[3 + n * 3] == null);
                text  = passed ? 'PASS' : (pending ? 'pending' : 'Not yet');
                style = passed ? 'color: var(--success, #16a34a); font-weight: 600;' : 'color: var(--warning);';
                title = ` title="${rows.length} attempt${rows.length === 1 ? '' : 's'}"`;
                if (!passed) text += ` (${rows.length})`;
            }
            row.push(`<td style="padding: 6px 8px; text-align: center; white-space: nowrap; ${style}"${title}>${text}</td>`);
        });

        row.push(`<td style="padding: 6px 8px; text-align: center; font-weight: 600;">${total}${maxTotal > 0 ? '/' + maxTotal : ''}</td>`);

        return `<tr>${row.join('')}</tr>`;
    }).join('');
}

function copyGradeReport() {
    const table = document.getElementById('gradeReportTable');
    const rows = Array.from(table.querySelectorAll('tr'));

    const text = rows.map(row => {
        const cells = Array.from(row.querySelectorAll('th, td'));
        return cells.map(cell => cell.textContent.trim()).join('\t');
    }).join('\n');

    navigator.clipboard.writeText(text).then(() => {
        showToast('Grade report copied to clipboard!', 'success');
    }).catch(() => {
        showToast('Failed to copy', 'error');
    });
}

// ============================================
// EXPORT
// ============================================
function exportCSV() {
    const course = CONFIG.COURSES[state.activeCourse];
    const headers = ['Name', 'Email', 'Period'];
    if (course.hasTeams) headers.push('Team');
    headers.push('Deliverables', 'Points', 'Progress', 'Status');

    const rows = state.students.map(s => {
        const row = [s.name, s.email, formatPeriod(s.period)];
        if (course.hasTeams) row.push(formatTeam(s.team));
        row.push(
            `${s.dueDone}/${s.dueCount}`,
            s.points,
            s.progress + '%',
            formatStatus(s.status)
        );
        return row;
    });

    const csv = [headers, ...rows]
        .map(row => row.map(cell => `"${cell}"`).join(','))
        .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${course.name.replace(/\s+/g, '_')}_Progress_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

// ============================================
// REMINDER EMAILS
// ============================================
async function sendReminderEmails() {
    const btn = document.getElementById('sendRemindersBtn');
    const behind = parseInt(document.getElementById('studentsBehind').textContent) || 0;

    if (behind === 0) {
        showToast('No students behind - no reminders to send!', 'info');
        return;
    }

    if (!confirm(`Send reminder emails to students who are behind on deliverables?\n\nThis will email students with missing work from this marking period. Work from earlier marking periods is left out.`)) {
        return;
    }

    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

    try {
        const course = CONFIG.COURSES[state.activeCourse];
        // Only work due this marking period; earlier work can't be made up.
        const reminders = state.students
            .filter(s => s.reminderTitles?.length)
            .map(s => ({ email: s.email, name: s.name, missing: s.reminderTitles }));
        if (!reminders.length) {
            showToast('No missing work from this marking period - no reminders to send.', 'info');
            return;
        }
        const response = await fetch(course.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({
                action: 'sendReminders',
                token: CONFIG.TEACHER_TOKEN,
                reminders
            })
        });

        const result = await response.json();

        if (result.success) {
            const skipped = result.skipped?.length
                ? ` Skipped ${result.skipped.length}: ${result.skipped.map(s => `${s.name || '(no name)'} — ${s.reason}`).join('; ')}`
                : '';
            showToast(`Sent ${result.emailsSent} reminder email${result.emailsSent !== 1 ? 's' : ''}.${skipped}`,
                      result.skipped?.length ? 'info' : 'success', result.skipped?.length ? 10000 : undefined);
        } else {
            showToast('Failed to send reminders: ' + (result.error || 'Unknown error'), 'error');
        }
    } catch (error) {
        console.error('Failed to send reminders:', error);
        showToast('Failed to send reminders: ' + error.message, 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-envelope"></i> Send Reminders';
    }
}

// ============================================
// UTILITIES
// ============================================
function showToast(message, type = 'info', duration = 3000) {
    // Remove existing toast
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        font-size: 14px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), duration);
}

function getInitials(name) {
    if (!name) return '??';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
}

function formatPeriod(period) {
    const labels = {
        hour1: '1st Hour',
        hour2: '2nd Hour',
        hour3: '3rd Hour',
        hour4: '4th Hour',
        hour5: '5th Hour',
        hour6: '6th Hour',
        hour7: '7th Hour'
    };
    return labels[period] || period || '-';
}

function formatTeam(team) {
    const labels = {
        drivetrain: 'Drivetrain',
        intake: 'Intake',
        shooter: 'Shooter',
        climber: 'Climber',
        autonomous: 'Autonomous',
        integration: 'Integration'
    };
    return labels[team] || team || '-';
}

function formatStatus(status) {
    const labels = {
        'on-track': 'On Track',
        'behind': 'Behind',
        'very-behind': 'Very Behind'
    };
    return labels[status] || status;
}

function formatDeliverableLabel(id) {
    if (id === 0) return 'D6.0';
    const unit = Math.floor(id / 10);
    const num = id % 10;
    return `D${unit}.${num}`;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ============================================
// GRADE ENTRY
// ============================================
function initGradeEntry() {
    document.getElementById('gradeEntryBtn').addEventListener('click', openGradeEntry);
    document.getElementById('closeGradeModal').addEventListener('click', handleSaveAndClose);
    // Note: click-outside-to-close intentionally removed — accidental dismissal loses unsaved grades
    document.getElementById('assignmentType').addEventListener('change', updateAssignmentSelect);
    document.getElementById('assignmentSelect').addEventListener('change', refreshGradeView);
    document.getElementById('gradePeriodFilter').addEventListener('change', refreshGradeView);
    document.getElementById('saveAllGradesBtn').addEventListener('click', handleSaveAndClose);
}

function openGradeEntry() {
    updateAssignmentSelect();
    document.getElementById('gradeEntryModal').classList.add('active');
}

function closeGradeEntry() {
    document.getElementById('gradeEntryModal').classList.remove('active');
}

// A quiz with a practical (CAD Quiz) is stored in two places: the practical is a
// deliverable row, the questions are a row on the quiz sheet. These pair them up.
function quizForPractical(deliverableId) {
    return (CONFIG.COURSES[state.activeCourse]?.quizzes || []).find(q => q.practicalId === deliverableId) || null;
}

// Question score for one student: teacher final if set, else the auto-graded total.
function quizQuestionScore(quiz, email) {
    const row = (state.rawData?.quizzes?.[quiz.id] || []).find(r => r[1] === email);
    if (!row) return { taken: false, score: '' };
    const aiTotalIdx = 3 + quiz.questionCount * 3;
    const tf = row[aiTotalIdx + 1], ai = row[aiTotalIdx];
    const score = (tf !== '' && tf !== null && tf !== undefined) ? tf
                : (ai !== '' && ai !== null && ai !== undefined) ? ai : '';
    return { taken: true, score };
}

// Points the questions are worth after any "not scored" questions are dropped.
function quizMax(quiz) {
    return state.rawData?.quizSettings?.[quiz.id]?.maxPoints ?? quiz.maxPoints;
}

// ── Quiz scoring: pick questions to leave out, then recalculate every score ──
async function openQuizScoring(courseId) {
    const course = CONFIG.COURSES[courseId];
    const suffix = courseId === 'hsaer' ? '' : '_' + courseId;
    const quizId = document.getElementById('quizKeySelect' + suffix)?.value || 'edp_quiz';
    const quizCfg = (course.quizzes || []).find(q => q.id === quizId);

    document.getElementById('quizScoringModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'quizScoringModal';
    modal.className = 'modal active';
    modal.style.zIndex = '2000';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 720px; max-height: 90vh;">
            <div class="modal-header">
                <h2><i class="fas fa-sliders-h"></i> ${quizCfg?.name || quizId} Scoring — ${course.name}</h2>
                <button class="modal-close" onclick="document.getElementById('quizScoringModal').remove()">&times;</button>
            </div>
            <div class="modal-body" id="quizScoringBody" style="overflow-y: auto;">
                <p style="color: var(--gray-500);"><i class="fas fa-spinner fa-spin"></i> Loading questions…</p>
            </div>
        </div>`;
    document.body.appendChild(modal);

    let meta;
    try {
        meta = await fetch(`${course.apiUrl}?action=getQuizMeta&quizId=${encodeURIComponent(quizId)}&_t=${Date.now()}`).then(r => r.json());
        if (meta.error) throw new Error(meta.error);
    } catch (e) {
        document.getElementById('quizScoringBody').innerHTML = `<p style="color: var(--danger);">Could not load the quiz: ${escHtml(e.message)}</p>`;
        return;
    }

    // % correct per question — use loaded data for the active course, otherwise fetch that course's results.
    let rows = [];
    if (courseId === state.activeCourse) {
        rows = state.rawData?.quizzes?.[quizId] || [];
    } else {
        try {
            const all = await fetch(`${course.apiUrl}?action=all&_t=${Date.now()}`).then(r => r.json());
            rows = all?.quizzes?.[quizId] || [];
        } catch (e) { /* stats are optional — show the questions without them */ }
        if (!document.getElementById('quizScoringBody')) return;   // modal closed while loading
    }
    const aiTotalIdx = 3 + meta.questions.length * 3;
    const graded = rows.filter(r => r[aiTotalIdx] !== '' && r[aiTotalIdx] !== null && r[aiTotalIdx] !== undefined);

    const items = meta.questions.map((q, i) => {
        let pct = '';
        if (graded.length) {
            const right = graded.filter(r => Number(r[3 + i * 3 + 1]) >= q.pts).length;
            pct = `<span style="font-size: 12px; color: var(--gray-500); white-space: nowrap;">${Math.round(100 * right / graded.length)}% correct</span>`;
        }
        return `
            <label style="display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; border: 1px solid var(--gray-200); border-radius: 8px; margin-bottom: 8px; cursor: pointer;">
                <input type="checkbox" class="quiz-exclude-box" value="${escHtml(q.id)}" ${q.excluded ? 'checked' : ''} style="margin-top: 3px; width: 16px; height: 16px;">
                <div style="flex: 1; font-size: 13px; color: var(--gray-700); line-height: 1.5;">
                    <strong>${escHtml(q.label)}</strong> (${q.pts} pt${q.pts === 1 ? '' : 's'}) — ${escHtml(q.text)}
                </div>
                ${pct}
            </label>`;
    }).join('');

    document.getElementById('quizScoringBody').innerHTML = `
        <p style="font-size: 13px; color: var(--gray-600); margin-bottom: 12px;">
            Check the questions to <strong>leave out of scoring</strong>. Saving recalculates every student's score
            and lowers the quiz's max points to match. Students see those questions marked "Not scored"
            (or "Extra credit" if the box below is on). Teacher Final Scores entered on the sheet are not changed.
            ${graded.length ? `<br>Percent correct is from ${graded.length} graded submissions.` : ''}
        </p>
        ${items}
        <label style="display: flex; gap: 10px; align-items: flex-start; padding: 10px 12px; margin-top: 12px; background: var(--gray-50); border-radius: 8px; cursor: pointer; font-size: 13px; color: var(--gray-700);">
            <input type="checkbox" id="quizScoringBonus" ${meta.bonus ? 'checked' : ''} style="margin-top: 3px; width: 16px; height: 16px;">
            <span><strong>Count checked questions as extra credit</strong> — a correct answer adds its points,
            a wrong answer costs nothing, and the quiz stays out of the lower max (scores can go above it).</span>
        </label>
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 14px; gap: 12px;">
            <span id="quizScoringMax" style="font-size: 13px; color: var(--gray-600);"></span>
            <button class="btn btn-primary" id="quizScoringSave" onclick="saveQuizScoring('${courseId}', '${quizId}')">
                <i class="fas fa-calculator"></i> Save &amp; Recalculate
            </button>
        </div>`;

    const updateMax = () => {
        const out = new Set([...document.querySelectorAll('.quiz-exclude-box:checked')].map(b => b.value));
        const max = meta.questions.reduce((sum, q) => sum + (out.has(q.id) ? 0 : q.pts), 0);
        const extra = meta.questions.reduce((sum, q) => sum + (out.has(q.id) ? q.pts : 0), 0);
        const bonus = document.getElementById('quizScoringBonus').checked && extra > 0;
        document.getElementById('quizScoringMax').textContent = bonus
            ? `Quiz will be out of ${max} points, with up to ${extra} extra credit.`
            : `Quiz will be out of ${max} points.`;
    };
    document.querySelectorAll('.quiz-exclude-box, #quizScoringBonus').forEach(b => b.addEventListener('change', updateMax));
    updateMax();
}

async function saveQuizScoring(courseId, quizId) {
    const course = CONFIG.COURSES[courseId];
    const excluded = [...document.querySelectorAll('.quiz-exclude-box:checked')].map(b => b.value);
    const bonus = !!document.getElementById('quizScoringBonus')?.checked;
    const btn = document.getElementById('quizScoringSave');
    btn.disabled = true;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Recalculating…';
    try {
        const res = await fetch(course.apiUrl, {
            method: 'POST',
            redirect: 'follow',
            body: JSON.stringify({ action: 'setQuizExclusions', token: CONFIG.TEACHER_TOKEN, quizId, excluded, bonus })
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.error || 'Unknown error — is the backend updated?');
        if (bonus && excluded.length && !data.bonus) throw new Error('Backend did not save extra credit — update the Apps Script to v2.14.74');
        showToast(`Recalculated ${data.rowsUpdated} score(s) — quiz is now out of ${data.maxPoints}` +
                  (data.bonus ? ' plus extra credit' : ''), 'success', 6000);
        document.getElementById('quizScoringModal')?.remove();
        if (courseId === state.activeCourse) await loadCourseData();
    } catch (e) {
        btn.disabled = false;
        btn.innerHTML = '<i class="fas fa-calculator"></i> Save &amp; Recalculate';
        showToast('Could not save: ' + e.message, 'error', 8000);
    }
}

function quizQuestionLine(quiz, email, practicalGrade, practicalMax) {
    const q = quizQuestionScore(quiz, email);
    const qText = !q.taken ? 'not taken' : (q.score !== '' ? q.score : 'pending');
    const total = (parseFloat(q.score) || 0) + (parseFloat(practicalGrade) || 0);
    return `<div style="font-size:12px; color:var(--gray-600); margin:2px 0 8px;">
        Questions: <strong>${qText}</strong> / ${quizMax(quiz)}
        &nbsp;·&nbsp; Quiz total: <strong>${total}</strong> / ${quizMax(quiz) + practicalMax}
    </div>`;
}

function updateAssignmentSelect() {
    const type = document.getElementById('assignmentType').value;
    const select = document.getElementById('assignmentSelect');
    const course = CONFIG.COURSES[state.activeCourse];

    select.innerHTML = '';

    if (type === 'deliverable') {
        const deliverables = TRACK_DELIVERABLES[state.activeCourse] || [];
        for (const del of deliverables) {
            const option = document.createElement('option');
            option.value = del.id;
            const pts = course.deliverablePoints?.[del.id];
            const quiz = quizForPractical(del.id);
            option.textContent = quiz
                ? `${quiz.name} — Practical + Questions (${pts} + ${quizMax(quiz)} pts)`
                : `${del.label} (${pts !== undefined ? pts + ' pts' : 'ungraded'})`;
            select.appendChild(option);
        }
    }

    refreshGradeView();
}

function loadGradeTable() {
    const type = document.getElementById('assignmentType').value;
    const assignmentId = parseInt(document.getElementById('assignmentSelect').value);
    const periodFilter = document.getElementById('gradePeriodFilter').value;
    const course = CONFIG.COURSES[state.activeCourse];
    const maxPoints = course.deliverablePoints?.[assignmentId];
    const practicalQuiz = quizForPractical(assignmentId);
    const tbody = document.getElementById('gradeTableBody');

    // Filter and sort students alphabetically
    let filteredStudents = [...state.students];
    if (periodFilter !== 'all') {
        filteredStudents = filteredStudents.filter(s => s.period === periodFilter);
    }
    filteredStudents.sort((a, b) => {
        const aLast = a.name.split(' ').pop() || a.name;
        const bLast = b.name.split(' ').pop() || b.name;
        return aLast.localeCompare(bLast);
    });

    if (filteredStudents.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No students found.</td></tr>';
        return;
    }

    tbody.innerHTML = filteredStudents.map(student => {
        let status = '<span class="status-badge status-very-behind">Not Started</span>';
        let aiGrade = '';        // read-only baseline (AI or auto-scored)
        let existingFeedback = '';
        let isSubmitted = false;

        const submitted = state.rawData.deliverables?.find(d => d[0] === student.email && d[2] == assignmentId);
        const draft = student.fullState?.deliverables?.[assignmentId];

        if (submitted && submitted[7] === 'completed') {
            isSubmitted = true;
            const late = daysLate(submitted[8], assignmentId, state.activeCourse);
            const lateTag = late > 0
                ? ` <span style="font-size:10px; font-weight:700; background:#fef2f2; color:#dc2626; border:1px solid #fca5a5; border-radius:4px; padding:1px 5px;">${late}d late</span>`
                : '';
            status = `<span class="status-badge status-on-track">Completed</span>${lateTag}`;
            // D1.0 is pass/fail — auto-score maxPts; others use existing grade from sheet
            aiGrade = (assignmentId === 10)
                ? (maxPoints !== undefined ? maxPoints : 10)
                : (submitted[9] !== '' && submitted[9] !== null && submitted[9] !== undefined ? submitted[9] : '');
            existingFeedback = submitted[10] || '';
        } else if (draft && draft.status === 'completed') {
            // Completed in fullState but not yet synced to Deliverables sheet
            isSubmitted = true;
            status = '<span class="status-badge status-on-track">Completed</span>';
            aiGrade = (assignmentId === 10)
                ? (maxPoints !== undefined ? maxPoints : 10)
                : (draft.teacherGrade !== undefined && draft.teacherGrade !== '' ? draft.teacherGrade : '');
            existingFeedback = draft.teacherFeedback || '';
        } else if (draft && draft.status === 'in-progress') {
            status = '<span class="status-badge status-behind">In Progress</span>';
        }

        const nc = isNoCount(student.email, assignmentId);
        if (nc) status = NO_COUNT_BADGE;
        if (!isSubmitted) status += `<div style="margin-top:4px;">${noCountButtonHtml(student.email, assignmentId)}</div>`;

        if (practicalQuiz) {
            // Practicals submitted before the backend recorded Verify Work scores: use the score the student saw.
            if (isSubmitted && aiGrade === '' && draft?.aiScore !== undefined) aiGrade = draft.aiScore;
            status += quizQuestionLine(practicalQuiz, student.email, aiGrade, maxPoints);
        }

        const aiNum = aiGrade !== '' ? parseFloat(aiGrade) : null;
        const finalDisplay = aiNum !== null ? aiNum : '—';

        return `
            <tr data-email="${student.email}" data-aigrade="${aiGrade}" data-submitted="${isSubmitted}">
                <td>
                    <div class="student-name">
                        <div class="avatar">${getInitials(student.name)}</div>
                        ${student.name}
                    </div>
                </td>
                <td>${formatPeriod(student.period)}</td>
                <td>${status}${isSubmitted && assignmentId !== 10 ? `<div style="margin-top:4px;">${regradeButtonHtml(student.email, assignmentId)}</div>` : ''}</td>
                <td style="text-align:center; color: var(--gray-600); font-weight:500;">${aiGrade !== '' ? aiGrade : '—'}</td>
                <td>
                    ${isSubmitted ? `<input type="number" class="adjustment-input" data-email="${student.email}"
                           value="0" step="1"
                           style="width: 70px; padding: 6px 8px; border: 1px solid var(--gray-300); border-radius: 6px; text-align:center;"
                           oninput="updateFinalScore(this)">`
                    : nc ? '' : `<input type="number" class="adjustment-input manual-grade-input" data-email="${student.email}"
                           value="" step="1" min="0" placeholder="grade" title="Grade without a submission"
                           style="width: 70px; padding: 6px 8px; border: 1px dashed var(--gray-400); border-radius: 6px; text-align:center;"
                           oninput="updateFinalScore(this)">`}
                </td>
                <td class="final-score-cell" data-base="${aiNum !== null ? aiNum : ''}"
                    style="text-align:center; font-weight:600; color: var(--primary);">${finalDisplay}</td>
                <td>
                    <textarea class="feedback-input" data-email="${student.email}"
                              placeholder="Add feedback..."
                              rows="2"
                              style="width: 100%; padding: 6px 8px; border: 1px solid var(--gray-300); border-radius: 6px; resize: vertical; font-size: 12px; font-family: inherit;">${escHtml(existingFeedback)}</textarea>
                </td>
            </tr>
        `;
    }).join('');
}

function updateFinalScore(adjInput) {
    const row = adjInput.closest('tr');
    const cell = row.querySelector('.final-score-cell');
    const base = cell.dataset.base !== '' ? parseFloat(cell.dataset.base) : null;
    const adj = parseFloat(adjInput.value) || 0;
    cell.textContent = base !== null ? base + adj : (adj !== 0 ? adj : '—');
}

function applyGlobalAdjustment() {
    const val = document.getElementById('globalAdjustment').value;
    document.querySelectorAll('#gradeTableBody .adjustment-input:not(.manual-grade-input)').forEach(input => {
        input.value = val;
        updateFinalScore(input);
    });
}

async function saveAllGrades() {
    const type = document.getElementById('assignmentType').value;
    const assignmentId = parseInt(document.getElementById('assignmentSelect').value);
    const course = CONFIG.COURSES[state.activeCourse];

    const grades = [];
    document.querySelectorAll('#gradeTableBody tr').forEach(row => {
        const email = row.dataset.email;
        if (!email) return;

        const aiGradeStr = row.dataset.aigrade;
        const adjustmentInput = row.querySelector('.adjustment-input');
        const feedbackInput = row.querySelector('.feedback-input');
        const feedback = feedbackInput?.value || '';

        // Not submitted: the box holds a grade, not an adjustment (creates the sheet row)
        if (adjustmentInput?.classList.contains('manual-grade-input')) {
            if (adjustmentInput.value !== '') {
                const delLabel = (TRACK_DELIVERABLES[state.activeCourse] || []).find(d => d.id === assignmentId)?.label || '';
                grades.push({ email, type, assignmentId, grade: parseFloat(adjustmentInput.value), feedback, manual: true, title: delLabel });
            }
            return;
        }

        // Only save rows where the student has a grading basis (submitted) or has feedback
        if (aiGradeStr !== '' || feedback) {
            const aiGrade = aiGradeStr !== '' ? parseFloat(aiGradeStr) || 0 : 0;
            const adjustment = parseFloat(adjustmentInput?.value) || 0;
            const finalScore = aiGrade + adjustment;
            grades.push({
                email,
                type,
                assignmentId,
                grade: finalScore,
                feedback
            });
        }
    });

    if (grades.length === 0) {
        alert('No grades to save.');
        return;
    }

    const btn = document.getElementById('saveAllGradesBtn');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    btn.disabled = true;

    try {
        const response = await fetch(course.apiUrl, {
            method: 'POST',
            redirect: 'follow',
            body: JSON.stringify({
                action: 'saveGrades',
                grades: grades
            })
        });

        const text = await response.text();
        let result;
        try { result = JSON.parse(text); } catch (e) { result = {}; }

        if (result.success) {
            if (result.missed && result.missed.length > 0) {
                btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> ' + result.missed.length + ' missed — wrong track?';
                showToast(`⚠️ ${result.missed.length} grade(s) had no matching sheet row — student(s) may be on the wrong track`, 'error', 8000);
            } else {
                btn.innerHTML = '<i class="fas fa-check"></i> Saved!';
            }
            await loadCourseData();
            refreshGradeView();
            setTimeout(() => {
                btn.innerHTML = '<i class="fas fa-save"></i> Save and Close';
                btn.disabled = false;
                if (!result.missed || result.missed.length === 0) closeGradeEntry();
            }, 800);
        } else {
            btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error: ' + (result.error || 'Unknown');
            await loadCourseData();
            refreshGradeView();
            setTimeout(() => {
                btn.innerHTML = '<i class="fas fa-save"></i> Save and Close';
                btn.disabled = false;
            }, 2500);
        }
    } catch (error) {
        console.error('Failed to save grades:', error);
        btn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error';
        setTimeout(() => {
            btn.innerHTML = '<i class="fas fa-save"></i> Save and Close';
            btn.disabled = false;
        }, 2000);
    }
}

// ============================================
// GRADE VIEW ROUTING
// ============================================

function toggleGradeViewMode() {
    gradeViewMode = gradeViewMode === 'cards' ? 'table' : 'cards';
    const btn = document.getElementById('gradeViewToggleBtn');
    if (btn) {
        btn.innerHTML = gradeViewMode === 'cards'
            ? '<i class="fas fa-table"></i> Table View'
            : '<i class="fas fa-th-list"></i> Card View';
    }
    refreshGradeView();
}

function refreshGradeView() {
    const assignmentId    = parseInt(document.getElementById('assignmentSelect')?.value);
    const tableContainer  = document.querySelector('.grade-table-container');
    const cardsPanel      = document.getElementById('gradeReviewPanel');

    // Always sync banner regardless of view mode
    const course    = CONFIG.COURSES[state.activeCourse];
    const maxPoints = course?.deliverablePoints?.[assignmentId];
    const delRecord = (TRACK_DELIVERABLES[state.activeCourse] || []).find(d => d.id === assignmentId);
    const titleEl   = document.getElementById('gradeAssignmentTitle');
    const ptsEl     = document.getElementById('gradeAssignmentPoints');
    const practicalQuiz = quizForPractical(assignmentId);
    if (titleEl) titleEl.textContent = delRecord ? delRecord.label : (assignmentId ? 'Assignment ' + assignmentId : '—');
    if (ptsEl)   ptsEl.textContent   = practicalQuiz
        ? `Practical: ${maxPoints} pts · Questions: ${quizMax(practicalQuiz)} pts (auto-graded)`
        : `Max: ${maxPoints !== undefined ? maxPoints : '—'} pts`;

    // Batch AI Grade button — visible for all googleDoc deliverables with rubrics
    let batchBtn = document.getElementById('batchAiGradeBtn');
    if (DOC_GRADABLE_IDS.has(assignmentId)) {
        if (!batchBtn) {
            batchBtn = document.createElement('button');
            batchBtn.id        = 'batchAiGradeBtn';
            batchBtn.className = 'btn btn-secondary btn-small';
            batchBtn.innerHTML = '<i class="fas fa-robot"></i> Batch AI Grade';
            document.getElementById('saveAllGradesBtn').insertAdjacentElement('beforebegin', batchBtn);
        }
        batchBtn.onclick   = () => runBatchDocGrading(assignmentId);
        batchBtn.style.display = '';
        batchBtn.disabled      = false;
        batchBtn.innerHTML     = '<i class="fas fa-robot"></i> Batch AI Grade';
    } else if (batchBtn) {
        batchBtn.style.display = 'none';
    }

    if (gradeViewMode === 'cards') {
        if (tableContainer) tableContainer.style.display = 'none';
        if (cardsPanel)     { cardsPanel.style.display = 'block'; loadReviewCards(); }
    } else {
        if (tableContainer) tableContainer.style.display = 'block';
        if (cardsPanel)     cardsPanel.style.display = 'none';
        loadGradeTable();
    }
}

async function handleSaveAndClose() {
    if (gradeViewMode === 'cards') {
        // In card mode: save anything still marked unsaved, then close
        const pending = document.querySelectorAll('.review-card');
        const saves = [];
        pending.forEach(card => {
            const gradeEl = card.querySelector('.review-grade-input');
            const statusEl = gradeEl ? document.getElementById(gradeEl.dataset.status) : null;
            const statusText = statusEl?.textContent || '';
            if (gradeEl && gradeEl.value !== '' && statusText.includes('Unsaved')) {
                saves.push(saveStudentGradeInline(
                    gradeEl.dataset.email,
                    parseInt(gradeEl.dataset.assignment),
                    gradeEl.dataset.status
                ));
            }
        });
        if (saves.length) await Promise.allSettled(saves);
        closeGradeEntry();
    } else {
        saveAllGrades();
    }
}

// ── Card renderer ────────────────────────────────────────────────────────────

function loadReviewCards() {
    const panel = document.getElementById('gradeReviewPanel');
    if (!panel) return;
    const assignmentId = parseInt(document.getElementById('assignmentSelect').value);
    if (isNaN(assignmentId)) { panel.innerHTML = '<p style="padding:16px; color:var(--gray-400);">Select an assignment.</p>'; return; }

    const periodFilter = document.getElementById('gradePeriodFilter').value;
    const course  = CONFIG.COURSES[state.activeCourse];
    const maxPts  = course.deliverablePoints?.[assignmentId] || 50;
    const isBrief = assignmentId === 11;

    let students = [...state.students];
    if (periodFilter !== 'all') students = students.filter(s => s.period === periodFilter);
    students.sort((a, b) =>
        (a.name.split(' ').pop() || '').localeCompare(b.name.split(' ').pop() || ''));

    const quiz = quizForPractical(assignmentId);

    const cards = [];
    let skipped = 0;
    students.forEach(student => {
        const submitted = state.rawData.deliverables?.find(d => d[0] === student.email && d[2] == assignmentId);
        const draft = student.fullState?.deliverables?.[assignmentId];
        if (!submitted || submitted[7] !== 'completed') {
            skipped++;
            cards.push(renderPlaceholderCard(student, quiz ? quizQuestionLine(quiz, student.email, '', maxPts) : '', assignmentId, maxPts));
            return;
        }

        let grade         = (submitted[9] !== '' && submitted[9] !== null && submitted[9] !== undefined) ? submitted[9] : '';
        // Practicals submitted before the backend recorded Verify Work scores: offer the score the student saw.
        if (quiz && grade === '' && draft?.aiScore !== undefined) grade = draft.aiScore;
        const feedback    = submitted[10] || '';
        const submittedAt = submitted[8] || '';
        const docUrl      = submitted[5] || draft?.docUrl || draft?.links ||
            (/docs\.google\.com\/document/.test(submitted[4] || '') ? submitted[4] : '') || '';

        cards.push(renderReviewCard(student, assignmentId, maxPts, grade, feedback, docUrl, submittedAt,
            quiz ? quizQuestionLine(quiz, student.email, grade, maxPts) : ''));
    });

    const submittedCount = cards.length - skipped;
    panel.innerHTML = `
        <div style="padding:6px 2px 12px; font-size:13px; color:var(--gray-500);">
            ${submittedCount} submitted · ${skipped} not yet submitted
        </div>
        ${cards.join('')}
    `;
}

function renderPlaceholderCard(student, extraHtml = '', assignmentId = null, maxPts = 0) {
    const slug = student.email.replace(/[^a-zA-Z0-9]/g, '-');
    const statusId = `ss-${slug}`;
    const nc = assignmentId !== null && isNoCount(student.email, assignmentId);
    const esc = student.email.replace(/'/g, "\\'");
    const gradeBox = (assignmentId === null || nc) ? '' : `
      <input type="number" class="review-grade-input" id="rg-${slug}" placeholder="grade" title="Grade without a submission"
             data-email="${student.email}" data-assignment="${assignmentId}" data-status="${statusId}" data-manual="1"
             min="0" max="${maxPts}" step="1" oninput="markCardUnsaved('${statusId}')"
             style="width:65px; padding:4px 6px; border:1px dashed var(--gray-400); border-radius:5px; font-size:14px; text-align:center;">
      <span style="font-size:12px; color:var(--gray-500);">/ ${maxPts}</span>
      <span id="${statusId}" style="font-size:11px; color:var(--gray-400);"></span>
      <button onclick="saveStudentGradeInline('${esc}', ${assignmentId}, '${statusId}')"
              style="padding:4px 12px; background:var(--primary); color:white; border:none; border-radius:5px; font-size:12px; font-weight:600; cursor:pointer;">Save</button>`;
    return `
<div class="review-card" id="rcard-${slug}" style="opacity:${nc ? '0.55' : '0.8'};">
  <div class="review-card-header">
    <div style="display:flex; align-items:center; gap:10px;">
      <div class="avatar" style="opacity:0.5;">${getInitials(student.name)}</div>
      <div>
        <div style="font-weight:700; font-size:14px; color:var(--gray-800);">${student.name}</div>
        <div style="font-size:12px; color:var(--gray-500);">${formatPeriod(student.period)}</div>
        ${extraHtml}
      </div>
    </div>
    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:flex-end;">
      ${gradeBox}
      ${assignmentId !== null ? noCountButtonHtml(student.email, assignmentId) : ''}
      ${nc ? NO_COUNT_BADGE : '<span class="status-badge status-very-behind">Not Submitted</span>'}
    </div>
  </div>
</div>`;
}

function renderReviewCard(student, assignmentId, maxPts, grade, feedback, docUrl, submittedAt, extraHtml = '') {
    const slug     = student.email.replace(/[^a-zA-Z0-9]/g, '-');
    const statusId = `ss-${slug}`;
    const savedRow = state.rawData?.deliverables?.find(d => d[0] === student.email && d[2] == assignmentId);
    const isGraded = savedRow?.[9] !== '' && savedRow?.[9] !== null && savedRow?.[9] !== undefined;
    const safeFb   = (feedback || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const docLink  = docUrl
        ? `<a href="${docUrl.replace(/"/g, '&quot;')}" target="_blank" rel="noopener"
               style="font-size:12px; color:var(--primary); text-decoration:none; display:inline-flex; align-items:center; gap:4px; white-space:nowrap; padding:4px 10px; border:1px solid var(--primary); border-radius:5px;">
               <i class="fas fa-external-link-alt"></i> Open Doc
           </a>` : '';
    const late = daysLate(submittedAt, assignmentId, state.activeCourse);
    const lateBadge = late > 0
        ? `<span style="font-size:11px; font-weight:700; background:#fef2f2; color:#dc2626; border:1px solid #fca5a5; border-radius:4px; padding:2px 7px; white-space:nowrap;">
               ${late} day${late === 1 ? '' : 's'} late
           </span>` : '';

    return `
<div class="review-card${isGraded ? ' graded' : ''}" id="rcard-${slug}">
  <div class="review-card-header">
    <div style="display:flex; align-items:center; gap:10px;">
      <div class="avatar">${getInitials(student.name)}</div>
      <div>
        <div style="font-weight:700; font-size:14px; color:var(--gray-800);">${student.name} ${lateBadge}</div>
        <div style="font-size:12px; color:var(--gray-500);">${formatPeriod(student.period)}</div>
      </div>
    </div>
    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:flex-end;">
      ${docLink}
      ${regradeButtonHtml(student.email, assignmentId)}
      <span id="${statusId}" style="font-size:11px; color:var(--gray-400); white-space:nowrap;">${isGraded ? '<i class="fas fa-check" style="color:#16a34a;"></i> Graded' : '● Unsaved'}</span>
      <button onclick="saveStudentGradeInline('${student.email.replace(/'/g, "\\'")}', ${assignmentId}, '${statusId}')"
              style="padding:4px 14px; background:var(--primary); color:white; border:none; border-radius:5px; font-size:12px; font-weight:600; cursor:pointer;">
        Save
      </button>
    </div>
  </div>
  <div class="review-card-body">
    <div style="display:flex; align-items:center; gap:8px; margin-bottom:10px;">
      <label style="font-size:13px; font-weight:600; color:var(--gray-700);">Grade:</label>
      <input type="number" class="review-grade-input"
             id="rg-${slug}"
             data-email="${student.email}" data-assignment="${assignmentId}" data-status="${statusId}"
             value="${grade}" min="0" max="${maxPts}" step="1"
             oninput="markCardUnsaved('${statusId}')"
             onchange="scheduleCardAutoSave('${student.email.replace(/'/g, "\\'")}', ${assignmentId}, '${statusId}')"
             style="width:65px; padding:5px 8px; border:1px solid var(--gray-300); border-radius:5px; font-size:18px; font-weight:700; text-align:center;">
      <span style="font-size:13px; color:var(--gray-500);">/ ${maxPts} pts</span>
    </div>
    ${extraHtml}
    <textarea id="rf-${slug}"
              data-email="${student.email}" data-assignment="${assignmentId}" data-status="${statusId}"
              oninput="markCardUnsaved('${statusId}')"
              onchange="scheduleCardAutoSave('${student.email.replace(/'/g, "\\'")}', ${assignmentId}, '${statusId}')"
              style="width:100%; box-sizing:border-box; padding:10px; border:1px solid var(--gray-200); border-radius:6px; font-size:12px; line-height:1.6; color:var(--gray-700); resize:vertical; min-height:325px; font-family:inherit; background:var(--gray-50);"
              placeholder="AI feedback appears here after batch grading, or type your own…">${safeFb}</textarea>
  </div>
</div>`;
}

// ── Per-card save helpers ─────────────────────────────────────────────────────

function markCardUnsaved(statusId) {
    const el = document.getElementById(statusId);
    if (el) el.innerHTML = '<span style="color:var(--warning);">● Unsaved</span>';
}

function scheduleCardAutoSave(email, assignmentId, statusId) {
    clearTimeout(autoSaveTimers[email]);
    autoSaveTimers[email] = setTimeout(() => saveStudentGradeInline(email, assignmentId, statusId), 1500);
}

async function saveStudentGradeInline(email, assignmentId, statusId) {
    clearTimeout(autoSaveTimers[email]);
    const slug      = email.replace(/[^a-zA-Z0-9]/g, '-');
    const gradeEl   = document.getElementById(`rg-${slug}`);
    const feedbackEl = document.getElementById(`rf-${slug}`);
    const statusEl  = document.getElementById(statusId);

    const gradeVal = gradeEl?.value ?? '';
    if (gradeVal === '') return;   // nothing to save yet

    const grade    = parseFloat(gradeVal);
    const feedback = feedbackEl?.value || '';
    const course   = CONFIG.COURSES[state.activeCourse] || CONFIG.COURSES['hsaer'];

    if (statusEl) statusEl.innerHTML = '<span style="color:var(--gray-400);"><i class="fas fa-spinner fa-spin"></i> Saving…</span>';

    try {
        const res = await fetch(course.apiUrl, {
            method: 'POST',
            redirect: 'follow',
            body: JSON.stringify({
                action: 'saveGrades',
                grades: [{ email, type: 'deliverable', assignmentId, grade, feedback,
                           manual: gradeEl?.dataset.manual === '1',
                           title: (TRACK_DELIVERABLES[state.activeCourse] || []).find(d => d.id === assignmentId)?.label || '' }]
            })
        });
        const data = await res.json();
        const ok = data.success && (!data.missed || data.missed.length === 0);
        if (statusEl) statusEl.innerHTML = ok
            ? '<span style="color:#16a34a;"><i class="fas fa-check"></i> Saved</span>'
            : `<span style="color:#dc2626;"><i class="fas fa-exclamation-triangle"></i> ${data.missed?.length ? 'Wrong track?' : 'Error'}</span>`;
        // Update card border
        const card = document.getElementById(`rcard-${slug}`);
        if (card && ok) card.style.borderLeftColor = 'var(--gray-300)';
        // Patch in-memory cache so reopening the modal shows the saved grade, not the stale snapshot
        if (ok && state.rawData?.deliverables) {
            const row = state.rawData.deliverables.find(d => d[0] === email && d[2] == assignmentId);
            if (row) { row[9] = grade; row[10] = feedback; }
        }
    } catch (e) {
        if (statusEl) statusEl.innerHTML = '<span style="color:#dc2626;"><i class="fas fa-exclamation-triangle"></i> Network error</span>';
    }
}

// Criteria used to total the AI grades for a doc-graded deliverable.
function aiGradeCriteria(deliverableId, courseKey) {
    // 422 (Doorstop Design Brief) reuses the D1.1 criteria set
    const criteriaKey = deliverableId === 422 ? 11 : deliverableId;
    return (BRIEF_CRITERIA[criteriaKey] || []).filter(c => !(c.skipFor8AER && courseKey === '8aer'));
}

// Runs the AI grader on one student's submitted deliverable row.
// Returns { total, feedbackText }, or null if the row has nothing gradable.
async function aiGradeSubmission(deliverableId, sub) {
    const courseKey = state.activeCourse;
    const course    = CONFIG.COURSES[courseKey] || CONFIG.COURSES['hsaer'];
    const criteria  = aiGradeCriteria(deliverableId, courseKey);
    const maxTotal  = criteria.reduce((s, c) => s + c.max, 0);
    const email     = sub[0];

    let payload;
    if (deliverableId === 425) {
        // D2.5 stores formatted text in sub[4] (content column), not a Google Doc URL
        const content = (sub[4] || '').trim();
        if (!content) return null;
        payload = { action: 'gradeDesignBrief', token: CONFIG.TEACHER_TOKEN, email, content, deliverableId };
    } else {
        const docUrl = (sub[5] || sub[4] || '').trim();
        if (!docUrl.includes('docs.google.com')) return null;
        if (deliverableId === 11) {
            payload = { action: 'gradeDesignBrief', token: CONFIG.TEACHER_TOKEN, email, docUrl, deliverableId: 11 };
        } else {
            const m = docUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
            if (!m) return null;
            payload = { action: 'getDocAIFeedback', token: CONFIG.TEACHER_TOKEN, email, docId: m[1], deliverableId };
        }
    }

    const res  = await fetch(course.apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!data.success || !data.grades) throw new Error(data.error || 'Grader returned no scores');

    let total = 0;
    const lines = criteria.map(c => {
        const g     = data.grades[c.id] || {};
        const score = (g.score !== null && g.score !== undefined) ? Math.min(Number(g.score) || 0, c.max) : 0;
        total += score;
        return `${c.label}: ${score}/${c.max} — ${(g.feedback || '').replace(/\n/g, ' ')}`;
    });
    let feedbackText = lines.join('\n') + `\n\nTotal: ${total}/${maxTotal}`;
    if ([22, 23, 423].includes(deliverableId) && total < 10) {
        feedbackText += '\n\nPlease update this doc and resubmit it for credit. Send me an email when your changes are complete.';
    }
    return { total, feedbackText };
}

// Puts an AI result into the student's review card and/or grade-table row (unsaved).
function applyAiGrade(email, total, feedbackText) {
    const slug = email.replace(/[^a-zA-Z0-9]/g, '-');

    // ── Card view ──────────────────────────────────────────────
    const gradeCard = document.getElementById(`rg-${slug}`);
    const feedCard  = document.getElementById(`rf-${slug}`);
    if (gradeCard) { gradeCard.value = total; }
    if (feedCard)  { feedCard.value  = feedbackText; }
    if (gradeCard?.dataset.status) markCardUnsaved(gradeCard.dataset.status);

    // ── Table view ─────────────────────────────────────────────
    const row = document.querySelector(`#gradeTableBody tr[data-email="${CSS.escape(email)}"]`);
    if (row) {
        row.dataset.aigrade = total;
        const cells = row.querySelectorAll('td');
        if (cells[3]) cells[3].textContent = total;
        const finalCell = row.querySelector('.final-score-cell');
        if (finalCell) {
            finalCell.dataset.base = total;
            const adj = parseFloat(row.querySelector('.adjustment-input')?.value) || 0;
            finalCell.textContent = total + adj;
        }
        const feedbackInput = row.querySelector('.feedback-input');
        if (feedbackInput) feedbackInput.value = feedbackText;
    }
}

// Submitted, ungraded rows for the batch graders (0 = failed batch, allow retry).
function batchGradeRows(deliverableId) {
    const periodFilter = document.getElementById('gradePeriodFilter').value;
    return (state.rawData.deliverables || []).filter(sub => {
        if (sub[2] != deliverableId || sub[7] !== 'completed') return false;
        if (sub[9] !== null && sub[9] !== undefined && sub[9] !== '' && Number(sub[9]) > 0) return false;
        const student = state.students.find(s => s.email === sub[0]);
        if (!student) return false;
        return periodFilter === 'all' || student.period === periodFilter;
    });
}

// ============================================
// BATCH AI GRADING — D1.1, component & design-brief deliverables
// ============================================
async function runBatchDocGrading(deliverableId) {
    const btn  = document.getElementById('batchAiGradeBtn');
    const rows = batchGradeRows(deliverableId);
    if (rows.length === 0) {
        alert('No submitted, ungraded students found for this deliverable in the selected period.');
        return;
    }

    btn.disabled = true;
    let done = 0, scored = 0;
    const failures = [];
    const BATCH_SIZE = 5;
    const updateBtn = () => { btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Grading ${done} / ${rows.length}…`; };
    updateBtn();

    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
        const batch = rows.slice(i, i + BATCH_SIZE);
        await Promise.allSettled(batch.map(async (sub) => {
            try {
                const result = await aiGradeSubmission(deliverableId, sub);
                if (result) { applyAiGrade(sub[0], result.total, result.feedbackText); scored++; }
                else failures.push('no Google Doc link');
            } catch (e) { failures.push(e.message || String(e)); }   // card keeps "—" / empty
            done++;
            updateBtn();
        }));
        // Brief pause between batches to be polite to the API
        if (i + BATCH_SIZE < rows.length) await new Promise(r => setTimeout(r, 600));
    }

    btn.innerHTML = `<i class="fas fa-check"></i> Graded ${scored} / ${done}`;
    btn.disabled = false;
    if (failures.length) {
        showToast(`AI grading: ${scored} scored, ${failures.length} failed. First error: ${failures[0]}` +
            (/No rubric configured/.test(failures[0]) ? ' (deploy the latest google-apps-script.js to this course)' : ''), 'error', 12000);
    } else {
        showToast(`AI grading complete — ${scored} students scored. Review grades, adjust if needed, then Save and Close.`, 'success', 6000);
    }
}

// ============================================
// GRADE ALL UNGRADED — every AI-gradable deliverable in the active course
// ============================================
// AI-grades and SAVES each submitted, ungraded doc (all periods), then shows a report.
// Ungraded work the AI can't grade is listed in the report for hand grading.
async function gradeAllUngraded() {
    const btn       = document.getElementById('gradeAllUngradedBtn');
    const courseKey = state.activeCourse;
    const course    = CONFIG.COURSES[courseKey];
    const dels      = TRACK_DELIVERABLES[courseKey] || [];
    const isUngraded = sub => sub[9] === null || sub[9] === undefined || sub[9] === '' || Number(sub[9]) === 0;

    // Latest completed, ungraded row per student per deliverable (No Count and unknown students skipped).
    const latest = {};
    (state.rawData?.deliverables || []).forEach(sub => {
        if (sub[7] !== 'completed') return;
        if (!state.students.find(s => s.email === sub[0])) return;
        if (isNoCount(sub[0], sub[2])) return;
        latest[sub[0] + '|' + sub[2]] = sub;
    });
    const ungraded = Object.values(latest).filter(isUngraded);

    const jobs = [], handGrade = [];
    dels.forEach(d => {
        const rows = ungraded.filter(sub => Number(sub[2]) === d.id);
        if (!rows.length) return;
        if (DOC_GRADABLE_IDS.has(d.id)) jobs.push({ d, rows });
        else handGrade.push({ d, rows });
    });
    const total = jobs.reduce((n, j) => n + j.rows.length, 0);

    if (!total && !handGrade.length) { showToast('Nothing to grade: no submitted, ungraded work in this course.', 'info'); return; }
    if (total && !confirm(`AI-grade and save ${total} submission${total === 1 ? '' : 's'} across ${jobs.length} deliverable${jobs.length === 1 ? '' : 's'} (all periods)?\n\nGrades are saved right away. Students see them in their portfolio. A report shows everything that was done.`)) return;

    const results = [];   // { label, name, period, score, max, status, detail }
    const nameOf  = email => state.students.find(s => s.email === email) || { name: email, period: '' };
    const label   = btn.innerHTML;
    btn.disabled  = true;
    let done = 0;
    const progress = () => { btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Grading ${done} / ${total}…`; };
    progress();

    try {
        for (const { d, rows } of jobs) {
            const max = course.deliverablePoints?.[d.id] ?? aiGradeCriteria(d.id, courseKey).reduce((s, c) => s + c.max, 0);
            const graded = [];
            for (let i = 0; i < rows.length; i += 5) {
                await Promise.allSettled(rows.slice(i, i + 5).map(async sub => {
                    const st = nameOf(sub[0]);
                    const r  = { label: d.label, name: st.name, period: st.period, max, score: null, status: 'failed', detail: '' };
                    try {
                        const out = await aiGradeSubmission(d.id, sub);
                        if (!out) r.detail = 'No Google Doc or text to grade';
                        else { r.score = out.total; graded.push({ email: sub[0], out, r }); }
                    } catch (e) { r.detail = e.message || String(e); }
                    results.push(r);
                    done++; progress();
                }));
                if (i + 5 < rows.length) await new Promise(res => setTimeout(res, 600));
            }
            if (!graded.length) continue;
            // Save this deliverable's grades in one request.
            try {
                const res = await fetch(course.apiUrl, {
                    method: 'POST', redirect: 'follow',
                    body: JSON.stringify({ action: 'saveGrades', grades: graded.map(g => ({
                        email: g.email, type: 'deliverable', assignmentId: d.id,
                        grade: g.out.total, feedback: g.out.feedbackText, title: d.label })) })
                });
                const data = await res.json();
                const missed = new Set((data.missed || []).map(m => (m.email || m).toString()));
                graded.forEach(g => {
                    if (!data.success) { g.r.detail = 'Save failed: ' + (data.error || 'unknown'); return; }
                    if (missed.has(g.email)) { g.r.detail = 'Save failed: no matching sheet row (wrong track?)'; return; }
                    g.r.status = 'saved';
                });
            } catch (e) {
                graded.forEach(g => { g.r.detail = 'Save failed: ' + e.message; });
            }
        }
    } finally {
        btn.disabled = false;
        btn.innerHTML = label;
    }

    handGrade.forEach(({ d, rows }) => rows.forEach(sub => {
        const st = nameOf(sub[0]);
        results.push({ label: d.label, name: st.name, period: st.period, max: course.deliverablePoints?.[d.id] ?? '', score: null, status: 'hand', detail: 'Not AI-gradable: grade in Grade Entry' });
    }));

    if (total) { await loadCourseData(); }
    showGradeAllReport(results, course.name || courseKey);
}

function showGradeAllReport(results, courseName) {
    let modal = document.getElementById('gradeAllReportModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'gradeAllReportModal';
        document.body.appendChild(modal);
    }
    const esc = t => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const order = { failed: 0, hand: 1, saved: 2 };
    results.sort((a, b) => order[a.status] - order[b.status] || a.label.localeCompare(b.label) ||
        (a.name.split(' ').pop() || '').localeCompare(b.name.split(' ').pop() || ''));
    const saved  = results.filter(r => r.status === 'saved').length;
    const failed = results.filter(r => r.status === 'failed').length;
    const hand   = results.filter(r => r.status === 'hand').length;
    const badge = r => r.status === 'saved'
        ? '<span style="color:#16a34a; font-weight:600;"><i class="fas fa-check"></i> Saved</span>'
        : r.status === 'hand'
        ? '<span style="color:#b45309; font-weight:600;"><i class="fas fa-user-edit"></i> Needs you</span>'
        : '<span style="color:#dc2626; font-weight:600;"><i class="fas fa-exclamation-triangle"></i> Failed</span>';
    const stamp = new Date().toLocaleString();
    window._gradeAllReportText = [`Grade All Ungraded: ${courseName}, ${stamp}`,
        `${saved} saved, ${failed} failed, ${hand} need hand grading`, '',
        'Status\tDeliverable\tStudent\tPeriod\tScore\tNote',
        ...results.map(r => [r.status, r.label, r.name, formatPeriod(r.period), r.score === null ? '' : `${r.score}/${r.max}`, r.detail].join('\t'))
    ].join('\n');
    modal.innerHTML = `
      <div class="modal-content" style="max-width: 1000px; max-height: 90vh;">
        <div class="modal-header">
          <h2><i class="fas fa-robot"></i> Grade All Ungraded: Report</h2>
          <button class="modal-close" onclick="document.getElementById('gradeAllReportModal').classList.remove('active')">&times;</button>
        </div>
        <div class="modal-body">
          <div style="display:flex; gap:16px; align-items:center; flex-wrap:wrap; margin-bottom:12px; font-size:14px;">
            <strong>${esc(courseName)}</strong><span style="color:var(--gray-500);">${esc(stamp)}</span>
            <span style="color:#16a34a;">${saved} saved</span>
            <span style="color:#dc2626;">${failed} failed</span>
            <span style="color:#b45309;">${hand} need hand grading</span>
            <button class="btn btn-secondary btn-small" style="margin-left:auto;" onclick="navigator.clipboard.writeText(window._gradeAllReportText).then(() => showToast('Report copied', 'success'))">
              <i class="fas fa-copy"></i> Copy Report
            </button>
          </div>
          ${results.length ? `
          <div style="overflow:auto; max-height:65vh;">
            <table class="student-table" style="font-size:13px;">
              <thead><tr><th>Status</th><th>Deliverable</th><th>Student</th><th>Period</th><th>Score</th><th>Note</th></tr></thead>
              <tbody>${results.map(r => `<tr>
                <td style="white-space:nowrap;">${badge(r)}</td><td>${esc(r.label)}</td><td>${esc(r.name)}</td>
                <td style="white-space:nowrap;">${esc(formatPeriod(r.period))}</td>
                <td style="white-space:nowrap;">${r.score === null ? '' : `${r.score} / ${r.max}`}</td>
                <td style="color:var(--gray-600);">${esc(r.detail)}</td></tr>`).join('')}</tbody>
            </table>
          </div>` : '<p>Nothing was graded.</p>'}
        </div>
      </div>`;
    modal.classList.add('active');
}

// Re-runs the AI grader for one student (e.g. after they update a submitted doc).
// Fills the card/row like the batch grader; the teacher reviews and saves.
async function regradeStudentWithAI(email, deliverableId, btn) {
    const sub = (state.rawData?.deliverables || []).filter(d => d[0] === email && d[2] == deliverableId).pop();
    if (!sub) {
        showToast('No submission found for this student — click Refresh and try again.', 'error', 6000);
        return;
    }
    const label = btn?.innerHTML;
    if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Grading…'; }
    try {
        const result = await aiGradeSubmission(deliverableId, sub);
        if (!result) throw new Error('No Google Doc or text found to grade');
        applyAiGrade(email, result.total, result.feedbackText);
        showToast(`Re-graded: ${result.total} pts. Review it, then Save.`, 'success', 6000);
    } catch (e) {
        showToast('AI re-grade failed: ' + e.message, 'error', 8000);
    } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = label; }
    }
}

// Button for review cards / table rows on AI-gradable deliverables.
function regradeButtonHtml(email, deliverableId) {
    if (!DOC_GRADABLE_IDS.has(deliverableId)) return '';
    return `<button type="button" title="Re-run the AI grader on this student's current work"
            onclick="event.stopPropagation(); regradeStudentWithAI('${email.replace(/'/g, "\\'")}', ${deliverableId}, this)"
            style="padding:4px 10px; background:white; color:var(--gray-700); border:1px solid var(--gray-300); border-radius:5px; font-size:12px; font-weight:600; cursor:pointer; white-space:nowrap;">
        <i class="fas fa-robot"></i> Re-grade with AI
    </button>`;
}

// ============================================
// LEADERBOARD
// ============================================

async function openLeaderboard() {
    const modal = document.getElementById('leaderboardModal');
    modal.classList.add('active');

    document.getElementById('leaderboardLoading').style.display = 'block';
    document.getElementById('leaderboardContent').style.display = 'none';
    document.getElementById('leaderboardWeek').textContent = state.currentWeek;

    try {
        const allData = await loadLeaderboardData();
        const classes = buildLeaderboardClasses(allData);
        renderLeaderboard(classes);
    } catch (error) {
        console.error('Failed to load leaderboard:', error);
        document.getElementById('leaderboardLoading').innerHTML = `
            <i class="fas fa-exclamation-triangle" style="color: var(--danger);"></i>
            <p>Failed to load leaderboard data. Please try again.</p>
        `;
    }
}

function closeLeaderboard() {
    document.getElementById('leaderboardModal').classList.remove('active');
}

async function loadLeaderboardData() {
    const [hsaerRes, frcRes] = await Promise.all([
        fetch(CONFIG.COURSES.hsaer.apiUrl + '?action=all&_t=' + Date.now()),
        fetch(CONFIG.COURSES.frc.apiUrl + '?action=all&_t=' + Date.now())
    ]);
    return {
        hsaer: await hsaerRes.json(),
        frc: await frcRes.json()
    };
}

function buildLeaderboardClasses(allData) {
    const classes = [
        buildClassData('6th Hour', allData.hsaer, CONFIG.COURSES.hsaer, 'hour6', 'fa-robot', 'hsaer'),
        buildClassData('7th Hour', allData.hsaer, CONFIG.COURSES.hsaer, 'hour7', 'fa-robot', 'hsaer'),
        buildClassData('FRC', allData.frc, CONFIG.COURSES.frc, null, 'fa-cogs', 'frc')
    ];

    // Sort by completion rate descending (best first)
    classes.sort((a, b) => b.completionRate - a.completionRate);

    // Assign ranks (handle ties)
    classes.forEach((cls, i) => {
        if (i === 0) cls.rank = 1;
        else if (cls.completionRate === classes[i - 1].completionRate) cls.rank = classes[i - 1].rank;
        else cls.rank = i + 1;
    });

    return classes;
}

function buildClassData(name, rawData, courseConfig, periodFilter, icon, courseId) {
    // Filter students to this class/period
    const students = (rawData.students || []).filter(row => {
        if (periodFilter) return row[3] === periodFilter;
        return true;
    });

    const studentEmails = new Set(students.map(s => s[0]));
    const studentCount = studentEmails.size;

    // Determine which weeks have passed their Friday 3pm deadline
    const pastDeadlineWeeks = [];
    for (let week = 1; week <= state.currentWeek; week++) {
        const weekStart = new Date(CONFIG.SEMESTER_START);
        weekStart.setDate(weekStart.getDate() + (week - 1) * 7);
        const fridayDeadline = new Date(weekStart);
        fridayDeadline.setDate(fridayDeadline.getDate() + 4);
        fridayDeadline.setHours(15, 0, 0, 0);
        if (new Date() > fridayDeadline) {
            pastDeadlineWeeks.push(week);
        }
    }

    // Build lookup sets for submitted work
    const completedDeliverables = new Set();
    (rawData.deliverables || []).forEach(d => {
        if (studentEmails.has(d[0]) && d[7] === 'completed') {
            completedDeliverables.add(d[0] + '-' + d[2]);
        }
    });

    // Calculate pending items per week
    let totalDueItems = 0;
    let totalSubmittedItems = 0;
    const pendingByWeek = [];

    pastDeadlineWeeks.forEach(week => {
        const weekItems = [];

        const dueDeliverable = deliverableForWeek(courseId, week);
        if (dueDeliverable !== null && isDeliverableRequired(courseId, dueDeliverable.id)) {
            let deliverablePending = 0;
            studentEmails.forEach(email => {
                if (!completedDeliverables.has(email + '-' + dueDeliverable.id)) deliverablePending++;
            });
            weekItems.push({ type: 'Deliverable', pending: deliverablePending });
            totalDueItems += studentCount;
            totalSubmittedItems += (studentCount - deliverablePending);
        }

        if (weekItems.length > 0) {
            pendingByWeek.push({ week, items: weekItems });
        }
    });

    const totalPending = totalDueItems - totalSubmittedItems;
    const completionRate = totalDueItems > 0
        ? Math.round((totalSubmittedItems / totalDueItems) * 1000) / 10
        : 100;

    return {
        name, icon, studentCount,
        totalPendingItems: totalPending,
        completionRate,
        pendingByWeek
    };
}

function renderLeaderboard(classes) {
    const content = document.getElementById('leaderboardContent');
    const winner = classes[0];

    const rankIcons = { 1: 'fa-trophy', 2: 'fa-medal', 3: 'fa-award' };
    const rankColors = { 1: '#F59E0B', 2: '#9CA3AF', 3: '#D97706' };

    function getRingColor(rate) {
        if (rate >= 90) return '#10b981';
        if (rate >= 70) return '#6366f1';
        if (rate >= 50) return '#f59e0b';
        return '#ef4444';
    }

    function getPendingClass(count) {
        if (count === 0) return 'pending-zero';
        if (count <= 2) return 'pending-low';
        if (count <= 5) return 'pending-med';
        return 'pending-high';
    }

    const circumference = 2 * Math.PI * 52; // r=52

    // Winner Banner
    let html = `
        <div class="leaderboard-winner-banner">
            <div class="winner-trophy"><i class="fas fa-trophy"></i></div>
            <div class="winner-text">
                <strong>${winner.name} is leading the pack!</strong>
                <span>${winner.completionRate}% completion rate &middot; Only ${winner.totalPendingItems} pending items</span>
            </div>
        </div>
    `;

    // Podium Cards
    html += '<div class="leaderboard-podium">';
    classes.forEach(cls => {
        const offset = circumference - (cls.completionRate / 100) * circumference;
        const ringColor = getRingColor(cls.completionRate);
        html += `
            <div class="podium-card podium-rank-${cls.rank}">
                <div class="podium-medal"><i class="fas ${rankIcons[cls.rank]}"></i></div>
                <div class="podium-rank-label">#${cls.rank}</div>
                <h3 class="podium-class-name">
                    <i class="fas ${cls.icon}" style="font-size: 14px; color: var(--gray-400); margin-right: 4px;"></i>
                    ${cls.name}
                </h3>
                <div class="podium-ring">
                    <svg viewBox="0 0 120 120">
                        <circle class="ring-bg" cx="60" cy="60" r="52"/>
                        <circle class="ring-fill" cx="60" cy="60" r="52"
                                style="stroke: ${ringColor}; stroke-dasharray: ${circumference}; stroke-dashoffset: ${offset}"/>
                    </svg>
                    <div class="ring-label" style="color: ${ringColor};">${cls.completionRate}%</div>
                </div>
                <div class="podium-stats">
                    <div class="podium-stat">
                        <span class="stat-num">${cls.totalPendingItems}</span>
                        <span class="stat-desc">pending</span>
                    </div>
                    <div class="podium-stat">
                        <span class="stat-num">${cls.studentCount}</span>
                        <span class="stat-desc">students</span>
                    </div>
                </div>
            </div>
        `;
    });
    html += '</div>';

    // Week-by-Week Breakdown Table
    const allWeeks = [];
    classes.forEach(cls => {
        cls.pendingByWeek.forEach(w => {
            if (!allWeeks.includes(w.week)) allWeeks.push(w.week);
        });
    });
    allWeeks.sort((a, b) => a - b);

    // Display order: always 6th Hour, 7th Hour, FRC regardless of rank
    const displayOrder = ['6th Hour', '7th Hour', 'FRC'];
    const orderedClasses = displayOrder.map(name => classes.find(c => c.name === name)).filter(Boolean);

    html += `
        <div class="leaderboard-breakdown">
            <h3><i class="fas fa-list-ol" style="color: var(--primary);"></i> Pending Submissions by Week</h3>
            <table class="breakdown-table">
                <thead>
                    <tr>
                        <th style="text-align: left;">Item</th>
                        ${orderedClasses.map(c => `<th>${c.name}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
    `;

    allWeeks.forEach(week => {
        html += `<tr class="week-header"><td colspan="${orderedClasses.length + 1}">Week ${week}</td></tr>`;

        // Deliverable row
        const delCounts = orderedClasses.map(cls => {
            const weekData = cls.pendingByWeek.find(w => w.week === week);
            const item = weekData ? weekData.items.find(i => i.type === 'Deliverable') : null;
            return item !== undefined && item !== null ? item.pending : null;
        });

        if (delCounts.some(c => c !== null)) {
            const validDels = delCounts.filter(c => c !== null);
            const minDel = Math.min(...validDels);

            html += `<tr>
                <td><i class="fas fa-file-alt" style="color: var(--gray-400); margin-right: 6px;"></i>Deliverable</td>
                ${delCounts.map(count => {
                    if (count === null) return '<td style="color: var(--gray-300);">—</td>';
                    const isBest = count === minDel && validDels.filter(c => c === minDel).length < validDels.length;
                    return `<td${isBest ? ' class="best-in-row"' : ''}>
                        <span class="pending-pill ${getPendingClass(count)}">${count}</span>
                    </td>`;
                }).join('')}
            </tr>`;
        }
    });

    html += '</tbody></table></div>';

    content.innerHTML = html;
    document.getElementById('leaderboardLoading').style.display = 'none';
    content.style.display = 'block';
}

// ============================================
// WEEK SETTINGS MODAL
// ============================================
async function openWeekSettings() {
    const modal = document.getElementById('weekSettingsModal');
    if (!modal) return;

    // Show auto-calculated week
    const now = new Date();
    const diffWeeks = Math.floor(Math.floor((now - CONFIG.SEMESTER_START) / (1000 * 60 * 60 * 24)) / 7) + 1;
    const autoWeek = Math.min(Math.max(1, diffWeeks), 38);
    document.getElementById('autoWeekDisplay').textContent = autoWeek;

    // Set override dropdown
    const overrideSelect = document.getElementById('weekOverrideSelect');
    overrideSelect.value = weekSettings.currentWeekOverride !== null ? weekSettings.currentWeekOverride : '';

    // Populate deliverables, quiz toggles, and version fields for all three tracks
    for (const courseId of ['hsaer', '8aer', 'dbl']) {
        // Deliverables table (keyed by deliverable ID)
        const deliverables = TRACK_DELIVERABLES[courseId] || [];
        const delTbody = document.getElementById(courseId + 'DeliverableSettingsBody');
        delTbody.innerHTML = '';
        if (deliverables.length === 0) {
            delTbody.innerHTML = `<tr><td colspan="2" style="padding: 10px; color: var(--gray-400); font-style: italic; font-size: 13px; text-align: center;">Not yet configured</td></tr>`;
        } else {
            for (const d of deliverables) {
                const skipDel = (weekSettings[courseId].skipDeliverables || []).includes(d.id);
                delTbody.innerHTML += `<tr>
                    <td style="padding: 8px 10px; font-weight: 600; white-space: nowrap;">${d.label}</td>
                    <td style="padding: 8px 10px; text-align: center;">
                        <input type="checkbox" id="skipDel_${courseId}_${d.id}" ${skipDel ? 'checked' : ''}>
                    </td>
                </tr>`;
            }
        }

        // Quiz toggle + key selector
        {
            const suffix = courseId === '8aer' ? '_8aer' : courseId === 'dbl' ? '_dbl' : '';
            const quizToggle = document.getElementById('quizEnabledToggle' + suffix);
            if (quizToggle) quizToggle.checked = weekSettings[courseId].quizEnabled || false;
            const quizKeySelect = document.getElementById('quizKeySelect' + suffix);
            if (quizKeySelect) quizKeySelect.value = weekSettings[courseId].quizKey || 'edp_quiz';
        }

        // Version display fields
        const codeVersionEl = document.getElementById('codeVersion_' + courseId);
        if (codeVersionEl) codeVersionEl.textContent = CONFIG.COURSES[courseId].currentAppVersion || '—';
        const hiddenEl = document.getElementById('expectedVersion_' + courseId);
        if (hiddenEl) hiddenEl.value = weekSettings[courseId]?.expectedVersion || '';
    }

    modal.classList.add('active');

    // Fetch backend versions for all three tracks in parallel
    await Promise.all(['hsaer', '8aer', 'dbl'].map(async courseId => {
        try {
            const cfg = await fetch(CONFIG.COURSES[courseId].apiUrl + '?action=getConfig&_t=' + Date.now()).then(r => r.json());
            const backendEl = document.getElementById('backendVersion_' + courseId);
            const current   = CONFIG.COURSES[courseId].currentAppVersion;
            const stored    = cfg.expectedVersion || '(not set)';
            if (backendEl) {
                backendEl.textContent = stored;
                backendEl.style.color = (cfg.expectedVersion && cfg.expectedVersion === current) ? 'var(--success)' : 'var(--danger)';
            }
        } catch(e) {
            const el = document.getElementById('backendVersion_' + courseId);
            if (el) { el.textContent = 'fetch failed'; el.style.color = 'var(--danger)'; }
        }
    }));
}

function setExpectedVersion(courseId) {
    const current = CONFIG.COURSES[courseId].currentAppVersion;
    const hiddenEl   = document.getElementById('expectedVersion_' + courseId);
    const backendEl  = document.getElementById('backendVersion_' + courseId);
    if (hiddenEl)  hiddenEl.value    = current;
    if (backendEl) { backendEl.textContent = current; backendEl.style.color = 'var(--success)'; }
}

function closeWeekSettings() {
    document.getElementById('weekSettingsModal').classList.remove('active');
}

async function applyWeekSettings() {
    // Current week override
    const overrideVal = document.getElementById('weekOverrideSelect').value;
    weekSettings.currentWeekOverride = overrideVal ? parseInt(overrideVal) : null;

    // Read DOM values for all three tracks (modal renders all simultaneously)
    for (const courseId of ['hsaer', '8aer', 'dbl']) {
        // Deliverables (keyed by deliverable ID)
        weekSettings[courseId].skipDeliverables = [];
        for (const d of (TRACK_DELIVERABLES[courseId] || [])) {
            if (document.getElementById(`skipDel_${courseId}_${d.id}`)?.checked) weekSettings[courseId].skipDeliverables.push(d.id);
        }

        weekSettings[courseId].expectedVersion = document.getElementById(`expectedVersion_${courseId}`)?.value.trim() || '';

        {
            const suffix = courseId === '8aer' ? '_8aer' : courseId === 'dbl' ? '_dbl' : '';
            weekSettings[courseId].quizEnabled = document.getElementById('quizEnabledToggle' + suffix)?.checked || false;
            weekSettings[courseId].quizKey     = document.getElementById('quizKeySelect' + suffix)?.value || 'edp_quiz';
        }
    }

    saveWeekSettings();
    calculateCurrentWeek();

    // Save all three tracks to their respective backends in parallel
    const saveBtn = document.querySelector('#weekSettingsModal .btn-primary');
    const originalHTML = saveBtn.innerHTML;
    saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    saveBtn.disabled = true;

    try {
        await Promise.all(['hsaer', '8aer', 'dbl'].map(courseId => {
            const body = {
                action: 'setConfig',
                token: CONFIG.TEACHER_TOKEN,
                skipDeliverableWeeks: weekSettings[courseId].skipDeliverables,
                expectedVersion:      weekSettings[courseId].expectedVersion
                // deliverableDueDates removed — now driven by schedule-data.json
            };
            body.quizEnabled = weekSettings[courseId].quizEnabled;
            body.quizKey     = weekSettings[courseId].quizKey || 'edp_quiz';
            return fetch(CONFIG.COURSES[courseId].apiUrl, { method: 'POST', body: JSON.stringify(body) });
        }));
        saveBtn.innerHTML = '<i class="fas fa-check"></i> Saved!';
        setTimeout(() => {
            saveBtn.innerHTML = originalHTML;
            saveBtn.disabled = false;
            closeWeekSettings();
            if (state.rawData) {
                state.students = processStudentData(state.rawData);
                renderStudentTable();
                updateStats();
            }
        }, 1000);
    } catch(e) {
        saveBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Backend error — saved locally only';
        saveBtn.disabled = false;
        setTimeout(() => { saveBtn.innerHTML = originalHTML; closeWeekSettings(); }, 2500);
    }
}

// ============================================
// DESIGN BRIEF AI GRADER
// ============================================

async function openD0Grader(email, content, studentName) {
    const overlay = document.getElementById('designBriefOverlay');
    const frame   = document.getElementById('designBriefFrame');
    const panel   = document.getElementById('designBriefGradesPanel');
    const subtitle = document.getElementById('designBriefSubtitle');

    subtitle.textContent = studentName + ' — Career Ready Practices Reflection';
    frame.src = 'about:blank';
    frame.style.display = 'none';
    overlay.style.display = 'flex';

    panel.innerHTML = `<div style="padding:20px;color:var(--gray-500);">
        <i class="fas fa-spinner fa-spin"></i> Grading with AI…</div>`;

    try {
        const course = CONFIG.COURSES['hsaer'];
        const res = await fetch(course.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({ action: 'gradeDesignBrief', token: CONFIG.TEACHER_TOKEN, email, content, deliverableId: 0 })
        });
        const data = await res.json();
        if (data.success) {
            panel.innerHTML = renderBriefGradesPanel(email, 0, data.grades);
        } else {
            panel.innerHTML = `<div style="padding:20px;color:var(--danger);">Error: ${data.error || 'Unknown error'}</div>`;
        }
    } catch(e) {
        panel.innerHTML = `<div style="padding:20px;color:var(--danger);">Network error: ${e.message}</div>`;
    }
}

async function openDesignBriefGrader(email, deliverableId, docUrl, deliverableTitle, studentName) {
    const overlay = document.getElementById('designBriefOverlay');
    const frame   = document.getElementById('designBriefFrame');
    const panel   = document.getElementById('designBriefGradesPanel');
    const subtitle = document.getElementById('designBriefSubtitle');

    // Extract doc ID for the preview URL
    const idMatch = docUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
    const previewUrl = idMatch
        ? 'https://docs.google.com/document/d/' + idMatch[1] + '/preview'
        : docUrl;

    subtitle.textContent = studentName + ' — ' + deliverableTitle;
    frame.src = previewUrl;
    panel.innerHTML = `
        <div style="text-align:center; padding:48px 20px; color:var(--gray-400);">
            <i class="fas fa-spinner fa-spin" style="font-size:28px; margin-bottom:14px; display:block;"></i>
            <p style="font-size:14px;">Running AI grading…</p>
            <p style="font-size:12px; margin-top:6px; color:var(--gray-300);">This may take 10–20 seconds</p>
        </div>`;
    overlay.style.display = 'block';

    try {
        const course = CONFIG.COURSES[state.activeCourse] || CONFIG.COURSES['hsaer'];
        const res = await fetch(course.apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify({ action: 'gradeDesignBrief', token: CONFIG.TEACHER_TOKEN, email, docUrl, deliverableId })
        });
        const data = await res.json();
        if (data.success) {
            panel.innerHTML = renderBriefGradesPanel(email, deliverableId, data.grades, state.activeCourse);
        } else {
            panel.innerHTML = `<div style="padding:20px; color:#b91c1c; background:#fef2f2; border-radius:8px; font-size:13px;">
                <strong>Error:</strong> ${data.error || 'Unknown error'}</div>`;
        }
    } catch(err) {
        panel.innerHTML = `<div style="padding:20px; color:#b91c1c; background:#fef2f2; border-radius:8px; font-size:13px;">
            <strong>Network error:</strong> ${err.message}</div>`;
    }
}

function closeDesignBriefGrader() {
    const overlay = document.getElementById('designBriefOverlay');
    overlay.style.display = 'none';
    document.getElementById('designBriefFrame').src = 'about:blank';
}

function renderBriefGradesPanel(email, deliverableId, grades, courseKey) {
    const allCriteria = BRIEF_CRITERIA[deliverableId] || [];
    // 8AER does not grade the design_statement section (§5)
    const criteria = allCriteria.filter(c => !(c.skipFor8AER && courseKey === '8aer'));
    const maxTotal  = criteria.reduce((s, c) => s + c.max, 0);
    let aiTotal = 0;
    let hasManual = false;

    const rows = criteria.map(c => {
        const g = grades[c.id] || {};
        const isManual = g.score === null || g.score === undefined;
        const scoreVal = isManual ? '' : Math.min(Number(g.score) || 0, c.max);
        if (!isManual) aiTotal += Number(scoreVal);
        else hasManual = true;

        const escapedFeedback = (g.feedback||'').replace(/&/g,'&amp;').replace(/</g,'&lt;');
        return `<div style="border:1px solid var(--gray-200); border-radius:6px; padding:11px 12px; margin-bottom:9px; ${isManual ? 'background:#fffbeb; border-color:#fbbf24;' : ''}">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:${g.feedback ? '7px' : '0'};">
                <span style="font-size:12px; font-weight:700; color:var(--gray-700);">${c.label}</span>
                <div style="display:flex; align-items:center; gap:4px; flex-shrink:0;">
                    <input type="number" class="brief-score-input" data-id="${c.id}" data-max="${c.max}"
                           data-label="${c.label}"
                           value="${scoreVal}" min="0" max="${c.max}" step="1"
                           oninput="tallyBriefScore()"
                           style="width:44px; padding:3px 6px; border:1px solid ${isManual ? '#fbbf24' : 'var(--gray-300)'}; border-radius:4px; text-align:center; font-size:13px; font-weight:700;">
                    <span style="font-size:12px; color:var(--gray-400);">/ ${c.max}</span>
                </div>
            </div>
            ${g.feedback ? `<textarea class="brief-feedback-text" data-id="${c.id}"
                style="width:100%; font-size:12px; color:var(--gray-600); line-height:1.5; border:1px solid var(--gray-200); border-radius:4px; padding:5px 7px; resize:vertical; background:var(--gray-50); box-sizing:border-box;"
                rows="3">${escapedFeedback}</textarea>` : ''}
            ${isManual ? `<p style="font-size:11px; color:#92400e; margin-top:5px; margin-bottom:0;"><i class="fas fa-exclamation-triangle"></i> Manually verify</p>` : ''}
        </div>`;
    }).join('');

    const escapedEmail = email.replace(/'/g, "\\'");
    return `
        <div style="margin-bottom:14px; padding:10px 12px; background:var(--gray-50); border-radius:6px; border:1px solid var(--gray-200); font-size:12px; color:var(--gray-600); line-height:1.5;">
            <strong style="color:var(--gray-700);">AI-suggested scores.</strong>
            Review the doc on the left and adjust any score before saving.
            ${hasManual ? '<br><span style="color:#92400e;"><i class="fas fa-exclamation-triangle"></i> Yellow rows require manual verification (images).</span>' : ''}
        </div>
        ${rows}
        <div style="border-top:2px solid var(--gray-200); padding-top:14px; margin-top:4px; display:flex; justify-content:space-between; align-items:center;">
            <div>
                <span style="font-size:12px; color:var(--gray-500);">Total: </span>
                <span id="briefScoreTotal" style="font-size:22px; font-weight:900; color:var(--primary);">${aiTotal}</span>
                <span style="font-size:13px; color:var(--gray-400);"> / ${maxTotal}</span>
            </div>
            <button onclick="applyAndSaveBriefGrade('${escapedEmail}', ${deliverableId})"
                    style="padding:9px 22px; background:var(--primary); color:white; border:none; border-radius:6px; font-size:13px; font-weight:600; cursor:pointer;">
                <i class="fas fa-save"></i> Apply Grade & Save
            </button>
        </div>`;
}

function tallyBriefScore() {
    let total = 0;
    document.querySelectorAll('.brief-score-input').forEach(inp => {
        total += Math.min(parseInt(inp.value) || 0, parseInt(inp.dataset.max) || 0);
    });
    const el = document.getElementById('briefScoreTotal');
    if (el) el.textContent = total;
}

async function applyAndSaveBriefGrade(email, deliverableId) {
    let total = 0;
    const lines = [];
    document.querySelectorAll('.brief-score-input').forEach(inp => {
        const score = Math.min(parseInt(inp.value) || 0, parseInt(inp.dataset.max) || 0);
        total += score;
        const label    = inp.dataset.label || inp.dataset.id;
        const max      = inp.dataset.max;
        const feedbackEl = document.querySelector(`.brief-feedback-text[data-id="${inp.dataset.id}"]`);
        const feedback = feedbackEl ? feedbackEl.value.trim() : '';
        lines.push(`${label}: ${score}/${max}${feedback ? ' — ' + feedback : ''}`);
    });
    const feedbackText = lines.join('\n') + `\n\nTotal: ${total} pts`;

    const gradeInput = document.querySelector(`.grade-input[data-type="deliverable"][data-id="${deliverableId}"][data-email="${email}"]`);
    if (gradeInput) gradeInput.value = total;

    const feedbackInput = document.querySelector(`.feedback-input[data-type="deliverable"][data-id="${deliverableId}"][data-email="${email}"]`);
    if (feedbackInput) feedbackInput.value = feedbackText;

    closeDesignBriefGrader();
    await saveStudentGrades();
    showToast(`Design Brief grade saved: ${total} pts`);
}

// ============================================
// KEY COMMAND PROJECTOR BOARD
// ============================================
// Reads the public keyCommandBoard action from every course backend (no student emails are
// returned). One board per drill level, ranked by fastest time (each miss adds 3 s in the game).
// Shows the overall top 10 and the top 5 in each class hour, rotating to the next drill every
// 15 seconds. Data refreshes every minute.
const KC_BOARD = { dataTimer: null, rotateTimer: null, all: 10, perClass: 5, drills: {}, keys: [], idx: 0, status: '' };
const KC_COURSE_SHORT = { hsaer: 'HS AE&R', '8aer': '8th AE&R', dbl: 'Design & Build Lab' };
const KC_MODES = [['hunt', 'Key Hunt'], ['numpad', 'Numpad Entry'], ['combo', 'Shortcut Scenarios'], ['workflow', 'CAD Workflows'], ['files', 'File Missions']];
const KC_LEVELS = ['Guided', 'Fading', 'Blind'];
const KC_DRILL_KEYS = KC_MODES.flatMap(([m]) => [1, 2, 3].map(l => m + '-' + l));
const KC_ROTATE_MS = 15000;

function kcPeriodNum(p) { const m = String(p == null ? '' : p).match(/\d+/); return m ? +m[0] : null; }
function kcOrdinal(n) { return n + ((n % 100 >= 11 && n % 100 <= 13) ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] || 'th')); }
function kcEsc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
function kcDrillLabel(k) { const [m, l] = k.split('-'); return (KC_MODES.find(x => x[0] === m) || [m, m])[1] + ' · Level ' + l + ' ' + (KC_LEVELS[l - 1] || ''); }
function kcTime(s) { s = Number(s) || 0; return s >= 60 ? Math.floor(s / 60) + ':' + (s % 60).toFixed(1).padStart(4, '0') : s.toFixed(1) + 's'; }

function openKeyCommandBoard() {
    document.getElementById('kcBoard').hidden = false;
    document.documentElement.style.overflow = 'hidden';   // no page scrollbars behind the board
    loadKeyCommandBoard();
    clearInterval(KC_BOARD.dataTimer);
    KC_BOARD.dataTimer = setInterval(loadKeyCommandBoard, 60000);
    kcRestartRotation();
    document.addEventListener('keydown', kcBoardKey);
}

function closeKeyCommandBoard() {
    document.getElementById('kcBoard').hidden = true;
    document.documentElement.style.overflow = '';
    clearInterval(KC_BOARD.dataTimer); KC_BOARD.dataTimer = null;
    clearInterval(KC_BOARD.rotateTimer); KC_BOARD.rotateTimer = null;
    document.removeEventListener('keydown', kcBoardKey);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}

function kcBoardKey(e) {
    if (e.key === 'Escape' && !document.fullscreenElement) closeKeyCommandBoard();
    else if (e.key === 'ArrowRight') kcStep(1);
    else if (e.key === 'ArrowLeft') kcStep(-1);
}

function kcRestartRotation() {
    clearInterval(KC_BOARD.rotateTimer);
    KC_BOARD.rotateTimer = setInterval(() => kcStep(1, true), KC_ROTATE_MS);
}

function kcStep(dir, auto) {
    if (!KC_BOARD.keys.length) return;
    KC_BOARD.idx = (KC_BOARD.idx + dir + KC_BOARD.keys.length) % KC_BOARD.keys.length;
    if (!auto) kcRestartRotation();   // a manual step gets a full 15 s on screen
    renderKeyCommandBoard();
}

function toggleKeyCommandFullscreen() {
    const el = document.getElementById('kcBoard');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
}

async function loadKeyCommandBoard() {
    const courses = Object.keys(CONFIG.COURSES).filter(k => CONFIG.COURSES[k].apiUrl && KC_COURSE_SHORT[k]);
    const results = await Promise.all(courses.map(async course => {
        try {
            const res = await fetch(`${CONFIG.COURSES[course].apiUrl}?action=keyCommandBoard&_t=${Date.now()}`);
            const data = await res.json();
            if (!data.success) throw new Error(data.error || 'failed');
            return { course, drills: data.drills || {} };
        } catch (e) {
            return { course, failed: true, drills: {} };
        }
    }));
    if (document.getElementById('kcBoard').hidden) return;

    const drills = {};
    results.forEach(r => Object.keys(r.drills).forEach(k =>
        r.drills[k].forEach(p => (drills[k] = drills[k] || []).push({ ...p, course: r.course }))));
    Object.values(drills).forEach(list => list.sort((a, b) => a.time - b.time));
    const current = KC_BOARD.keys[KC_BOARD.idx];
    KC_BOARD.drills = drills;
    KC_BOARD.keys = KC_DRILL_KEYS.filter(k => drills[k] && drills[k].length);
    KC_BOARD.idx = Math.max(0, KC_BOARD.keys.indexOf(current));

    const down = results.filter(r => r.failed).map(r => KC_COURSE_SHORT[r.course]);
    const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    KC_BOARD.status = `Updated ${time}` + (down.length ? ` · could not reach ${down.join(', ')}` : '');
    renderKeyCommandBoard();
}

function renderKeyCommandBoard() {
    document.getElementById('kcBoardStatus').textContent = KC_BOARD.status;
    const key = KC_BOARD.keys[KC_BOARD.idx];
    document.getElementById('kcDrillName').textContent = key ? kcDrillLabel(key) : 'No times yet';
    document.getElementById('kcDrillPos').textContent = KC_BOARD.keys.length > 1 ? `${KC_BOARD.idx + 1} of ${KC_BOARD.keys.length} drills` : '';
    const players = key ? KC_BOARD.drills[key] : [];

    const groups = {};
    players.forEach(p => {
        const n = kcPeriodNum(p.period);
        if (n == null) return;
        const gk = p.course + '|' + n;
        (groups[gk] = groups[gk] || { course: p.course, hour: n, players: [] }).players.push(p);
    });
    const order = Object.keys(KC_COURSE_SHORT);
    const classes = Object.values(groups).sort((a, b) => a.hour - b.hour || order.indexOf(a.course) - order.indexOf(b.course));

    document.getElementById('kcAllCard').innerHTML =
        `<h2>All Classes <small>${players.length} player${players.length === 1 ? '' : 's'}</small></h2>` +
        kcList(players.slice(0, KC_BOARD.all), true);
    document.getElementById('kcClasses').innerHTML = classes.map(c =>
        `<section class="kc-card"><h2>${kcOrdinal(c.hour)} Hour <small>${kcEsc(KC_COURSE_SHORT[c.course])}</small></h2>` +
        kcList(c.players.slice(0, KC_BOARD.perClass), false) + `</section>`).join('');
}

function kcList(list, showClass) {
    if (!list.length) return `<p class="kc-empty">No times yet.</p>`;
    return '<ol>' + list.map((p, i) => {
        const n = kcPeriodNum(p.period);
        const cls = showClass ? `<small>${n != null ? kcOrdinal(n) + ' Hour · ' : ''}${kcEsc(KC_COURSE_SHORT[p.course])}</small>` : '';
        return `<li><span class="kc-rank">${i + 1}</span><span class="kc-name">${kcEsc(p.name)}${cls}</span>` +
            `<span class="kc-pts"></span><span class="kc-stars">${kcTime(p.time)}</span></li>`;
    }).join('') + '</ol>';
}

window.openKeyCommandBoard = openKeyCommandBoard;
window.closeKeyCommandBoard = closeKeyCommandBoard;
window.loadKeyCommandBoard = loadKeyCommandBoard;
window.toggleKeyCommandFullscreen = toggleKeyCommandFullscreen;
window.kcStep = kcStep;

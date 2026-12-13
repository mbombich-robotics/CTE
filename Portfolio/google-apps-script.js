/**
 * Robotics Portfolio - Google Apps Script Backend
 *
 * SETUP INSTRUCTIONS:
 * 1. Create a new Google Sheet
 * 2. Go to Extensions > Apps Script
 * 3. Delete the default code and paste this entire file
 * 4. Save the project (give it a name like "Robotics Portfolio Backend")
 * 5. Click "Deploy" > "New deployment"
 * 6. Select "Web app" as the type
 * 7. Set "Execute as" to "Me"
 * 8. Set "Who has access" to "Anyone" (or "Anyone with Google account" for more security)
 * 9. Click "Deploy" and authorize when prompted
 * 10. Copy the Web App URL and paste it into app.js CONFIG.SHEETS_API_URL
 *
 * The script will automatically create the necessary sheets on first run.
 */

// ============================================
// CONFIGURATION
// ============================================
const BACKEND_VERSION = 'v2.15.4';

// Shared secret — must match CONFIG.TEACHER_TOKEN in teacher-portal.js
const TEACHER_TOKEN = 'rp-portal-teach-2026';

// Daily AI feedback limit per student (doc rubric feedback button).
// Resets at midnight. Change this number to raise or lower the cap.
const DAILY_AI_FEEDBACK_LIMIT = 5;

const SHEET_NAMES = {
  STUDENTS: 'Students',
  REFLECTIONS: 'Weekly Reflections',
  DELIVERABLES: 'Deliverables',
  EVIDENCE: 'Evidence',
  CONFIG: 'Config',
  LOG: 'Activity Log',
  QUIZ: 'Quiz'
};

// ============================================
// AI TUTOR — LESSON CONFIGS
// Each lesson defines: unit info, step sequence (with gate questions),
// and the confidential target code the AI uses to guide students.
// To add a new unit: copy the 'unit5_motors' block and fill in the fields.
// ============================================
const TUTOR_LESSONS = {
  // TODO: unit5_motors steps and targetCode need rewriting for Pico 2W / MicroPython
  'unit5_motors': {
    unit: 'Unit 4 — Programming, Electronics & Sensors',
    title: 'Robot Motor Control Library',
    board: 'Raspberry Pi Pico 2W',
    language: 'MicroPython',
    objective: 'Build a complete motor control library for the class robot from scratch, one function at a time. By the end you will have a working sketch with forward, backward, stop, pivot, distance sensing, encoder tracking, and closed-loop straight driving.',
    steps: [
      { title: 'Declare pin constants',
        detail: 'Define all motor, encoder, ultrasonic, servo, and IR sensor pins as const uint8_t variables at the top of the sketch, before setup().',
        gateQuestion: 'What is const uint8_t and why use it instead of writing the number 6 directly in your code everywhere?' },
      { title: 'Configure pinMode in setup()',
        detail: 'Call pinMode() for each motor direction pin (OUTPUT) and each encoder pin (INPUT_PULLUP).',
        gateQuestion: 'What happens at runtime if you forget to call pinMode for an output pin? Test it.' },
      { title: 'Write driveForward(speed)',
        detail: 'A function that sets the INA/INB direction pins and calls analogWrite on both PWM pins to drive both motors forward.',
        gateQuestion: 'What is the valid range for the speed parameter? What does analogWrite do with a value outside 0–255?' },
      { title: 'Write driveBackward(speed)',
        detail: 'Same structure as driveForward but with direction pins reversed for both motors.',
        gateQuestion: 'What is the only thing that changes between driveForward and driveBackward?' },
      { title: 'Write stopMotors()',
        detail: 'Cut power to both motors completely — both direction pins LOW, both PWM pins 0.',
        gateQuestion: 'What is the difference between stopping by setting both direction pins LOW vs just setting PWM to 0? Try both.' },
      { title: 'Write pivotLeft() and pivotRight()',
        detail: 'Spin the robot in place by driving one wheel forward and the other backward.',
        gateQuestion: 'What is the difference between a pivot turn and an arc turn? When is each useful?' },
      { title: 'Write readDistance()',
        detail: 'Fire a 10 µs ultrasonic pulse on the TRIG pin and measure the echo duration to return distance in centimeters.',
        gateQuestion: 'The formula divides the echo duration by 58. Where does 58 come from — what physics is behind it?' },
      { title: 'Add encoder variables and ISRs',
        detail: 'Declare two volatile long variables for encoder counts, write ISR functions that increment them, and attach them with attachInterrupt() on RISING edge of channel A.',
        gateQuestion: 'Why must encoder count variables be declared volatile? What happens to the program if you forget?' },
      { title: 'Write driveStraight() with P-controller',
        detail: 'Drive forward a target number of encoder ticks. Use a proportional error term (left ticks minus right ticks) to trim the faster motor down and the slower motor up.',
        gateQuestion: 'What happens if KP is too high? Too low? How would you tune it on the real robot?' }
    ],
    targetCode: `// VHS Robotics — Master Codebase for Arduino Nano RP2040 Connect
// Motor driver: L298N-style (INA/INB direction + PWM speed)

#include <Servo.h>
#include <Arduino.h>

#undef A4
#define A4 18

// PIN MAP
const uint8_t MTR_R_INA    = 6;
const uint8_t MTR_R_INB    = 4;
const uint8_t MTR_R_PWM    = 3;
const uint8_t MTR_R_QUAD_A = 9;
const uint8_t MTR_R_QUAD_B = 10;
const uint8_t MTR_L_INA    = 8;
const uint8_t MTR_L_INB    = 7;
const uint8_t MTR_L_PWM    = 5;
const uint8_t MTR_L_QUAD_A = 11;
const uint8_t MTR_L_QUAD_B = 12;
const uint8_t USONIC_TRIG  = 15;
const uint8_t USONIC_ECHO  = 13;
const uint8_t SCAN_SERVO_PIN    = A4;
const uint8_t GRIPPER_SERVO_PIN = 19;
const uint8_t IR_1 = A2;
const uint8_t IR_2 = 0;
const uint8_t IR_3 = 2;
const uint8_t IR_4 = 1;
const uint8_t IR_5 = A3;
const uint8_t MTR_R_CS = A3;
const uint8_t MTR_L_CS = A1;

// ENCODER GLOBALS
volatile long encoderRight = 0;
volatile long encoderLeft  = 0;
void rightEncoderISR() { encoderRight++; }
void leftEncoderISR()  { encoderLeft++;  }

// TUNING
const int   BASE_SPEED   = 150;
const int   TURN_SPEED   = 180;
const long  TICKS_PER_CM = 20;
const float STRAIGHT_KP  = 2.0;

void setup() {
  Serial.begin(115200);
  while (!Serial && millis() < 3000);
  pinMode(MTR_R_INA, OUTPUT); pinMode(MTR_R_INB, OUTPUT); pinMode(MTR_R_PWM, OUTPUT);
  pinMode(MTR_L_INA, OUTPUT); pinMode(MTR_L_INB, OUTPUT); pinMode(MTR_L_PWM, OUTPUT);
  pinMode(MTR_R_QUAD_A, INPUT_PULLUP); pinMode(MTR_R_QUAD_B, INPUT_PULLUP);
  pinMode(MTR_L_QUAD_A, INPUT_PULLUP); pinMode(MTR_L_QUAD_B, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(MTR_R_QUAD_A), rightEncoderISR, RISING);
  attachInterrupt(digitalPinToInterrupt(MTR_L_QUAD_A), leftEncoderISR,  RISING);
  pinMode(USONIC_TRIG, OUTPUT); pinMode(USONIC_ECHO, INPUT);
  digitalWrite(USONIC_TRIG, LOW);
  stopMotors();
}

void loop() {
  driveStraight(BASE_SPEED, 50 * TICKS_PER_CM);
  stopMotors();
  delay(2000);
}

void driveStraight(int speed, long targetTicks) {
  noInterrupts(); encoderLeft = 0; encoderRight = 0; interrupts();
  while (true) {
    long L, R;
    noInterrupts(); L = encoderLeft; R = encoderRight; interrupts();
    if (L >= targetTicks || R >= targetTicks) break;
    long error = L - R;
    int leftSpeed  = constrain(speed - (int)(STRAIGHT_KP * error), 0, 255);
    int rightSpeed = constrain(speed + (int)(STRAIGHT_KP * error), 0, 255);
    setMotorSpeeds(leftSpeed, rightSpeed);
    delay(10);
  }
  stopMotors();
}

void setMotorSpeeds(int leftSpeed, int rightSpeed) {
  digitalWrite(MTR_L_INA, LOW); digitalWrite(MTR_L_INB, HIGH);
  analogWrite(MTR_L_PWM, constrain(leftSpeed, 0, 255));
  digitalWrite(MTR_R_INA, LOW); digitalWrite(MTR_R_INB, HIGH);
  analogWrite(MTR_R_PWM, constrain(rightSpeed, 0, 255));
}

void driveForward(int speed) { setMotorSpeeds(speed, speed); }

void driveBackward(int speed) {
  digitalWrite(MTR_L_INA, HIGH); digitalWrite(MTR_L_INB, LOW);
  analogWrite(MTR_L_PWM, constrain(speed, 0, 255));
  digitalWrite(MTR_R_INA, HIGH); digitalWrite(MTR_R_INB, LOW);
  analogWrite(MTR_R_PWM, constrain(speed, 0, 255));
}

void pivotLeft(int speed) {
  digitalWrite(MTR_L_INA, HIGH); digitalWrite(MTR_L_INB, LOW);
  analogWrite(MTR_L_PWM, constrain(speed, 0, 255));
  digitalWrite(MTR_R_INA, LOW);  digitalWrite(MTR_R_INB, HIGH);
  analogWrite(MTR_R_PWM, constrain(speed, 0, 255));
}

void pivotRight(int speed) {
  digitalWrite(MTR_L_INA, LOW);  digitalWrite(MTR_L_INB, HIGH);
  analogWrite(MTR_L_PWM, constrain(speed, 0, 255));
  digitalWrite(MTR_R_INA, HIGH); digitalWrite(MTR_R_INB, LOW);
  analogWrite(MTR_R_PWM, constrain(speed, 0, 255));
}

void stopMotors() {
  digitalWrite(MTR_L_INA, LOW); digitalWrite(MTR_L_INB, LOW); analogWrite(MTR_L_PWM, 0);
  digitalWrite(MTR_R_INA, LOW); digitalWrite(MTR_R_INB, LOW); analogWrite(MTR_R_PWM, 0);
}

long readDistance() {
  digitalWrite(USONIC_TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(USONIC_TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(USONIC_TRIG, LOW);
  long duration = pulseIn(USONIC_ECHO, HIGH, 30000);
  if (duration == 0) return 0;
  return duration / 58;
}`
  }
  ,
  // TODO: battle_royale uses WiFiNINA (Arduino-specific) — needs rewriting for Pico 2W / MicroPython network module
  'battle_royale': {
    unit: 'Unit 4 — Programming, Electronics & Sensors',
    title: 'Battle Royale Tilt Controller',
    board: 'Raspberry Pi Pico 2W',
    language: 'MicroPython',
    objective: 'Build a WiFi access point on the robot that serves a phone-based tilt controller. The phone browser reads DeviceOrientation (beta/gamma), sends tilt values to /drive every 100 ms, and the robot maps those values to bidirectional motor speeds with a dead zone and exponential response curve.',
    steps: [
      { title: 'Include WiFiNINA, declare server and globals',
        detail: 'Add #include <SPI.h> and #include <WiFiNINA.h>. Define ROBOT_ID and WIFI_PASS macros. Add the A4 undefine/redefine workaround. Declare the six motor pin constants (MTR_R_INA/INB/PWM, MTR_L_INA/INB/PWM). Declare DEAD_ZONE, MAX_TILT, EXPO tuning constants. Declare a WiFiServer on port 80 and a lastCmd unsigned long for the watchdog.',
        gateQuestion: 'Why do we need to #undef A4 and then #define it as 18? What would go wrong if we skipped that step?' },

      { title: 'Write setup(): motor pins, WiFi AP, server.begin()',
        detail: 'In setup(), call Serial.begin(115200). Use pinMode OUTPUT for all six motor pins, then call stopMotors(). Call WiFi.beginAP() with the SSID "Robot-" concatenated with ROBOT_ID and the password. Delay 1000 ms, then call server.begin(). Print the SSID and the AP\'s local IP to Serial.',
        gateQuestion: 'What does WiFi.beginAP() do differently from WiFi.begin()? Why do we want the robot to be the access point rather than connecting to the school Wi-Fi?' },

      { title: 'Read HTTP requests in loop()',
        detail: 'In loop(), call server.available() and return early if no client. Read the first line of the request character-by-character into a String until a newline or timeout (300 ms). Then drain all remaining bytes with client.available()/client.read() so the client buffer is empty before you respond.',
        gateQuestion: 'Why do we stop reading at the first newline? What is in the rest of the HTTP request that we are discarding, and why is it safe to ignore it here?' },

      { title: 'Route requests: /drive, /stop, default',
        detail: 'After reading the request line, use indexOf() to check for "GET /drive", "GET /stop", or neither. For /drive: call extractParam for "fwd" and "turn", call applyTilt, update lastCmd = millis(), and send a 200 OK plain-text response of "OK". For /stop: call stopMotors, clear lastCmd, send 200 OK. For anything else: call serveControlPage(client). Always call client.stop() at the end.',
        gateQuestion: 'What happens if we forget to call client.stop()? Why does the phone need a fast "OK" response on every /drive request rather than the full HTML page?' },

      { title: 'Write extractParam() to parse URL query params',
        detail: 'Write int extractParam(const String& req, const String& key). Find the index of key + "=" in the request string. Starting after the "=", advance an end index while the characters are digits or "-". Return the substring converted with toInt(). Return 0 if the key is not found.',
        gateQuestion: 'The URL looks like /drive?fwd=23&turn=-15. Walk through exactly what extractParam does when called with key "turn" on that string. What would it return?' },

      { title: 'Write applyTilt(): dead zone and normalize to ±1',
        detail: 'Write void applyTilt(int fwd, int turn). First apply the dead zone: if abs(fwd) < DEAD_ZONE set fwd to 0; same for turn. Then normalize each to a float in the range -1.0 to +1.0 by dividing by MAX_TILT and clamping with constrain(). Store as float f and t.',
        gateQuestion: 'What is the purpose of the dead zone? What happens physically on the robot if we remove it and the phone is sitting flat on a desk?' },

      { title: 'Add expo curve and write setMotorsBidi()',
        detail: 'After normalizing, apply the exponential response curve: f = sign(f) * pow(abs(f), EXPO), and same for t. Then compute int spd = f * 255 and int steer = t * 130. Call setMotorsBidi(spd - steer, spd + steer). In setMotorsBidi(int L, int R): constrain both to ±255. For each motor, if the speed is >= 0 write LOW/HIGH to INA/INB (forward); if negative write HIGH/LOW (backward). Call analogWrite with abs(speed).',
        gateQuestion: 'With EXPO = 1.6, how does a 50% tilt (0.5 normalized) compare to a linear response? Why might a gentle center response make the robot easier to control in a crowded gym?' },

      { title: 'Implement the watchdog timer',
        detail: 'At the top of loop(), check: if (lastCmd > 0 && millis() - lastCmd > 600). If true, call stopMotors() and reset lastCmd to 0. This fires if no /drive command arrives within 600 ms.',
        gateQuestion: 'Name three real-world situations where the watchdog would trigger and stop the robot. Why do we check lastCmd > 0 before comparing the elapsed time?' },

      { title: 'Write serveControlPage() — HTML, CSS, and JavaScript',
        detail: 'Write void serveControlPage(WiFiClient& client). Send the HTTP header with Content-Type text/html. Then use multiple client.print(F("...")) calls to send the page in chunks (F() macro keeps strings in flash, not RAM). The page needs: a visual tilt indicator dot in a circular arena, a status div, and an "Enable Tilt" button (iOS only). The JavaScript must: (1) listen for deviceorientation events to get beta (fwd) and gamma (turn), (2) apply the same dead zone as the firmware, (3) use setInterval every 100 ms with a "sending" flag to prevent overlapping fetches to /drive, (4) use DeviceOrientationEvent.requestPermission() for iOS, and (5) send /stop when the tab is hidden.',
        gateQuestion: 'Why does iOS require DeviceOrientationEvent.requestPermission() but Android does not? Why do we recommend Firefox on Android instead of Chrome for plain HTTP sites?' }
    ],
    targetCode: `// VHS Robotics — Battle Royale Tilt Controller
// Board: Arduino Nano RP2040 Connect (or Nano 33 IoT)
// Library: WiFiNINA

#include <SPI.h>
#include <WiFiNINA.h>

#define ROBOT_ID  "1"
#define WIFI_PASS "vhs8126"

#undef A4
#define A4 18

const uint8_t MTR_R_INA = 6,  MTR_R_INB = 4,  MTR_R_PWM = 3;
const uint8_t MTR_L_INA = 8,  MTR_L_INB = 7,  MTR_L_PWM = 5;

const int   DEAD_ZONE = 10;
const int   MAX_TILT  = 40;
const float EXPO      = 1.6;

WiFiServer server(80);
unsigned long lastCmd = 0;

void setup() {
  Serial.begin(115200);
  pinMode(MTR_R_INA, OUTPUT); pinMode(MTR_R_INB, OUTPUT); pinMode(MTR_R_PWM, OUTPUT);
  pinMode(MTR_L_INA, OUTPUT); pinMode(MTR_L_INB, OUTPUT); pinMode(MTR_L_PWM, OUTPUT);
  stopMotors();
  WiFi.beginAP("Robot-" ROBOT_ID, WIFI_PASS);
  delay(1000);
  server.begin();
  Serial.print("AP: Robot-"); Serial.println(ROBOT_ID);
  Serial.println(WiFi.localIP());
}

void loop() {
  if (lastCmd > 0 && millis() - lastCmd > 600) { stopMotors(); lastCmd = 0; }

  WiFiClient client = server.available();
  if (!client) return;

  String req = "";
  unsigned long start = millis();
  while (client.connected() && millis() - start < 300) {
    if (client.available()) { char c = client.read(); if (c == '\\n') break; req += c; }
  }
  while (client.available()) client.read();

  if (req.indexOf("GET /drive") >= 0) {
    applyTilt(extractParam(req, "fwd"), extractParam(req, "turn"));
    lastCmd = millis();
    client.print(F("HTTP/1.1 200 OK\\r\\nContent-Type: text/plain\\r\\nContent-Length: 2\\r\\n\\r\\nOK"));
  } else if (req.indexOf("GET /stop") >= 0) {
    stopMotors(); lastCmd = 0;
    client.print(F("HTTP/1.1 200 OK\\r\\nContent-Type: text/plain\\r\\nContent-Length: 2\\r\\n\\r\\nOK"));
  } else {
    serveControlPage(client);
  }
  client.stop();
}

void applyTilt(int fwd, int turn) {
  if (abs(fwd)  < DEAD_ZONE) fwd  = 0;
  if (abs(turn) < DEAD_ZONE) turn = 0;
  float f = constrain((float)fwd  / MAX_TILT, -1.0f, 1.0f);
  float t = constrain((float)turn / MAX_TILT, -1.0f, 1.0f);
  f = (f >= 0 ? 1.0f : -1.0f) * pow(abs(f), EXPO);
  t = (t >= 0 ? 1.0f : -1.0f) * pow(abs(t), EXPO);
  setMotorsBidi((int)(f * 255) - (int)(t * 130), (int)(f * 255) + (int)(t * 130));
}

void setMotorsBidi(int L, int R) {
  L = constrain(L, -255, 255); R = constrain(R, -255, 255);
  digitalWrite(MTR_L_INA, L >= 0 ? LOW : HIGH); digitalWrite(MTR_L_INB, L >= 0 ? HIGH : LOW);
  analogWrite(MTR_L_PWM, abs(L));
  digitalWrite(MTR_R_INA, R >= 0 ? LOW : HIGH); digitalWrite(MTR_R_INB, R >= 0 ? HIGH : LOW);
  analogWrite(MTR_R_PWM, abs(R));
}

void stopMotors() {
  digitalWrite(MTR_L_INA, LOW); digitalWrite(MTR_L_INB, LOW); analogWrite(MTR_L_PWM, 0);
  digitalWrite(MTR_R_INA, LOW); digitalWrite(MTR_R_INB, LOW); analogWrite(MTR_R_PWM, 0);
}

int extractParam(const String& req, const String& key) {
  int idx = req.indexOf(key + "=");
  if (idx < 0) return 0;
  int s = idx + key.length() + 1, e = s;
  while (e < (int)req.length() && (isDigit(req[e]) || req[e] == '-')) e++;
  return req.substring(s, e).toInt();
}

void serveControlPage(WiFiClient& client) {
  client.print(F("HTTP/1.1 200 OK\\r\\nContent-Type: text/html\\r\\n\\r\\n"));
  // [full HTML/CSS/JS page with DeviceOrientation polling — see BattleRoyale_TiltControl.ino]
}`
  }
  // ── ADD FUTURE LESSONS HERE ──────────────────────────────────────────────────
  // 'unit6_sensors': {
  //   unit: 'Unit 6 — Sensors & Robot Behaviors',
  //   title: 'IR Line Following & Obstacle Avoidance',
  //   steps: [ ... ],
  //   targetCode: `...`
  // }
};

// ============================================
// WEB APP ENDPOINTS
// ============================================

/**
 * Handle GET requests (load data)
 */
function doGet(e) {
  try {
    const action = e.parameter.action;

    switch (action) {
      case 'load':
        return jsonResponse(loadStudentData(e.parameter.email));

      case 'team':
        return jsonResponse(loadTeamData(e.parameter.team, e.parameter.period));

      case 'all':
        return jsonResponse(loadAllData());

      case 'getConfig':
        return jsonResponse(handleGetConfig());

      case 'keyCommandBoard':
        return jsonResponse(handleKeyCommandBoard(e.parameter));

      case 'checkQuiz':
        return jsonResponse(handleCheckQuiz(e));

      case 'gradeQuizPending':
        return jsonResponse(handleGradeQuizPending(e));

      case 'getQuizMeta':
        return jsonResponse(handleGetQuizMeta(e));

      case 'listSafetyQuizzes':
        return jsonResponse(handleListSafetyQuizzes(e));

      case 'repair':
        return jsonResponse(repairStudent(e.parameter.email));

      case 'export':
        return jsonResponse(exportAllData());

      case 'getTutorProgress':
        return jsonResponse(getTutorProgress(e.parameter.email, e.parameter.lessonId));

      default:
        return jsonResponse({ error: 'Unknown action', validActions: ['load', 'team', 'all', 'export'] });
    }
  } catch (error) {
    return jsonResponse({ error: error.toString() });
  }
}

/**
 * Handle POST requests (save data)
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;

    switch (action) {
      case 'setConfig':
        return jsonResponse(handleSetConfig(data));

      case 'sync':
        return jsonResponse(syncStudentData(data));

      case 'register':
        return jsonResponse(registerStudent(data.student));

      case 'submitReflection':
        return jsonResponse(submitReflection(data));

      case 'submitDeliverable':
        return jsonResponse(submitDeliverable(data));

      case 'keyCommandScore':
        return jsonResponse(handleKeyCommandScore(data));

      case 'saveGrades':
        return jsonResponse(saveGrades(data.grades));

      case 'recordDeliverableUrl':
        return jsonResponse(handleRecordDeliverableUrl(data));

      case 'sendReminders':
        return jsonResponse(sendRemindersWeb(data));

      case 'setNoCount':
        return jsonResponse(handleSetNoCount(data));

      case 'getAIFeedback':
        return jsonResponse(getAIFeedback(data));

      case 'submitQuiz':
        return jsonResponse(handleSubmitQuiz(data));

      case 'regradeQuiz':
        return jsonResponse(handleRegradeQuiz(data));

      case 'saveQuizGrade':
        return jsonResponse(handleSaveQuizGrade(data));

      case 'setQuizExclusions':
        return jsonResponse(handleSetQuizExclusions(data));

      case 'gradeDesignBrief':
        return jsonResponse(handleGradeDesignBrief(data));

      case 'getStudentAIFeedback':
        return jsonResponse(handleGetStudentAIFeedback(data));

      case 'chatWithTutor':
        return jsonResponse(chatWithTutor(data));

      case 'saveTutorProgress':
        return jsonResponse(saveTutorProgress(data));

      case 'createDeliverableDoc':
        return jsonResponse(handleCreateDeliverableDoc(data));

      case 'getDocAIFeedback':
        return jsonResponse(handleGetDocAIFeedback(data));

      case 'resetDeliverable':
        return jsonResponse(handleResetDeliverable(data));

      default:
        return jsonResponse({ error: 'Unknown action' });
    }
  } catch (error) {
    logActivity('ERROR', error.toString());
    return jsonResponse({ error: error.toString() });
  }
}

/**
 * Return JSON response
 */
function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================
// CONFIG OPERATIONS
// ============================================

function handleGetConfig() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const configSheet = ss.getSheetByName(SHEET_NAMES.CONFIG);
  const config = { skipReflectionWeeks: [], skipDeliverableWeeks: [], expectedVersion: '', quizEnabled: false, quizKey: 'edp_quiz', reflectionDueDates: {}, deliverableDueDates: {} };
  if (configSheet && configSheet.getLastRow() > 0) {
    configSheet.getDataRange().getValues().forEach(row => {
      try {
        if (row[0] === 'skipReflectionWeeks')  config.skipReflectionWeeks  = JSON.parse(row[1] || '[]');
        if (row[0] === 'skipDeliverableWeeks') config.skipDeliverableWeeks = JSON.parse(row[1] || '[]');
        if (row[0] === 'expectedVersion')       config.expectedVersion      = row[1] || '';
        if (row[0] === 'quizEnabled')           config.quizEnabled          = row[1] === true || row[1] === 'true';
        if (row[0] === 'quizKey')               config.quizKey              = row[1] || 'edp_quiz';
        if (row[0] === 'reflectionDueDates')    config.reflectionDueDates   = JSON.parse(row[1] || '{}');
        if (row[0] === 'deliverableDueDates')   config.deliverableDueDates  = JSON.parse(row[1] || '{}');
      } catch(e) {}
    });
  }
  return config;
}

function handleSetConfig(data) {
  if (data.token !== TEACHER_TOKEN) return { error: 'Unauthorized' };
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let configSheet = ss.getSheetByName(SHEET_NAMES.CONFIG);
  if (!configSheet) configSheet = ss.insertSheet(SHEET_NAMES.CONFIG);

  const existing = configSheet.getLastRow() > 0 ? configSheet.getDataRange().getValues() : [];
  const rowMap = {};
  existing.forEach((row, i) => { if (row[0]) rowMap[row[0]] = i + 1; });

  const updates = {
    skipReflectionWeeks:  JSON.stringify(data.skipReflectionWeeks  || []),
    skipDeliverableWeeks: JSON.stringify(data.skipDeliverableWeeks || []),
    expectedVersion:      data.expectedVersion || '',
    quizEnabled:          data.quizEnabled === true ? true : false,
    quizKey:              data.quizKey || 'edp_quiz',
    reflectionDueDates:   JSON.stringify(data.reflectionDueDates  || {}),
    deliverableDueDates:  JSON.stringify(data.deliverableDueDates || {})
  };

  Object.entries(updates).forEach(([key, value]) => {
    if (rowMap[key]) configSheet.getRange(rowMap[key], 2).setValue(value);
    else configSheet.appendRow([key, value]);
  });

  return { success: true };
}

// ============================================
// DATA OPERATIONS
// ============================================

/**
 * Initialize sheets if they don't exist
 */
function initializeSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Students sheet
  let studentsSheet = ss.getSheetByName(SHEET_NAMES.STUDENTS);
  if (!studentsSheet) {
    studentsSheet = ss.insertSheet(SHEET_NAMES.STUDENTS);
    studentsSheet.getRange(1, 1, 1, 9).setValues([[
      'Email', 'Name', 'Team', 'Period', 'Created At', 'Last Sync', 'Total Points', 'Status', 'Full State JSON'
    ]]);
    studentsSheet.getRange(1, 1, 1, 9).setFontWeight('bold').setBackground('#1a73e8').setFontColor('white');
    studentsSheet.setFrozenRows(1);
  }

  // Weekly Reflections sheet
  let reflectionsSheet = ss.getSheetByName(SHEET_NAMES.REFLECTIONS);
  if (!reflectionsSheet) {
    reflectionsSheet = ss.insertSheet(SHEET_NAMES.REFLECTIONS);
    reflectionsSheet.getRange(1, 1, 1, 14).setValues([[
      'Email', 'Name', 'Week', 'Contributions', 'Evidence Links', 'Challenges', 'Solutions', 'Goals', 'Submitted At', 'Points', 'Self Assessment', 'Grade', 'Feedback', 'Graded At'
    ]]);
    reflectionsSheet.getRange(1, 1, 1, 14).setFontWeight('bold').setBackground('#34a853').setFontColor('white');
    reflectionsSheet.setFrozenRows(1);
  } else {
    // Add missing columns if needed
    const headers = reflectionsSheet.getRange(1, 1, 1, reflectionsSheet.getLastColumn()).getValues()[0];
    if (!headers[10] || headers[10] !== 'Self Assessment') {
      reflectionsSheet.getRange(1, 11).setValue('Self Assessment');
      reflectionsSheet.getRange(1, 11).setFontWeight('bold').setBackground('#34a853').setFontColor('white');
    }
    if (!headers[11] || headers[11] !== 'Grade') {
      reflectionsSheet.getRange(1, 12).setValue('Grade');
      reflectionsSheet.getRange(1, 12).setFontWeight('bold').setBackground('#34a853').setFontColor('white');
    }
    if (!headers[12] || headers[12] !== 'Feedback') {
      reflectionsSheet.getRange(1, 13).setValue('Feedback');
      reflectionsSheet.getRange(1, 13).setFontWeight('bold').setBackground('#34a853').setFontColor('white');
    }
    if (headers.length < 14 || headers[13] !== 'Graded At') {
      reflectionsSheet.getRange(1, 14).setValue('Graded At');
      reflectionsSheet.getRange(1, 14).setFontWeight('bold').setBackground('#34a853').setFontColor('white');
    }
  }

  // Deliverables sheet
  let deliverablesSheet = ss.getSheetByName(SHEET_NAMES.DELIVERABLES);
  if (!deliverablesSheet) {
    deliverablesSheet = ss.insertSheet(SHEET_NAMES.DELIVERABLES);
    deliverablesSheet.getRange(1, 1, 1, 12).setValues([[
      'Email', 'Name', 'Deliverable ID', 'Title', 'Content', 'Links', 'Self Assessment', 'Status', 'Submitted At', 'Grade', 'Feedback', 'Graded At'
    ]]);
    deliverablesSheet.getRange(1, 1, 1, 12).setFontWeight('bold').setBackground('#fbbc04').setFontColor('black');
    deliverablesSheet.setFrozenRows(1);
  }

  // Evidence sheet - supports both legacy base64 and new Drive-based storage
  let evidenceSheet = ss.getSheetByName(SHEET_NAMES.EVIDENCE);
  if (!evidenceSheet) {
    evidenceSheet = ss.insertSheet(SHEET_NAMES.EVIDENCE);
    evidenceSheet.getRange(1, 1, 1, 9).setValues([[
      'Email', 'Name', 'Week', 'Filename', 'Uploaded At', 'Image Data', 'Drive ID', 'Thumbnail Link', 'Web View Link'
    ]]);
    evidenceSheet.getRange(1, 1, 1, 9).setFontWeight('bold').setBackground('#ea4335').setFontColor('white');
    evidenceSheet.setFrozenRows(1);
  } else {
    // Update existing sheet headers if Drive columns are missing
    const headers = evidenceSheet.getRange(1, 1, 1, 9).getValues()[0];
    if (!headers[6] || headers[6] !== 'Drive ID') {
      evidenceSheet.getRange(1, 7, 1, 3).setValues([['Drive ID', 'Thumbnail Link', 'Web View Link']]);
      evidenceSheet.getRange(1, 7, 1, 3).setFontWeight('bold').setBackground('#ea4335').setFontColor('white');
    }
  }

  // Activity Log sheet
  let logSheet = ss.getSheetByName(SHEET_NAMES.LOG);
  if (!logSheet) {
    logSheet = ss.insertSheet(SHEET_NAMES.LOG);
    logSheet.getRange(1, 1, 1, 4).setValues([[
      'Timestamp', 'Type', 'Email', 'Details'
    ]]);
    logSheet.getRange(1, 1, 1, 4).setFontWeight('bold').setBackground('#5f6368').setFontColor('white');
    logSheet.setFrozenRows(1);
  }

  return { success: true };
}

/**
 * Sync all student data
 */
function syncStudentData(data) {
  // Acquire a script-level lock to prevent concurrent syncs from the same student
  // (e.g. two browser tabs open) creating duplicate rows in the sheets.
  const lock = LockService.getScriptLock();
  lock.waitLock(15000); // wait up to 15s for the lock
  try {
    return _syncStudentDataLocked(data);
  } finally {
    lock.releaseLock();
  }
}

function _syncStudentDataLocked(data) {
  initializeSheets();

  // Update student record and store full state JSON in column 9
  updateStudentRecord(data.student);
  try {
    saveFullState(data.student.email, data);
  } catch (fsError) {
    // Log but do not abort — individual row writes below must still run
    logActivity('ERROR', data.student.email, 'saveFullState threw: ' + fsError.toString());
  }

  // Sync submitted reflections to teacher-visible sheet
  if (data.weeklyReflections) {
    Object.entries(data.weeklyReflections).forEach(([week, reflection]) => {
      if (reflection.submitted) {
        saveReflection(data.student, week, reflection);
      }
    });
  }

  // Sync completed deliverables to teacher-visible sheet
  if (data.deliverables) {
    Object.entries(data.deliverables).forEach(([id, deliverable]) => {
      if (deliverable.status === 'completed') {
        saveDeliverable(data.student, id, deliverable);
      }
    });
  }

  // Sync all evidence photos to Evidence sheet (one row per photo)
  if (data.evidence && data.evidence.length > 0) {
    data.evidence.forEach(evidence => {
      saveEvidence(data.student, evidence);
    });
  }

  logActivity('SYNC', data.student.email, `Synced at ${data.timestamp}`);

  return { success: true, timestamp: new Date().toISOString(), backendVersion: BACKEND_VERSION };
}

/**
 * Save full application state as JSON (column 9 of Students sheet)
 * This preserves drafts, code snippets — everything the student needs to restore.
 * Evidence photos are stored separately in the Evidence sheet to avoid cell size limits.
 */
function saveFullState(email, data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAMES.STUDENTS);
  const sheetData = sheet.getDataRange().getValues();

  for (let i = 1; i < sheetData.length; i++) {
    if (sheetData[i][0] === email) {
      // Read existing state and merge — never allow a partial save to overwrite complete data.
      // If the frontend sends an incomplete weeklyReflections (e.g. due to a race condition
      // or two tabs open), existing weeks not present in the incoming data are preserved.
      let existingReflections = {};
      let existingDeliverables = {};
      let existingCodeSnippets = [];
      let existingViewedFeedback = [];

      const existingJson = sheetData[i][8];
      if (existingJson && existingJson.trim()) {
        try {
          const existing = JSON.parse(existingJson);
          existingReflections = existing.weeklyReflections || {};
          existingDeliverables = existing.deliverables || {};
          existingCodeSnippets = existing.codeSnippets || [];
          existingViewedFeedback = existing.viewedFeedback || [];
        } catch (e) {
          // Existing JSON is corrupt — start fresh from incoming data
        }
      }

      // Merge: incoming data wins for any weeks/deliverables it includes;
      // existing data is preserved for anything the incoming payload is missing.
      const mergedReflections = Object.assign({}, existingReflections, data.weeklyReflections || {});
      const mergedDeliverables = Object.assign({}, existingDeliverables, data.deliverables || {});

      const fullCodeSnippets = (data.codeSnippets && data.codeSnippets.length > 0) ? data.codeSnippets : existingCodeSnippets;
      const fullViewedFeedback = (data.viewedFeedback && data.viewedFeedback.length > 0) ? data.viewedFeedback : existingViewedFeedback;

      const buildJson = (includeSnippets) => JSON.stringify({
        student: data.student,
        weeklyReflections: mergedReflections,
        deliverables: mergedDeliverables,
        codeSnippets: includeSnippets ? fullCodeSnippets : [],
        viewedFeedback: fullViewedFeedback,
        lastSynced: data.timestamp || new Date().toISOString(),
        _codeSnippetsStripped: !includeSnippets
      });

      // Google Sheets cells cap at 50,000 characters. Try full state first,
      // then fall back to stripping code snippets. Never throw — a failed
      // fullState write must not block the individual deliverable row writes.
      const CELL_LIMIT = 49500;
      let stateJson = buildJson(true);
      if (stateJson.length > CELL_LIMIT) {
        stateJson = buildJson(false);
        logActivity('WARN', email, `Full state too large (stripped code snippets): ${stateJson.length} chars`);
      }
      try {
        sheet.getRange(i + 1, 9).setValue(stateJson.substring(0, CELL_LIMIT));
      } catch (cellError) {
        logActivity('ERROR', email, 'saveFullState cell write failed: ' + cellError.toString());
      }
      return;
    }
  }
}

/**
 * Register a new student (or update if already exists)
 */
function registerStudent(student) {
  initializeSheets();
  updateStudentRecord(student);
  logActivity('REGISTER', student.email, 'Student registered: ' + student.name);
  return { success: true };
}

/**
 * Update or create student record
 */
function updateStudentRecord(student) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAMES.STUDENTS);
  const data = sheet.getDataRange().getValues();

  // Find existing row
  let rowIndex = -1;
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === student.email) {
      rowIndex = i + 1;
      break;
    }
  }

  const now = new Date().toISOString();

  if (rowIndex > 0) {
    // Update existing
    sheet.getRange(rowIndex, 6).setValue(now); // Last Sync
  } else {
    // Create new
    sheet.appendRow([
      student.email,
      student.name,
      student.team,
      student.period,
      student.createdAt || now,
      now,
      0,
      'Active'
    ]);
  }
}

/**
 * Save weekly reflection
 */
function saveReflection(student, week, reflection) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAMES.REFLECTIONS);
  const data = sheet.getDataRange().getValues();

  // Check if reflection already exists
  let rowIndex = -1;
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === student.email && data[i][2] == week) {
      rowIndex = i + 1;
      break;
    }
  }

  const contributions = (reflection.contributions || [])
    .map(c => `${c.date}: ${c.task}`)
    .join('\n');

  const goals = (reflection.goals || []).join('\n');

  // Calculate rubric total if available
  const rubricTotal = reflection.rubric ?
    (reflection.rubric.detail || 0) + (reflection.rubric.evidence || 0) +
    (reflection.rubric.problemSolving || 0) + (reflection.rubric.goals || 0) : '';

  const rowData = [
    student.email,
    student.name,
    week,
    sheetText_(contributions),
    reflection.evidenceLinks || '',
    sheetText_(reflection.challenges || ''),
    sheetText_(reflection.solutions || ''),
    sheetText_(goals),
    reflection.submittedAt || new Date().toISOString(),
    20, // Points for weekly reflection
    rubricTotal // Self-assessment score (column K)
  ];

  if (rowIndex > 0) {
    sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
  } else {
    sheet.appendRow(rowData);
  }
}

/**
 * Save deliverable
 */
function saveDeliverable(student, id, deliverable) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAMES.DELIVERABLES);
  const data = sheet.getDataRange().getValues();

  const titles = {
    0:  'Career Ready Practices Reflection',
    11: 'Design Brief',
    12: 'Robot Deck Design Record',
    21: 'C1 — Wheel Hub',
    22: 'C2 — Drive Wheel',
    23: 'C3 — Motor Sleeve Mount',
    24: 'C4 — Robot Deck (Final)',
    25: 'C5 — Omni Wheel Mount',
    26: 'C6 — IR Sensor Mount',
    27: 'C7 — Ultrasonic Sensor Mount',
    51: 'Programming Basics — Check Your Understanding'
  };

  // Check if deliverable already exists
  let rowIndex = -1;
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === student.email && data[i][2] == id) {
      rowIndex = i + 1;
      break;
    }
  }
  // Was it already submitted before this sync? Used below so the Verify Work score
  // lookup (a Log sheet scan) runs once at submit, not on every later sync.
  const wasCompleted = rowIndex > 0 && data[rowIndex - 1][7] === 'completed';

  if (rowIndex > 0) {
    // Update content columns (A-I) but PRESERVE grade, feedback, and graded-at columns
    const contentData = [
      student.email,
      student.name,
      id,
      titles[id] || `Deliverable ${id}`,
      sheetText_(deliverable.content || ''),
      sheetText_(deliverable.links || ''),
      sheetText_(deliverable.selfAssessment || ''),
      deliverable.status,
      deliverable.submittedAt || new Date().toISOString()
    ];
    sheet.getRange(rowIndex, 1, 1, contentData.length).setValues([contentData]);
  } else {
    sheet.appendRow([
      student.email,
      student.name,
      id,
      titles[id] || `Deliverable ${id}`,
      sheetText_(deliverable.content || ''),
      sheetText_(deliverable.links || ''),
      sheetText_(deliverable.selfAssessment || ''),
      deliverable.status,
      deliverable.submittedAt || new Date().toISOString(),
      '' // Grade (teacher fills in)
    ]);
    rowIndex = sheet.getLastRow();
  }

  // CAD Quiz practicals are graded by Verify Work before submit, so record that
  // score as the grade. A grade already in the sheet (e.g. teacher override) wins.
  const existingGrade = rowIndex <= data.length ? data[rowIndex - 1][9] : '';
  const isPracticalId = CAD_PRACTICAL_IDS.indexOf(Number(id)) !== -1;
  if ((isPracticalId || SCORE_ON_SUBMIT_IDS.indexOf(Number(id)) !== -1) && deliverable.status === 'completed' && !wasCompleted &&
      (existingGrade === '' || existingGrade === null || existingGrade === undefined)) {
    const score = latestPracticalScore(student.email, id);
    if (score !== '') {
      const note = isPracticalId ? 'Verify Work screenshot check: ' : 'Verify Work check: ';
      sheet.getRange(rowIndex, 10, 1, 3).setValues([[score, note + score + '/' + practicalMax(id), new Date().toISOString()]]);
    }
  }

  // Completion-credit deliverables: full points as soon as it is turned in.
  // A grade already in the sheet (teacher override) wins.
  const fullPoints = COMPLETION_CREDIT_POINTS[Number(id)];
  if (fullPoints && deliverable.status === 'completed' &&
      (existingGrade === '' || existingGrade === null || existingGrade === undefined)) {
    sheet.getRange(rowIndex, 10, 1, 3).setValues([[fullPoints, 'Turned in: full credit', new Date().toISOString()]]);
  }
}

// Deliverables graded on completion: { id: points }. (DBL P2.2 483 is now image-count graded, see IMAGE_COUNT_GRADING.)
const COMPLETION_CREDIT_POINTS = {};

// Deliverables graded only on whether images are present (no AI call). Teacher Batch AI Grade uses this.
// perImage points per image, up to max. DBL P2.2: 2 screenshots x 5. DBL P2.3: any photo = 10.
const IMAGE_COUNT_GRADING = {
  483: { key: 'screenshots', perImage: 5,  max: 10, need: 'the F360 model and the Bambu Studio preview' },
  484: { key: 'photo',       perImage: 10, max: 10, need: 'a photo of your finished piece' },
};

// Screenshot-checked deliverables (Verify Work -> score recorded on submit):
// CAD Quiz practicals 28 / 426 and DBL Fusion tutorials 427 (D2.6) / 428 (D2.7).
const CAD_PRACTICAL_IDS = [28, 426, 427, 428];

// Rubric-checked doc deliverables whose latest Verify Work score also becomes the
// grade on submit (normal daily feedback limit, not the practical check limit).
// DBL P2.0 LED Dimensions + Test Fit Log (480, out of 10).
const SCORE_ON_SUBMIT_IDS = [480];

/**
 * Google Sheets treats text starting with = + - @ as a formula (D7.1's "=== ..."
 * content showed up as #ERROR!). A leading apostrophe stores it as plain text;
 * getValues() returns it without the apostrophe.
 */
function sheetText_(v) {
  return (typeof v === 'string' && /^[=+\-@]/.test(v)) ? "'" + v : v;
}

/**
 * Teacher records a student's email-submitted deliverable.
 * Creates (or updates) a Deliverables row marked completed with the URL
 * pasted by the teacher. Grade and Feedback columns are preserved if the
 * row already exists.
 */
function handleRecordDeliverableUrl(data) {
  if (data.token !== TEACHER_TOKEN) return { error: 'Unauthorized' };
  if (!data.email || !data.deliverableId) return { error: 'Missing email or deliverableId' };

  initializeSheets();
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Look up student name
  const studentsSheet = ss.getSheetByName(SHEET_NAMES.STUDENTS);
  const studentsData  = studentsSheet.getDataRange().getValues();
  let studentName = '';
  for (let i = 1; i < studentsData.length; i++) {
    if (studentsData[i][0] === data.email) { studentName = studentsData[i][1]; break; }
  }
  if (!studentName) return { error: 'Student not found: ' + data.email };

  const titles = {
    0:  'Career Ready Practices Reflection',
    11: 'Design Brief',
    12: 'Robot Deck Design Record',
    21: 'C1 — Wheel Hub',
    22: 'C2 — Drive Wheel',
    23: 'C3 — Motor Sleeve Mount',
    24: 'C4 — Robot Deck (Final)',
    25: 'C5 — Omni Wheel Mount',
    26: 'C6 — IR Sensor Mount',
    27: 'C7 — Ultrasonic Sensor Mount',
    51: 'Programming Basics — Check Your Understanding'
  };

  const sheet = ss.getSheetByName(SHEET_NAMES.DELIVERABLES);
  const sheetData = sheet.getDataRange().getValues();
  let rowIndex = -1;
  for (let i = 1; i < sheetData.length; i++) {
    if (sheetData[i][0] === data.email && sheetData[i][2] == data.deliverableId) {
      rowIndex = i + 1;
      break;
    }
  }

  const now = new Date().toISOString();
  if (rowIndex > 0) {
    // Update content columns A-I; preserve Grade (J), Feedback (K), Graded At (L)
    const contentData = [
      data.email,
      studentName,
      data.deliverableId,
      titles[data.deliverableId] || `Deliverable ${data.deliverableId}`,
      'Submitted by email — recorded by teacher',
      data.url || '',
      '',
      'completed',
      now
    ];
    sheet.getRange(rowIndex, 1, 1, contentData.length).setValues([contentData]);
  } else {
    sheet.appendRow([
      data.email,
      studentName,
      data.deliverableId,
      titles[data.deliverableId] || `Deliverable ${data.deliverableId}`,
      'Submitted by email — recorded by teacher',
      data.url || '',
      '',
      'completed',
      now,
      '' // Grade (teacher fills in)
    ]);
  }

  logActivity('TEACHER_SUBMIT', data.email, 'Recorded email submission for deliverable ' + data.deliverableId);
  return { success: true };
}

/**
 * Save evidence photo (one row per photo in Evidence sheet)
 * Supports both legacy base64 and new Drive-based storage
 */
function saveEvidence(student, evidence) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAMES.EVIDENCE);
  const data = sheet.getDataRange().getValues();

  // Check if this evidence item already exists
  // For Drive-based: match by email + driveId (most reliable)
  // For legacy base64: match by email + filename + uploadedAt
  let rowIndex = -1;
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === student.email) {
      // Drive-based: check driveId (column 7, index 6)
      if (evidence.driveId && data[i][6] === evidence.driveId) {
        rowIndex = i + 1;
        break;
      }
      // Legacy base64: check filename + uploadedAt
      if (!evidence.driveId && data[i][3] === evidence.filename && data[i][4] === evidence.uploadedAt) {
        rowIndex = i + 1;
        break;
      }
    }
  }

  const rowData = [
    student.email,
    student.name,
    evidence.week || '',
    evidence.filename || '',
    evidence.uploadedAt || new Date().toISOString(),
    evidence.data || '',           // Base64 image data (legacy)
    evidence.driveId || '',        // Google Drive file ID
    evidence.thumbnailLink || '',  // Drive thumbnail URL
    evidence.webViewLink || ''     // Drive web view URL
  ];

  if (rowIndex > 0) {
    // Update existing
    sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
  } else {
    // Append new
    sheet.appendRow(rowData);
  }
}

/**
 * Repair a student's data by clearing the stale fullState JSON and rebuilding
 * it immediately from the individual sheets (Reflections, Deliverables, Evidence).
 * Called by the teacher portal when a student's work isn't loading after an outage.
 */
function repairStudent(email) {
  if (!email) return { success: false, error: 'No email provided' };
  initializeSheets();
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const studentsSheet = ss.getSheetByName(SHEET_NAMES.STUDENTS);
  const studentsData = studentsSheet.getDataRange().getValues();

  let studentRow = -1;
  for (let i = 1; i < studentsData.length; i++) {
    if (studentsData[i][0] === email) {
      studentRow = i + 1; // 1-indexed for getRange
      break;
    }
  }

  if (studentRow < 0) {
    return { success: false, error: 'Student not found: ' + email };
  }

  // Clear the stale fullState JSON so loadStudentData falls back to sheet-based rebuild
  studentsSheet.getRange(studentRow, 9).setValue('');
  logActivity('REPAIR', email, 'Teacher initiated data repair — fullState cleared');

  // loadStudentData will now take the fallback path and rebuild from individual sheets
  const rebuilt = loadStudentData(email);

  if (rebuilt && !rebuilt.error) {
    // Write the freshly rebuilt state back to column 9 so it's cached for future loads
    studentsSheet.getRange(studentRow, 9).setValue(JSON.stringify(rebuilt));
    const reflCount = Object.keys(rebuilt.weeklyReflections || {}).length;
    const delCount = Object.keys(rebuilt.deliverables || {}).length;
    const evCount = (rebuilt.evidence || []).length;
    logActivity('REPAIR', email, 'Rebuilt: ' + reflCount + ' reflections, ' + delCount + ' deliverables, ' + evCount + ' evidence items');
    return {
      success: true,
      email: email,
      recovered: { reflections: reflCount, deliverables: delCount, evidence: evCount }
    };
  }

  return { success: false, error: 'Failed to rebuild data for ' + email };
}

/**
 * Load student data
 */
function loadStudentData(email) {
  initializeSheets();
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const studentsSheet = ss.getSheetByName(SHEET_NAMES.STUDENTS);
  const studentsData = studentsSheet.getDataRange().getValues();

  // Find student row and check for full state JSON (column 9)
  for (let i = 1; i < studentsData.length; i++) {
    if (studentsData[i][0] === email) {
      // If full state JSON exists, return it with merged teacher grades/feedback
      if (studentsData[i][8] && studentsData[i][8].trim()) {
        try {
          const fullState = JSON.parse(studentsData[i][8]);

          // Merge in submitted reflections from the Reflections sheet.
          // This both restores teacher grades/feedback AND recovers any weeks that
          // were accidentally lost from the fullState JSON (data loss recovery).
          const reflectionsSheet = ss.getSheetByName(SHEET_NAMES.REFLECTIONS);
          const reflectionsData = reflectionsSheet.getDataRange().getValues();

          if (!fullState.weeklyReflections) fullState.weeklyReflections = {};

          for (let j = 1; j < reflectionsData.length; j++) {
            if (reflectionsData[j][0] === email) {
              const week = reflectionsData[j][2];

              if (fullState.weeklyReflections[week]) {
                // Week exists in fullState — just merge teacher grades/feedback
                fullState.weeklyReflections[week].teacherGrade = reflectionsData[j][11] || undefined;
                fullState.weeklyReflections[week].teacherFeedback = reflectionsData[j][12] || '';
              } else {
                // Week is missing from fullState — reconstruct from Reflections sheet (data recovery)
                const contributionLines = (reflectionsData[j][3] || '').split('\n').filter(function(l) { return l.trim(); });
                const contributions = contributionLines.map(function(line) {
                  var colonIdx = line.indexOf(': ');
                  if (colonIdx > 0) {
                    return { date: line.substring(0, colonIdx), task: line.substring(colonIdx + 2) };
                  }
                  return { date: '', task: line };
                });

                const goals = (reflectionsData[j][7] || '').split('\n').filter(function(g) { return g.trim(); });

                fullState.weeklyReflections[week] = {
                  week: week,
                  contributions: contributions,
                  evidenceLinks: reflectionsData[j][4] || '',
                  challenges: reflectionsData[j][5] || '',
                  solutions: reflectionsData[j][6] || '',
                  goals: goals,
                  submitted: true,
                  submittedAt: reflectionsData[j][8] || '',
                  teacherGrade: reflectionsData[j][11] || undefined,
                  teacherFeedback: reflectionsData[j][12] || '',
                  _recoveredFromSheet: true
                };
              }
            }
          }

          // Also merge deliverable grades/feedback
          const deliverablesSheet = ss.getSheetByName(SHEET_NAMES.DELIVERABLES);
          const deliverablesData = deliverablesSheet.getDataRange().getValues();

          if (!fullState.deliverables) fullState.deliverables = {};
          for (let j = 1; j < deliverablesData.length; j++) {
            if (deliverablesData[j][0] === email) {
              const id = deliverablesData[j][2];
              const sheetGrade = (deliverablesData[j][9] !== '' && deliverablesData[j][9] !== null && deliverablesData[j][9] !== undefined)
                ? deliverablesData[j][9] : undefined;
              if (fullState.deliverables[id]) {
                // Deliverable exists in fullState — merge teacher grades/feedback
                fullState.deliverables[id].teacherGrade = sheetGrade;
                fullState.deliverables[id].teacherFeedback = deliverablesData[j][10] || '';
              } else if (deliverablesData[j][7] === 'completed') {
                // Deliverable in sheet but missing from fullState (e.g. email-recorded submission)
                fullState.deliverables[id] = {
                  status: 'completed',
                  submitted: true,
                  submittedAt: deliverablesData[j][8] || '',
                  content: deliverablesData[j][4] || '',
                  links: deliverablesData[j][5] || '',
                  teacherGrade: sheetGrade,
                  teacherFeedback: deliverablesData[j][10] || ''
                };
              }
            }
          }

          // Load evidence photos from Evidence sheet
          // Supports both legacy base64 and new Drive-based storage
          const evidenceSheet = ss.getSheetByName(SHEET_NAMES.EVIDENCE);
          const evidenceData = evidenceSheet.getDataRange().getValues();
          fullState.evidence = [];

          for (let j = 1; j < evidenceData.length; j++) {
            if (evidenceData[j][0] === email) {
              const evidenceItem = {
                type: 'weekly',
                week: evidenceData[j][2],
                filename: evidenceData[j][3],
                uploadedAt: evidenceData[j][4],
                data: evidenceData[j][5] || ''  // Base64 image data (legacy)
              };
              // Add Drive fields if they exist (columns 7-9)
              if (evidenceData[j][6]) evidenceItem.driveId = evidenceData[j][6];
              if (evidenceData[j][7]) evidenceItem.thumbnailLink = evidenceData[j][7];
              if (evidenceData[j][8]) evidenceItem.webViewLink = evidenceData[j][8];
              fullState.evidence.push(evidenceItem);
            }
          }

          return fullState;
        } catch (e) {
          // JSON parse failed — fall through to sheet-based load
        }
      }

      // Fallback: reconstruct from individual sheets (submitted/completed only)
      const student = {
        email: studentsData[i][0],
        name: studentsData[i][1],
        team: studentsData[i][2],
        period: studentsData[i][3],
        createdAt: studentsData[i][4],
        totalPoints: studentsData[i][6]
      };

      const reflectionsSheet = ss.getSheetByName(SHEET_NAMES.REFLECTIONS);
      const reflectionsData = reflectionsSheet.getDataRange().getValues();
      const weeklyReflections = {};

      for (let j = 1; j < reflectionsData.length; j++) {
        if (reflectionsData[j][0] === email) {
          const week = reflectionsData[j][2];
          // Parse contributions back into array format
          const contribLines = (reflectionsData[j][3] || '').split('\n').filter(l => l.trim());
          const contributions = contribLines.map(line => {
            const colonIdx = line.indexOf(':');
            return colonIdx > 0
              ? { date: line.substring(0, colonIdx).trim(), task: line.substring(colonIdx + 1).trim() }
              : { date: '', task: line.trim() };
          });
          // Parse goals back into array
          const goals = (reflectionsData[j][7] || '').split('\n').filter(l => l.trim());

          weeklyReflections[week] = {
            week: parseInt(week),
            contributions,
            evidenceLinks: reflectionsData[j][4] || '',
            challenges: reflectionsData[j][5] || '',
            solutions: reflectionsData[j][6] || '',
            goals,
            submittedAt: reflectionsData[j][8],
            submitted: true,
            // Grade in column L (index 11), Feedback in column M (index 12)
            teacherGrade: reflectionsData[j][11] || undefined,
            teacherFeedback: reflectionsData[j][12] || ''
          };
        }
      }

      const deliverablesSheet = ss.getSheetByName(SHEET_NAMES.DELIVERABLES);
      const deliverablesData = deliverablesSheet.getDataRange().getValues();
      const deliverables = {};

      for (let j = 1; j < deliverablesData.length; j++) {
        if (deliverablesData[j][0] === email) {
          const id = deliverablesData[j][2];
          deliverables[id] = {
            content: deliverablesData[j][4],
            links: deliverablesData[j][5],
            selfAssessment: deliverablesData[j][6],
            status: deliverablesData[j][7],
            submitted: deliverablesData[j][7] === 'completed',
            submittedAt: deliverablesData[j][8],
            // Grade in column J (index 9), Feedback in column K (index 10)
            teacherGrade: deliverablesData[j][9] !== '' && deliverablesData[j][9] !== null && deliverablesData[j][9] !== undefined ? deliverablesData[j][9] : undefined,
            teacherFeedback: deliverablesData[j][10] || ''
          };
        }
      }

      // Load evidence photos from Evidence sheet
      // Supports both legacy base64 and new Drive-based storage
      const evidenceSheet = ss.getSheetByName(SHEET_NAMES.EVIDENCE);
      const evidenceData = evidenceSheet.getDataRange().getValues();
      const evidence = [];

      for (let j = 1; j < evidenceData.length; j++) {
        if (evidenceData[j][0] === email) {
          const evidenceItem = {
            type: 'weekly',
            week: evidenceData[j][2],
            filename: evidenceData[j][3],
            uploadedAt: evidenceData[j][4],
            data: evidenceData[j][5] || ''  // Base64 image data (legacy)
          };
          // Add Drive fields if they exist (columns 7-9)
          if (evidenceData[j][6]) evidenceItem.driveId = evidenceData[j][6];
          if (evidenceData[j][7]) evidenceItem.thumbnailLink = evidenceData[j][7];
          if (evidenceData[j][8]) evidenceItem.webViewLink = evidenceData[j][8];
          evidence.push(evidenceItem);
        }
      }

      return { student, weeklyReflections, deliverables, evidence, codeSnippets: [] };
    }
  }

  // Student not found at all
  return { error: 'Student not found' };
}

/**
 * Load team data
 */
function loadTeamData(team, period) {
  initializeSheets();
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  const studentsSheet = ss.getSheetByName(SHEET_NAMES.STUDENTS);
  const reflectionsSheet = ss.getSheetByName(SHEET_NAMES.REFLECTIONS);
  const deliverablesSheet = ss.getSheetByName(SHEET_NAMES.DELIVERABLES);

  const studentsData = studentsSheet.getDataRange().getValues();
  const reflectionsData = reflectionsSheet.getDataRange().getValues();
  const deliverablesData = deliverablesSheet.getDataRange().getValues();

  const members = [];

  for (let i = 1; i < studentsData.length; i++) {
    if (studentsData[i][2] === team && studentsData[i][3] === period) {
      const email = studentsData[i][0];

      // Count reflections
      let reflectionCount = 0;
      for (let j = 1; j < reflectionsData.length; j++) {
        if (reflectionsData[j][0] === email) reflectionCount++;
      }

      // Count deliverables
      let deliverableCount = 0;
      for (let j = 1; j < deliverablesData.length; j++) {
        if (deliverablesData[j][0] === email && deliverablesData[j][7] === 'completed') {
          deliverableCount++;
        }
      }

      // Calculate points
      let points = reflectionCount * 20;
      const pointValues = { 0: 20, 11: 50, 12: 50, 21: 50, 22: 50, 23: 50, 24: 75, 25: 50, 26: 50, 27: 50, 51: 80 };
      for (let j = 1; j < deliverablesData.length; j++) {
        if (deliverablesData[j][0] === email && deliverablesData[j][7] === 'completed') {
          const id = deliverablesData[j][2];
          points += pointValues[id] || 0;
        }
      }

      members.push({
        name: studentsData[i][1],
        initials: studentsData[i][1].split(' ').map(n => n[0]).join('').toUpperCase(),
        reflections: reflectionCount,
        deliverables: deliverableCount,
        points: points
      });
    }
  }

  const teamNames = {
    'drivetrain': 'Drivetrain',
    'intake': 'Intake/Collector',
    'shooter': 'Shooter/Launcher',
    'climber': 'Climber',
    'autonomous': 'Autonomous/Vision',
    'integration': 'Integration/Electrical'
  };

  const totalPossible = 900;
  const avgPoints = members.length > 0
    ? Math.round(members.reduce((sum, m) => sum + m.points, 0) / members.length)
    : 0;

  return {
    teamName: teamNames[team] || team,
    members: members,
    totalProgress: Math.round((avgPoints / totalPossible) * 100)
  };
}

/**
 * Load all data (for teacher dashboard)
 */
function loadAllData() {
  initializeSheets();
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  function safeGetSheet(name) {
    try {
      const sheet = ss.getSheetByName(name);
      if (!sheet) return [[]];
      return sheet.getDataRange().getValues();
    } catch (e) {
      logActivity('ERROR', 'system', 'loadAllData failed for sheet: ' + name + ' — ' + e.toString());
      return [[]];
    }
  }

  const students     = safeGetSheet(SHEET_NAMES.STUDENTS);
  const reflections  = safeGetSheet(SHEET_NAMES.REFLECTIONS);
  const deliverables = safeGetSheet(SHEET_NAMES.DELIVERABLES);
  const evidence     = safeGetSheet(SHEET_NAMES.EVIDENCE);
  const quiz         = safeGetSheet(SHEET_NAMES.QUIZ);  // legacy quiz sheet (kept for backward-compat)

  // Load every quiz sheet registered in QUIZ_REGISTRY, keyed by quizId so the
  // teacher portal can pick the right rows per quiz (e.g. final_exam vs claw).
  const quizzes = {};
  const quizSettings = {};   // { quizId: { excluded: [...], maxPoints } } — max after excluded questions
  if (typeof QUIZ_REGISTRY !== 'undefined') {
    Object.keys(QUIZ_REGISTRY).forEach(quizId => {
      const sheetName = QUIZ_REGISTRY[quizId].sheetName || SHEET_NAMES.QUIZ;
      quizzes[quizId] = safeGetSheet(sheetName).slice(1);
      quizSettings[quizId] = { excluded: quizExcludedIds(quizId), bonus: quizBonus(quizId), maxPoints: quizScoredMax(quizId) };
    });
  }

  // Pass/fail safety tests: rows go into the same `quizzes` map, plus a small
  // list (in display order) so the teacher portal can add a column per test.
  const safetyQuizzes = [];
  if (typeof SAFETY_QUIZ_REGISTRY !== 'undefined') {
    Object.keys(SAFETY_QUIZ_REGISTRY)
      .sort((a, b) => (SAFETY_QUIZ_REGISTRY[a].order || 99) - (SAFETY_QUIZ_REGISTRY[b].order || 99))
      .forEach(quizId => {
        const q = SAFETY_QUIZ_REGISTRY[quizId];
        quizzes[quizId] = safeGetSheet(q.sheetName).slice(1);
        safetyQuizzes.push({ id: quizId, name: q.name, questionCount: q.questions.length });
      });
  }

  return {
    students:     students.slice(1),
    reflections:  reflections.slice(1),
    deliverables: deliverables.slice(1),
    evidence:     evidence.slice(1),
    quiz:         quiz.slice(1),     // legacy — kept so older frontends still work
    quizzes:      quizzes,           // new — keyed by quizId
    quizSettings: quizSettings,      // excluded questions + scored max per quiz
    safetyQuizzes: safetyQuizzes,    // [{id, name, questionCount}] — pass/fail, rows in quizzes[id]
    noCount:      noCountMap_(),     // { emailLower: [deliverableId] } — excused (accommodations)
    summary: {
      totalStudents:     Math.max(0, students.length - 1),
      totalReflections:  Math.max(0, reflections.length - 1),
      totalDeliverables: Math.max(0, deliverables.length - 1)
    }
  };
}

/**
 * Export all data as formatted report
 */
function exportAllData() {
  const data = loadAllData();

  // Group by student
  const studentReports = {};

  data.students.forEach(s => {
    studentReports[s[0]] = {
      name: s[1],
      team: s[2],
      period: s[3],
      reflections: [],
      deliverables: []
    };
  });

  data.reflections.forEach(r => {
    if (studentReports[r[0]]) {
      studentReports[r[0]].reflections.push({
        week: r[2],
        contributions: r[3],
        submittedAt: r[8]
      });
    }
  });

  data.deliverables.forEach(d => {
    if (studentReports[d[0]]) {
      studentReports[d[0]].deliverables.push({
        title: d[3],
        status: d[7],
        submittedAt: d[8],
        grade: d[9]
      });
    }
  });

  return {
    exportedAt: new Date().toISOString(),
    reports: studentReports
  };
}

/**
 * Save grades and feedback from teacher portal
 */
function saveGrades(grades) {
  initializeSheets();
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let rowsUpdated = 0;
  const missed = [];

  grades.forEach(gradeData => {
    const { email, type, assignmentId, grade, feedback } = gradeData;

    const gradedAt = new Date().toISOString();
    let found = false;

    if (type === 'reflection') {
      const sheet = ss.getSheetByName(SHEET_NAMES.REFLECTIONS);
      const data = sheet.getDataRange().getValues();

      // Ensure we have grade, feedback, and graded at columns
      const headerRow = data[0];
      if (headerRow.length < 13 || headerRow[11] !== 'Grade') {
        sheet.getRange(1, 12).setValue('Grade');
      }
      if (headerRow.length < 13 || headerRow[12] !== 'Feedback') {
        sheet.getRange(1, 13).setValue('Feedback');
      }
      if (headerRow.length < 14 || headerRow[13] !== 'Graded At') {
        sheet.getRange(1, 14).setValue('Graded At');
      }

      // Find the reflection row
      for (let i = 1; i < data.length; i++) {
        if (data[i][0] === email && data[i][2] == assignmentId) {
          if (grade !== '') sheet.getRange(i + 1, 12).setValue(parseFloat(grade));
          if (feedback !== '') sheet.getRange(i + 1, 13).setValue(feedback);
          if (grade !== '' || feedback !== '') sheet.getRange(i + 1, 14).setValue(gradedAt);
          found = true;
          rowsUpdated++;
          break;
        }
      }
    } else if (type === 'deliverable') {
      const sheet = ss.getSheetByName(SHEET_NAMES.DELIVERABLES);
      const data = sheet.getDataRange().getValues();

      // Ensure we have feedback and graded at columns
      const headerRow = data[0];
      if (headerRow.length < 11 || headerRow[10] !== 'Feedback') {
        sheet.getRange(1, 11).setValue('Feedback');
      }
      if (headerRow.length < 12 || headerRow[11] !== 'Graded At') {
        sheet.getRange(1, 12).setValue('Graded At');
      }

      // Find and update all matching deliverable rows (handles duplicates)
      for (let i = 1; i < data.length; i++) {
        if (data[i][0] === email && data[i][2] == assignmentId) {
          if (grade !== '') sheet.getRange(i + 1, 10).setValue(parseFloat(grade));
          if (feedback !== '') sheet.getRange(i + 1, 11).setValue(feedback);
          if (grade !== '' || feedback !== '') sheet.getRange(i + 1, 12).setValue(gradedAt);
          // Manual grade on work that was never turned in: mark it completed so it
          // stops counting as missing (and stops reminder emails).
          if (gradeData.manual && grade !== '' && data[i][7] !== 'completed') {
            sheet.getRange(i + 1, 8, 1, 2).setValues([['completed', data[i][8] || gradedAt]]);
          }
          found = true;
          rowsUpdated++;
        }
      }

      // Manual grade for a student with no row at all: create one.
      if (!found && gradeData.manual && grade !== '') {
        const name = studentNameFor_(email);
        if (name) {
          sheet.appendRow([
            email, name, assignmentId, gradeData.title || ('Deliverable ' + assignmentId),
            'Graded by teacher — no portfolio submission', '', '', 'completed', gradedAt,
            parseFloat(grade), feedback || '', gradedAt
          ]);
          logActivity('TEACHER_GRADE', email, 'Manual grade ' + grade + ' for deliverable ' + assignmentId + ' (no submission)');
          found = true;
          rowsUpdated++;
        }
      }
    }

    if (!found) missed.push({ email, type, assignmentId });
  });

  logActivity('GRADES', 'teacher', `Saved ${grades.length} grades — ${rowsUpdated} rows updated, ${missed.length} missed`);
  return { success: true, count: grades.length, rowsUpdated, missed };
}

function studentNameFor_(email) {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.STUDENTS).getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0] === email) return rows[i][1] || email;
  }
  return '';
}

// ── No Count (accommodations) ───────────────────────────────────────────────
// Per-student deliverables the teacher has excused. They leave the Behind count,
// reminder emails and grade totals. Stored in Script Properties as
// NO_COUNT = JSON { "<email lowercase>": [deliverableId, ...] }.
function noCountMap_() {
  try {
    return JSON.parse(PropertiesService.getScriptProperties().getProperty('NO_COUNT') || '{}') || {};
  } catch (e) {
    return {};
  }
}

function handleSetNoCount(data) {
  if (data.token !== TEACHER_TOKEN) return { error: 'Unauthorized' };
  const email = String(data.email || '').toLowerCase().trim();
  const id = Number(data.deliverableId);
  if (!email || isNaN(id)) return { error: 'Missing email or deliverableId' };

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const map = noCountMap_();
    const ids = (map[email] || []).filter(x => x !== id);
    if (data.noCount) ids.push(id);
    if (ids.length) map[email] = ids.sort((a, b) => a - b); else delete map[email];
    PropertiesService.getScriptProperties().setProperty('NO_COUNT', JSON.stringify(map));
    logActivity('NO_COUNT', email, (data.noCount ? 'No Count: ' : 'Counts again: ') + 'deliverable ' + id);
    return { success: true, email, deliverableId: id, noCount: !!data.noCount, ids: map[email] || [] };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Log activity
 */
function logActivity(type, email, details) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAMES.LOG);
    if (sheet) {
      sheet.appendRow([
        new Date().toISOString(),
        type,
        email || '',
        details || ''
      ]);
    }
  } catch (e) {
    console.error('Failed to log activity:', e);
  }
}

// ============================================
// TEACHER UTILITIES
// ============================================

/**
 * Create a summary report
 * Run this from Apps Script editor to generate a summary
 */
function generateSummaryReport() {
  const data = loadAllData();
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Create or get summary sheet
  let summarySheet = ss.getSheetByName('Summary Report');
  if (summarySheet) {
    summarySheet.clear();
  } else {
    summarySheet = ss.insertSheet('Summary Report');
  }

  // Header
  summarySheet.getRange(1, 1).setValue('Robotics Portfolio Summary Report');
  summarySheet.getRange(1, 1).setFontSize(18).setFontWeight('bold');
  summarySheet.getRange(2, 1).setValue(`Generated: ${new Date().toLocaleString()}`);

  // Stats
  summarySheet.getRange(4, 1, 1, 2).setValues([['Total Students', data.summary.totalStudents]]);
  summarySheet.getRange(5, 1, 1, 2).setValues([['Total Reflections', data.summary.totalReflections]]);
  summarySheet.getRange(6, 1, 1, 2).setValues([['Total Deliverables', data.summary.totalDeliverables]]);

  // Student progress table
  summarySheet.getRange(8, 1).setValue('Student Progress');
  summarySheet.getRange(8, 1).setFontWeight('bold');

  const headers = ['Name', 'Team', 'Period', 'Reflections', 'Deliverables', 'Est. Points'];
  summarySheet.getRange(9, 1, 1, headers.length).setValues([headers]);
  summarySheet.getRange(9, 1, 1, headers.length).setFontWeight('bold').setBackground('#e8eaed');

  let row = 10;
  data.students.forEach(student => {
    const email = student[0];
    const reflectionCount = data.reflections.filter(r => r[0] === email).length;
    const deliverableCount = data.deliverables.filter(d => d[0] === email && d[7] === 'completed').length;

    // Estimate points
    const pointValues = { 1: 50, 2: 50, 3: 75, 4: 50, 5: 75, 6: 50, 7: 50, 8: 75, 9: 100, 10: 100 };
    let points = reflectionCount * 20;
    data.deliverables.filter(d => d[0] === email && d[7] === 'completed').forEach(d => {
      points += pointValues[d[2]] || 0;
    });

    summarySheet.getRange(row, 1, 1, 6).setValues([[
      student[1], // Name
      student[2], // Team
      student[3], // Period
      reflectionCount,
      deliverableCount,
      points
    ]]);
    row++;
  });

  // Auto-resize columns
  summarySheet.autoResizeColumns(1, 6);

  SpreadsheetApp.getUi().alert('Summary report generated! Check the "Summary Report" sheet.');
}

/**
 * Send reminder emails via web request (called from teacher portal).
 * The portal sends the per-student missing list it already shows (Behind (n)),
 * so emails match the portal for every course. One bad address is skipped
 * instead of aborting the whole batch.
 */
function sendRemindersWeb(data) {
  if (data.token !== TEACHER_TOKEN) return { error: 'Unauthorized' };
  const reminders = Array.isArray(data.reminders) ? data.reminders : [];
  let emailsSent = 0;
  const emailedStudents = [];
  const skipped = [];

  reminders.forEach(r => {
    const email = String(r.email || '').trim();
    const name = String(r.name || '').trim();
    const missing = (Array.isArray(r.missing) ? r.missing : []).filter(Boolean);
    if (!missing.length) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      skipped.push({ name, email, reason: email ? 'invalid email' : 'no email on file' });
      return;
    }

    const body = `Hi ${name || 'there'},\n\nYou have missing portfolio work:\n- ${missing.join('\n- ')}` +
      `\n\nPlease submit it as soon as possible.\n\nPortfolio: https://mbombich-robotics.github.io/CTE/Portfolio/\n\nMr. B`;
    try {
      MailApp.sendEmail({ to: email, subject: 'Portfolio Reminder - Missing Work', body: body });
      emailsSent++;
      emailedStudents.push({ name, email, missing });
    } catch (e) {
      skipped.push({ name, email, reason: e.message });
    }
  });

  logActivity('REMINDERS', 'teacher', `Sent ${emailsSent} reminder emails via portal` +
    (skipped.length ? `; skipped ${skipped.length}` : ''));
  return { success: true, emailsSent, emailedStudents, skipped };
}

/**
 * Send reminder emails to students with missing work
 * Customize and run from Apps Script editor
 */
function sendReminderEmails() {
  // This is a template - customize before using
  const ui = SpreadsheetApp.getUi();
  const response = ui.alert(
    'Send Reminders',
    'This will send reminder emails to students with missing work. Continue?',
    ui.ButtonSet.YES_NO
  );

  if (response !== ui.Button.YES) return;

  const data = loadAllData();
  const currentWeek = Math.ceil((new Date() - new Date('2026-08-24')) / (1000 * 60 * 60 * 24 * 7));
  let emailsSent = 0;

  data.students.forEach(student => {
    const email = student[0];
    const name = student[1];

    // Check for missing reflections
    const submittedWeeks = data.reflections
      .filter(r => r[0] === email)
      .map(r => r[2]);

    const missingWeeks = [];
    for (let w = 1; w <= currentWeek; w++) {
      if (!submittedWeeks.includes(w)) {
        missingWeeks.push(w);
      }
    }

    if (missingWeeks.length > 0) {
      MailApp.sendEmail({
        to: email,
        subject: 'Robotics Portfolio Reminder - Missing Reflections',
        body: `Hi ${name},\n\nYou have missing weekly reflections for weeks: ${missingWeeks.join(', ')}.\n\nPlease submit them as soon as possible.\n\nPortfolio: https://mbombich-robotics.github.io/CTE/Portfolio/\n\nMr. B`
      });

      console.log(`Emailed ${email}: Missing weeks ${missingWeeks.join(', ')}`);
      emailsSent++;
    }
  });

  ui.alert(`Sent ${emailsSent} reminder emails. Check the execution log for details.`);
}

// ============================================
// AI FEEDBACK (Gemini)
// ============================================

/**
 * Get AI feedback on a student submission using Gemini API.
 * Requires GEMINI_API_KEY to be set in Script Properties:
 *   File > Project Settings > Script Properties > Add: GEMINI_API_KEY = your_key
 */
function getAIFeedback(data) {
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  if (!apiKey) {
    return { error: 'AI feedback is not configured. Set GEMINI_API_KEY in Script Properties.' };
  }

  const { type, content, title, week, rubricScores } = data;

  // Build the prompt based on submission type
  let submissionText = '';
  if (type === 'reflection') {
    const contributions = content.contributions || [];
    const contribText = contributions.map(c => `  ${c.date}: ${c.task}`).join('\n');
    submissionText = [
      `WEEKLY REFLECTION - Week ${week}`,
      '',
      'Daily Contributions:',
      contribText || '  (none provided)',
      '',
      'Challenges: ' + (content.challenges || '(not provided)'),
      'Solutions: ' + (content.solutions || '(not provided)'),
      '',
      'Goals for Next Week:',
      (content.goals || []).map(g => `  - ${g}`).join('\n') || '  (none provided)'
    ].join('\n');
  } else if (type === 'deliverable') {
    submissionText = [
      `DELIVERABLE: ${title || 'Untitled'}`,
      '',
      content.text || content || ''
    ].join('\n');
  }

  const selfAssessment = rubricScores ? `\nStudent self-assessment: ${JSON.stringify(rubricScores)}` : '';

  const prompt = `You are a supportive robotics engineering teacher reviewing a high school student's portfolio submission. Your goal is to help them improve their submission by one quality level.

SUBMISSION:
${submissionText}
${selfAssessment}

EVALUATION CRITERIA:
- Specificity: Does the student mention specific tools, components, code functions, or technical details? (e.g., "adjusted PID constants" vs "worked on the robot")
- Detail: Is the description thorough enough to understand what was accomplished?
- Completeness: Are all sections addressed with meaningful content?
- Insight: Does the student show genuine reflection, problem-solving thinking, and learning?

RESPONSE FORMAT - You MUST respond with valid JSON only, no markdown:
{
  "level": "A" or "B" or "C" or "D",
  "summary": "One sentence overall assessment",
  "scores": {
    "specificity": 1-4,
    "detail": 1-4,
    "completeness": 1-4,
    "insight": 1-4
  },
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["specific actionable suggestion 1", "specific actionable suggestion 2", "specific actionable suggestion 3"],
  "example": "Take one weak part of their submission and rewrite it to show what a stronger version looks like"
}

TONE GUIDELINES:
- If the submission is minimal or vague (D-level): Be warm and encouraging. Focus on easy, concrete wins. Example: "You mentioned working on the robot - try adding which specific part you worked on and what tool you used."
- If the submission shows effort but lacks depth (C-level): Be supportive but direct. Point out exactly where more detail would strengthen it.
- If the submission is solid but could be polished (B-level): Be professional. Highlight what makes it good and suggest refinements for excellence.
- If the submission is strong (A-level): Affirm the quality. Suggest minor polish only.

Remember: respond with ONLY the JSON object, no other text.`;

  try {
    const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + apiKey;

    const response = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024
        }
      }),
      muteHttpExceptions: true
    });

    const result = JSON.parse(response.getContentText());

    if (result.error) {
      return { error: 'Gemini API error: ' + result.error.message };
    }

    const aiText = result.candidates[0].content.parts[0].text;

    // Parse the JSON response (strip markdown code fences if present)
    const cleanJson = aiText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const feedback = JSON.parse(cleanJson);

    logActivity('AI_FEEDBACK', data.email || 'unknown', `${type} week ${week || ''}: Level ${feedback.level}`);

    return { success: true, feedback };
  } catch (error) {
    logActivity('AI_ERROR', data.email || 'unknown', error.toString());
    return { error: 'Failed to get AI feedback: ' + error.toString() };
  }
}

// ============================================
// QUIZ INFRASTRUCTURE
// ============================================
//
// Quiz questions and rubrics are stored in a SEPARATE file called quiz-content.js
// which is NOT tracked in git (see .gitignore) to keep questions private from students.
//
// To set up: in the Apps Script editor, create a second script file named quiz-content.js
// and paste the contents from your local copy (ask Mr. Bombich if you need it).
//
// quiz-content.js must define:
//   const QUIZ_REGISTRY = {
//     edp_quiz: { name, sheetName, maxPoints, context, questions: [{id, label, maxPts, question, rubric}, ...] }
//   };

// Safety tests live in a second private file, quiz-content-safety.js, which defines
// SAFETY_QUIZ_REGISTRY. Those quizzes are pass/fail (passFail: true, passPct) with
// unlimited attempts: every attempt is a new row on the quiz sheet, and the latest
// row is the student's current status. They are listed on the portfolio's Safety page,
// independent of the single teacher-activated quiz (quizKey).

// Helper — returns the registry entry for a quiz ID from either registry (or null)
function quizDef(quizId) {
  if (typeof QUIZ_REGISTRY !== 'undefined' && QUIZ_REGISTRY[quizId]) return QUIZ_REGISTRY[quizId];
  if (typeof SAFETY_QUIZ_REGISTRY !== 'undefined' && SAFETY_QUIZ_REGISTRY[quizId]) return SAFETY_QUIZ_REGISTRY[quizId];
  return null;
}

function quizIsPassFail(quizId) {
  const q = quizDef(quizId);
  return !!(q && q.passFail);
}

// Points needed to pass a pass/fail quiz (passPct defaults to 100%)
function quizPassPoints(quizId) {
  const q = quizDef(quizId) || {};
  const pct = q.passPct != null ? Number(q.passPct) : 100;
  return Math.ceil((Number(quizScoredMax(quizId)) || 0) * pct / 100);
}

// Helper — returns questions array for a quiz ID (falls back to [] if registry not loaded)
function quizQuestions(quizId) {
  const q = quizDef(quizId);
  return q ? q.questions : [];
}

// Helper — returns the sheet name for a quiz ID
function quizSheetName(quizId) {
  const q = quizDef(quizId);
  return q ? q.sheetName : SHEET_NAMES.QUIZ; // fallback to legacy constant
}

function handleGetQuizMeta(e) {
  const quizId = (e.parameter.quizId || 'edp_quiz').trim();
  const quiz = quizDef(quizId);
  if (!quiz) {
    return { error: 'Quiz registry not loaded or quiz not found: ' + quizId };
  }
  const excluded = quizExcludedIds(quizId);
  return {
    quizId,
    name: quiz.name,
    maxPoints: quizScoredMax(quizId),
    excluded,
    bonus: quizBonus(quizId),
    passFail: !!quiz.passFail,
    passPct: quiz.passFail ? (quiz.passPct != null ? quiz.passPct : 100) : null,
    passPoints: quiz.passFail ? quizPassPoints(quizId) : null,
    review: quiz.review || null,
    questions: quiz.questions.map(q => ({ id: q.id, label: q.label, pts: q.maxPts, text: q.question, type: q.type || 'open', options: q.options || null,
                                          hint: q.hint || null, ref: q.ref || null, excluded: excluded.indexOf(q.id) !== -1 }))
  };
}

// Lists the safety tests with this student's status on each (no question content).
function handleListSafetyQuizzes(e) {
  const email = (e.parameter.email || '').trim();
  if (typeof SAFETY_QUIZ_REGISTRY === 'undefined') return { quizzes: [] };
  const ids = Object.keys(SAFETY_QUIZ_REGISTRY)
    .sort((a, b) => (SAFETY_QUIZ_REGISTRY[a].order || 99) - (SAFETY_QUIZ_REGISTRY[b].order || 99));
  const quizzes = ids.map(quizId => {
    const quiz = SAFETY_QUIZ_REGISTRY[quizId];
    const item = { quizId, name: quiz.name, questionCount: quiz.questions.length,
                   passPct: quiz.passPct != null ? quiz.passPct : 100, review: quiz.review || null,
                   attempts: 0, passed: false, passedAt: null, gradingPending: false, lastScore: null };
    if (!email) return item;
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(quiz.sheetName);
    if (!sheet || sheet.getLastRow() < 2) return item;
    const n = quiz.questions.length;
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, Math.max(sheet.getLastColumn(), 3 + n * 3 + 4)).getValues()
      .filter(r => String(r[1]).toLowerCase().trim() === email.toLowerCase());
    item.attempts = rows.length;
    const passRow = rows.find(quizRowPassed);
    if (passRow) { item.passed = true; item.passedAt = String(passRow[0]); }
    if (rows.length) {
      const last = rows[rows.length - 1];
      const total = last[3 + n * 3];
      item.gradingPending = !item.passed && (total === '' || total === null);
      item.lastScore = (total === '' || total === null) ? null : Number(total);
    }
    return item;
  });
  return { quizzes };
}

// ── Question exclusions ("no-grade" a question after the fact) ──────────────────
// Stored per quiz in Script Properties as QUIZ_EXCLUDED_<quizId> = JSON array of question ids.
// Excluded questions stay on the sheet but are left out of AI Total and the quiz's max points.
function quizExcludedIds(quizId) {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty('QUIZ_EXCLUDED_' + quizId);
    const ids = raw ? JSON.parse(raw) : [];
    return Array.isArray(ids) ? ids : [];
  } catch (e) {
    return [];
  }
}

// QUIZ_BONUS_<quizId> = 'true' → excluded questions become extra credit: they still add to
// AI Total when answered correctly, but stay out of the max points.
function quizBonus(quizId) {
  return PropertiesService.getScriptProperties().getProperty('QUIZ_BONUS_' + quizId) === 'true';
}

// Returns a test for whether a question's score is added to AI Total.
function quizCountsToward(quizId) {
  const excluded = quizExcludedIds(quizId);
  const bonus = quizBonus(quizId);
  return qid => bonus || excluded.indexOf(qid) === -1;
}

function quizScoredMax(quizId) {
  const excluded = quizExcludedIds(quizId);
  const questions = quizQuestions(quizId);
  if (!questions.length) return (quizDef(quizId) || {}).maxPoints;
  return questions.reduce((sum, q) => sum + (excluded.indexOf(q.id) === -1 ? (Number(q.maxPts) || 0) : 0), 0);
}

/**
 * Teacher sets which questions are not scored, then every graded row's AI Total is
 * recalculated from the per-question scores already on the sheet.
 */
function handleSetQuizExclusions(data) {
  if (data.token !== TEACHER_TOKEN) return { error: 'Unauthorized' };
  const quizId = (data.quizId || '').trim();
  const questions = quizQuestions(quizId);
  if (!questions.length) return { error: 'Quiz not found: ' + quizId };

  const validIds = questions.map(q => q.id);
  const excluded = (Array.isArray(data.excluded) ? data.excluded : []).filter(id => validIds.indexOf(id) !== -1);
  const bonus = !!data.bonus && excluded.length > 0;
  PropertiesService.getScriptProperties().setProperty('QUIZ_EXCLUDED_' + quizId, JSON.stringify(excluded));
  PropertiesService.getScriptProperties().setProperty('QUIZ_BONUS_' + quizId, String(bonus));
  const counts = quizCountsToward(quizId);

  const sheet = getOrCreateQuizSheet(quizId);
  const lastRow = sheet.getLastRow();
  const aiTotalCol = 3 + questions.length * 3;            // 0-based index in the row
  let rowsUpdated = 0;
  if (lastRow > 1) {
    const rows = sheet.getRange(2, 1, lastRow - 1, aiTotalCol + 1).getValues();
    const totals = rows.map(r => {
      const current = r[aiTotalCol];
      if (current === '' || current === null) return [current];   // not graded yet
      let total = 0;
      questions.forEach((q, i) => {
        if (counts(q.id)) total += Number(r[3 + i * 3 + 1]) || 0;
      });
      rowsUpdated++;
      return [total];
    });
    sheet.getRange(2, aiTotalCol + 1, totals.length, 1).setValues(totals);
  }

  const maxPoints = quizScoredMax(quizId);
  logActivity('QUIZ_EXCLUSIONS', 'teacher', quizId + ' | ' + (bonus ? 'extra credit' : 'not scored') + ': ' +
    (excluded.join(', ') || 'none') + ' | max ' + maxPoints + ' | ' + rowsUpdated + ' rows recalculated');
  return { success: true, excluded, bonus, maxPoints, rowsUpdated };
}

// QUIZ_QUESTIONS: legacy claw-quiz fallback removed. Quiz content lives in quiz-content.js (not tracked in git).
// Without quiz-content.js, quiz functions fail gracefully with a 'no questions found' error.
const QUIZ_QUESTIONS = [];

function getOrCreateQuizSheet(quizId) {
  quizId = quizId || 'edp_quiz';
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sName = quizSheetName(quizId);
  let sheet = ss.getSheetByName(sName);
  if (!sheet) {
    sheet = ss.insertSheet(sName);
    const questions = quizQuestions(quizId).length ? quizQuestions(quizId) : QUIZ_QUESTIONS;
    const headers = ['Timestamp', 'Email', 'Name'];
    questions.forEach(q => {
      headers.push(q.label + ' Answer', q.label + ' AI Score', q.label + ' AI Feedback');
    });
    headers.push('AI Total', 'Teacher Final Score');
    if (quizIsPassFail(quizId)) headers.push('Attempt', 'Result');
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    let col = 4;
    questions.forEach(() => {
      sheet.setColumnWidth(col,     320);
      sheet.setColumnWidth(col + 1, 80);
      sheet.setColumnWidth(col + 2, 260);
      col += 3;
    });
    sheet.setColumnWidth(col, 80);
    sheet.setColumnWidth(col + 1, 120);
  }
  return sheet;
}

// Returns the 1-based row of the student's LATEST submission (0 if none). One-attempt
// quizzes only ever have one row per email; pass/fail quizzes get a row per attempt.
function quizEmailSubmitted(sheet, email) {
  const data = sheet.getDataRange().getValues();
  for (let i = data.length - 1; i >= 1; i--) {
    if (String(data[i][1]).toLowerCase().trim() === email.toLowerCase().trim()) return i + 1; // 1-based row
  }
  return 0;
}

// True if a pass/fail quiz row is marked PASS. Searches the whole row rather than one
// fixed column: rows written before the question count changed have their Result
// column further right (or left) than the current layout puts it.
function quizRowPassed(row) {
  return row.slice(3).some(v => v === 'PASS');
}

// Pass/fail bookkeeping columns sit after Teacher Final Score (1-based).
function quizAttemptCol(quizId) { return quizQuestions(quizId).length * 3 + 6; }
function quizResultCol(quizId)  { return quizQuestions(quizId).length * 3 + 7; }

// Writes PASS / NOT YET for a graded pass/fail attempt; returns the pass/fail summary.
function quizRecordResult(quizId, sheet, rowNum, aiTotal) {
  const passed = Number(aiTotal) >= quizPassPoints(quizId);
  sheet.getRange(rowNum, quizResultCol(quizId)).setValue(passed ? 'PASS' : 'NOT YET');
  const attempt = sheet.getRange(rowNum, quizAttemptCol(quizId)).getValue();
  return { passFail: true, passed, attempt: Number(attempt) || 1, passPoints: quizPassPoints(quizId) };
}

function handleCheckQuiz(e) {
  const email = (e.parameter.email || '').trim();
  if (!email) return { error: 'Missing email' };
  const quizId = (e.parameter.quizId || 'edp_quiz').trim();
  const sheet = getOrCreateQuizSheet(quizId);
  const row = quizEmailSubmitted(sheet, email);
  if (!row) return { submitted: false };

  const rowData = sheet.getRange(row, 1, 1, sheet.getLastColumn()).getValues()[0];
  const questions = quizQuestions(quizId).length ? quizQuestions(quizId) : QUIZ_QUESTIONS;
  const grades = {};
  let col = 3; // 0-based: col 0=timestamp, 1=email, 2=name, 3=first answer
  questions.forEach(q => {
    grades[q.id] = { answer: rowData[col], score: rowData[col + 1], feedback: rowData[col + 2] };
    col += 3;
  });
  const aiTotal = rowData[col];
  const gradingPending = (aiTotal === '' || aiTotal === null || aiTotal === undefined);
  const result = { submitted: true, grades, aiTotal, gradingPending };
  if (quizIsPassFail(quizId)) {
    result.passFail   = true;
    result.attempt    = Number(rowData[col + 2]) || 1;
    result.passed     = quizRowPassed(rowData);
    result.passPoints = quizPassPoints(quizId);
  }
  return result;
}

function handleSubmitQuiz(data) {
  if (data.token !== TEACHER_TOKEN && !data.email) return { error: 'Unauthorized' };
  const email = (data.email || '').trim();
  if (!email) return { error: 'Missing email' };
  const quizId = (data.quizId || 'edp_quiz').trim();
  const questions = quizQuestions(quizId).length ? quizQuestions(quizId) : QUIZ_QUESTIONS;

  const sheet = getOrCreateQuizSheet(quizId);
  const passFail = quizIsPassFail(quizId);
  const prevRow = quizEmailSubmitted(sheet, email);
  let attempt = 1;
  if (prevRow) {
    if (!passFail) return { success: false, error: 'already_submitted' };
    // Pass/fail: a retake is allowed only after the latest attempt is graded and not passed
    const n = questions.length;
    const prev = sheet.getRange(prevRow, 1, 1, Math.max(sheet.getLastColumn(), n * 3 + 7)).getValues()[0];
    if (quizRowPassed(prev)) return { success: false, error: 'already_passed' };
    if (prev[n * 3 + 3] === '' || prev[n * 3 + 3] === null) return { success: false, error: 'grading_pending' };
    attempt = (Number(prev[n * 3 + 5]) || 1) + 1;
  }

  // Save answers immediately — grading happens separately via gradeQuizPending
  const row = [data.timestamp || new Date().toLocaleString(), email, data.name || ''];
  questions.forEach(q => {
    row.push((data[q.id] || '').trim(), '', ''); // answer, empty score, empty feedback
  });
  row.push('', ''); // empty aiTotal, empty teacher-final col
  if (passFail) row.push(attempt, '');
  sheet.appendRow(row);

  logActivity('QUIZ_SUBMIT', email, quizId + (passFail ? ' attempt ' + attempt : '') + ' — answers saved, grading pending');
  return { success: true, gradingPending: true, attempt };
}

function handleGradeQuizPending(e) {
  const email = (e.parameter.email || '').trim();
  if (!email) return { error: 'Missing email' };
  const quizId = (e.parameter.quizId || 'edp_quiz').trim();

  const sheet = getOrCreateQuizSheet(quizId);
  const rowNum = quizEmailSubmitted(sheet, email);
  if (!rowNum) return { error: 'not_submitted' };

  const questions = quizQuestions(quizId).length ? quizQuestions(quizId) : QUIZ_QUESTIONS;
  const rowData = sheet.getRange(rowNum, 1, 1, sheet.getLastColumn()).getValues()[0];

  // Check if already graded (aiTotal column non-empty)
  let col = 3;
  questions.forEach(() => { col += 3; });
  const existingTotal = rowData[col]; // 0-based index of aiTotal
  if (existingTotal !== '' && existingTotal !== null && existingTotal !== undefined) {
    const grades = {};
    let c = 3;
    questions.forEach(q => {
      grades[q.id] = { answer: rowData[c], score: rowData[c + 1], feedback: rowData[c + 2] };
      c += 3;
    });
    const done = { success: true, grades, aiTotal: existingTotal };
    if (quizIsPassFail(quizId)) Object.assign(done, quizRecordResult(quizId, sheet, rowNum, existingTotal));
    return done;
  }

  // Read saved answers
  const answers = { email, name: rowData[2] };
  let c = 3;
  questions.forEach(q => { answers[q.id] = rowData[c]; c += 3; });

  // Run AI grading
  let gradeMap = {};
  try {
    gradeMap = gradeQuiz(quizId, answers);
  } catch(err) {
    logActivity('QUIZ_GRADE_ERROR', email, err.toString());
    return { success: false, gradingPending: true, error: err.toString() };
  }

  // Calculate total (excluded questions don't count unless they're extra credit) and write grades back in one batch
  const counts = quizCountsToward(quizId);
  let aiTotal = 0;
  const newRow = rowData.slice();
  let ci = 3;
  questions.forEach(q => {
    const g = gradeMap[q.id] || { score: 0, feedback: '' };
    const score = Math.min(Number(g.score) || 0, q.maxPts);
    if (counts(q.id)) aiTotal += score;
    newRow[ci + 1] = score;
    newRow[ci + 2] = g.feedback || '';
    if (gradeMap[q.id]) gradeMap[q.id].answer = answers[q.id];
    ci += 3;
  });
  newRow[ci] = aiTotal; // aiTotal column
  sheet.getRange(rowNum, 1, 1, newRow.length).setValues([newRow]);

  const graded = { success: true, grades: gradeMap, aiTotal };
  if (quizIsPassFail(quizId)) Object.assign(graded, quizRecordResult(quizId, sheet, rowNum, aiTotal));
  logActivity('QUIZ_GRADE', email, `${quizId} AI Total: ${aiTotal}/${quizScoredMax(quizId)}` + (graded.passFail ? (graded.passed ? ' PASS' : ' NOT YET') : ''));
  return graded;
}

function handleRegradeQuiz(data) {
  if (data.token !== TEACHER_TOKEN) return { error: 'Unauthorized' };
  const email = (data.email || '').trim();
  if (!email) return { error: 'Missing email' };
  const quizId = (data.quizId || 'edp_quiz').trim();
  const questions = quizQuestions(quizId).length ? quizQuestions(quizId) : QUIZ_QUESTIONS;

  const sheet = getOrCreateQuizSheet(quizId);
  const rowNum = quizEmailSubmitted(sheet, email);
  if (!rowNum) return { error: 'No submission found for ' + email };

  const rowData = sheet.getRange(rowNum, 1, 1, sheet.getLastColumn()).getValues()[0];
  const answers = {};
  let col = 3;
  questions.forEach(q => { answers[q.id] = rowData[col]; col += 3; });

  let gradeMap, gradingError = null;
  try {
    gradeMap = gradeQuiz(quizId, answers);
  } catch(err) {
    gradingError = err.toString();
    logActivity('QUIZ_REGRADE_ERROR', email, gradingError);
    return { success: false, error: gradingError };
  }

  const counts = quizCountsToward(quizId);
  let aiTotal = 0;
  col = 3;
  questions.forEach(q => {
    const g = gradeMap[q.id] || { score: 0, feedback: '' };
    const score = Math.min(Number(g.score) || 0, q.maxPts);
    if (counts(q.id)) aiTotal += score;
    sheet.getRange(rowNum, col + 2).setValue(score);
    sheet.getRange(rowNum, col + 3).setValue(g.feedback || '');
    col += 3;
  });
  sheet.getRange(rowNum, col + 1).setValue(aiTotal);
  if (quizIsPassFail(quizId)) quizRecordResult(quizId, sheet, rowNum, aiTotal);

  logActivity('QUIZ_REGRADE', email, `AI Total: ${aiTotal}/${quizScoredMax(quizId)}`);
  return { success: true, grades: gradeMap, aiTotal };
}

function handleSaveQuizGrade(data) {
  if (data.token !== TEACHER_TOKEN) return { error: 'Unauthorized' };
  const email = (data.email || '').trim();
  if (!email) return { error: 'Missing email' };
  const quizId = (data.quizId || 'edp_quiz').trim();
  const questions = quizQuestions(quizId).length ? quizQuestions(quizId) : QUIZ_QUESTIONS;
  const sheet = getOrCreateQuizSheet(quizId);
  const rowNum = quizEmailSubmitted(sheet, email);
  if (!rowNum) return { error: 'No submission found' };
  // Teacher Final Score column: 1-indexed = 3(fixed cols) + N*3(question cols) + 1(aiTotal) + 1 = N*3 + 5
  // But Apps Script setRange is 1-indexed: col 1 = timestamp, so offset by 1
  // 0-indexed: col = 3 + N*3 + 1 = N*3+4; 1-indexed: N*3+5
  const teacherFinalCol = questions.length * 3 + 5;
  sheet.getRange(rowNum, teacherFinalCol).setValue(data.score);
  logActivity('QUIZ_GRADE_SAVED', email, 'Teacher final: ' + data.score);
  return { success: true };
}

function gradeQuiz(quizId, answers) {
  const questions = quizQuestions(quizId).length ? quizQuestions(quizId) : QUIZ_QUESTIONS;
  if (!questions.length) throw new Error('No questions found for quiz: ' + quizId);

  const gradeMap = {};

  // Grade MC questions deterministically — no Claude needed
  const mcQuestions   = questions.filter(q => q.type === 'mc');
  const openQuestions = questions.filter(q => q.type !== 'mc');

  mcQuestions.forEach(q => {
    const given   = (answers[q.id] || '').trim().toUpperCase();
    const correct = (q.correctAnswer || '').toUpperCase();
    const isRight = given === correct;

    // Look up the full option text so the feedback shows the actual answer,
    // not just the letter. Options are stored as e.g. "A) Foo bar"; strip the
    // leading "X) " prefix to leave just the answer content.
    let correctText = '';
    if (Array.isArray(q.options)) {
      const match = q.options.find(opt => String(opt).trim().toUpperCase().startsWith(correct + ')'));
      if (match) correctText = String(match).replace(/^\s*[A-Z]\)\s*/i, '').trim();
    }

    // Pass/fail quizzes allow retakes, so they never reveal the correct answer.
    gradeMap[q.id] = {
      score:    isRight ? q.maxPts : 0,
      feedback: isRight
        ? 'Correct!'
        : quizIsPassFail(quizId)
        ? 'Incorrect — review this topic and try again.'
        : 'Incorrect — the correct answer is ' + q.correctAnswer + (correctText ? ': ' + correctText : '') + '.'
    };
  });

  // If there are no open-ended questions, skip Claude entirely
  if (!openQuestions.length) return gradeMap;

  const context = (quizDef(quizId) || {}).context || 'robotics and programming';

  const apiKey = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY not set in Script Properties.');

  const responseTemplate = openQuestions.map(q => `  "${q.id}": {"score": <int 0-${q.maxPts}>, "feedback": "<1-2 sentences>"}`).join(',\n');
  let prompt = `You are grading a high school robotics quiz about ${context}.
Grade each answer using only its rubric. Be fair but strict. Award partial credit for partial understanding.

Respond with ONLY a valid JSON object — no markdown fences, no other text:
{\n${responseTemplate}\n}

`;

  openQuestions.forEach(q => {
    const answer = (answers[q.id] || '').trim() || '(no answer)';
    prompt += `---\nid: ${q.id} | max: ${q.maxPts}\nQuestion: ${q.question}\nRubric: ${q.rubric}\nStudent answer: "${answer.replace(/"/g, "'").substring(0, 800)}"\n\n`;
  });

  const url = 'https://api.anthropic.com/v1/messages';
  const fetchOpts = {
    method: 'post',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json'
    },
    payload: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }]
    }),
    muteHttpExceptions: true
  };

  const response = UrlFetchApp.fetch(url, fetchOpts);
  const result = JSON.parse(response.getContentText());
  if (result.type === 'error') throw new Error('Claude: ' + result.error.message);

  const text = result.content[0].text;
  const cleaned = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  const openGrades = JSON.parse(cleaned);
  Object.assign(gradeMap, openGrades);
  return gradeMap;
}

/**
 * Create menu when spreadsheet opens
 */
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Robotics Portfolio')
    .addItem('Initialize Sheets', 'initializeSheets')
    .addItem('Generate Summary Report', 'generateSummaryReport')
    .addItem('Send Reminder Emails', 'sendReminderEmails')
    .addToUi();
}

// ============================================
// DESIGN BRIEF AI GRADING
// ============================================

function handleGradeDesignBrief(data) {
  if (data.token !== TEACHER_TOKEN) return { error: 'Unauthorized' };
  var deliverableId = Number(data.deliverableId);

  // ── D0: Career Ready Practices (plain text) ──────────────────────────────
  if (deliverableId === 0) {
    var content = (data.content || '').trim();
    if (!content) return { error: 'No reflection content provided' };
    try {
      var grades = gradeWithRubric(content, 'No external hyperlinks (plain text submission).', 0);
      return { success: true, grades };
    } catch(e) {
      return { success: false, error: e.message };
    }
  }

  // ── D11: Design Brief (Google Doc) ───────────────────────────────────────
  if (deliverableId === 11) {
    var docUrl  = (data.docUrl || '').trim();
    var idMatch = docUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
    if (!idMatch) return { success: false, error: 'Invalid Google Doc URL — paste the full sharing link.' };
    try {
      var doc  = DocumentApp.openById(idMatch[1]);
      var text = doc.getBody().getText();
      if (!text || text.trim().length < 80) {
        return { success: false, error: 'Document appears empty — ask the student to fill it in first.' };
      }
      var grades = gradeDocWithRubric(text, 11);
      return { success: true, grades };
    } catch(e) {
      Logger.log('handleGradeDesignBrief D11: ' + e);
      if (e.message && e.message.indexOf('does not exist') !== -1) {
        return { success: false, error: 'Document not found — check that the sharing link is set to "anyone with the link can view."' };
      }
      return { success: false, error: e.message };
    }
  }

  // ── D2.5: Wedge Physics Activity (plain text form submission) ───────────────
  if (deliverableId === 425) {
    var content = (data.content || '').trim();
    if (!content) return { success: false, error: 'No submission content provided.' };
    try {
      var grades = gradeDocWithRubric(content, 425);
      return { success: true, grades };
    } catch(e) {
      Logger.log('handleGradeDesignBrief D425: ' + e);
      return { success: false, error: e.message };
    }
  }

  return { success: false, error: 'AI grading is not configured for deliverable ' + deliverableId };
}

function handleGetStudentAIFeedback(data) {
  const deliverableId = Number(data.deliverableId);
  if (deliverableId !== 0) return { success: false, error: 'AI feedback only supported for D0' };
  const content = (data.content || '').trim();
  if (!content) return { success: false, error: 'No content provided' };
  try {
    const grades = gradeWithRubric(content, 'No external hyperlinks (plain text submission).', 0);
    return { success: true, grades };
  } catch(e) {
    return { success: false, error: e.message };
  }
}

// ============================================
// KEY COMMAND LEADERBOARD
// The Key Command keyboard game (Admin/KeyCommand-for-students.html), opened from the
// portfolio, posts each finished round here. Name and period always come from the
// Students sheet (never from the game), so the board shows "First L." and the real period.
// ============================================
var KEY_COMMAND_SHEET = 'Key Command';
var KEY_COMMAND_MODES = ['hunt', 'numpad', 'combo', 'workflow', 'files'];

function keyCommandSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(KEY_COMMAND_SHEET);
  if (!sh) {
    sh = ss.insertSheet(KEY_COMMAND_SHEET);
    sh.appendRow(['Timestamp', 'Email', 'Name', 'Period', 'Drill', 'Level', 'Score', 'Stars', 'Accuracy %', 'Time (s)']);
    sh.setFrozenRows(1);
  } else if (sh.getRange(1, 10).getValue() === '') {
    sh.getRange(1, 10).setValue('Time (s)');   // sheets made before v2.14.91
  }
  return sh;
}

// email -> {name, period} from the Students sheet
function keyCommandRoster_() {
  var rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.STUDENTS).getDataRange().getValues();
  var roster = {};
  for (var i = 1; i < rows.length; i++) {
    var email = String(rows[i][0] || '').toLowerCase().trim();
    if (email) roster[email] = { name: String(rows[i][1] || ''), period: rows[i][3] };
  }
  return roster;
}

// "Maria Lopez" -> "Maria L."
function keyCommandDisplayName_(full, email) {
  var parts = String(full || '').trim().split(/\s+/).filter(String);
  if (!parts.length) return email.split('@')[0];
  return parts.length > 1 ? parts[0] + ' ' + parts[parts.length - 1].charAt(0).toUpperCase() + '.' : parts[0];
}

function handleKeyCommandScore(data) {
  var email = String(data.email || '').toLowerCase().trim();
  var mode  = String(data.mode || '');
  var level = Number(data.level), score = Number(data.score), stars = Number(data.stars), acc = Number(data.accuracy);
  if (!email) return { success: false, error: 'Missing email.' };
  if (KEY_COMMAND_MODES.indexOf(mode) === -1 || [0, 1, 2].indexOf(level) === -1) return { success: false, error: 'Unknown drill.' };
  if (!(score >= 0 && score <= 100000) || [0, 1, 2, 3].indexOf(stars) === -1) return { success: false, error: 'Bad score.' };
  var me = keyCommandRoster_()[email];
  if (!me) return { success: false, error: 'Not registered in this portfolio.' };
  // Race time = answer time + 3 s per miss, sent in ms; stored in seconds (2 decimals).
  var timeMs = Number(data.timeMs);
  var timeS  = timeMs > 0 && timeMs < 3600000 ? Math.round(timeMs / 10) / 100 : '';
  keyCommandSheet_().appendRow([new Date(), email, me.name, me.period, mode, level + 1, Math.round(score), stars, isFinite(acc) ? acc : '', timeS]);
  return { success: true };
}

// Every player's best stars/score per drill level (summed), plus the fastest time on each drill level.
function handleKeyCommandBoard(params) {
  var meEmail = String(params.email || '').toLowerCase().trim();
  var roster  = keyCommandRoster_();
  var rows    = keyCommandSheet_().getDataRange().getValues();
  var best = {};   // email -> { 'hunt-1': {stars, score}, ... }
  var times = {};  // 'hunt-1' -> { email: fastest seconds }
  for (var i = 1; i < rows.length; i++) {
    var email = String(rows[i][1] || '').toLowerCase().trim();
    if (!email || !roster[email]) continue;   // dropped students fall off the board
    var key = rows[i][4] + '-' + rows[i][5];
    var t = Number(rows[i][9]);
    if (t > 0) {
      var tk = times[key] || (times[key] = {});
      if (!(tk[email] <= t)) tk[email] = t;
    }
    var b = best[email] || (best[email] = {});
    var cur = b[key] || (b[key] = { stars: 0, score: 0 });
    cur.stars = Math.max(cur.stars, Number(rows[i][7]) || 0);
    cur.score = Math.max(cur.score, Number(rows[i][6]) || 0);
  }
  var players = Object.keys(best).map(function(email) {
    var stars = 0, points = 0;
    Object.keys(best[email]).forEach(function(k) { stars += best[email][k].stars; points += best[email][k].score; });
    var p = { name: keyCommandDisplayName_(roster[email].name, email), period: roster[email].period, stars: stars, points: points };
    if (email === meEmail) p.me = true;
    return p;
  });
  players.sort(function(a, b) { return b.stars - a.stars || b.points - a.points; });
  // Fastest time per drill level (the ranking students see). players[] stays for older copies of the game.
  var drills = {};
  Object.keys(times).forEach(function(k) {
    drills[k] = Object.keys(times[k]).map(function(email) {
      var p = { name: keyCommandDisplayName_(roster[email].name, email), period: roster[email].period, time: times[k][email] };
      if (email === meEmail) p.me = true;
      return p;
    }).sort(function(a, b) { return a.time - b.time; });
  });
  var myPeriod = meEmail && roster[meEmail] && roster[meEmail].period !== '' ? roster[meEmail].period : null;
  return { success: true, players: players, drills: drills, myPeriod: myPeriod };
}

/**
 * One-time admin fix (run from the Apps Script editor): unlinks a student's Google Doc
 * for one deliverable so "Create My Document" appears again and pulls the current template.
 * Edit the two values below, then Run. The old doc stays in the student's Drive.
 */
function adminUnlinkDeliverableDoc() {
  var STUDENT = '14724';   // full email, or just the part before the @
  var DELIVERABLE_ID = 428; // DBL D2.7

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.STUDENTS);
  var rows  = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var email = String(rows[i][0] || '').toLowerCase().trim();
    if (email !== STUDENT.toLowerCase() && email.split('@')[0] !== STUDENT.toLowerCase()) continue;
    var raw = rows[i][8]; // col I — fullState JSON
    if (!raw || !String(raw).trim()) { Logger.log('No saved state for ' + email); return; }
    var state = JSON.parse(raw);
    var d = state.deliverables && state.deliverables[DELIVERABLE_ID];
    if (!d) { Logger.log('Deliverable ' + DELIVERABLE_ID + ' not found for ' + email + ' — nothing to do.'); return; }
    if (d.status === 'completed') { Logger.log('Deliverable ' + DELIVERABLE_ID + ' is already submitted for ' + email + ' — not changed.'); return; }
    Logger.log('Removing doc ' + (d.docUrl || d.docId) + ' from ' + email + ' / D' + DELIVERABLE_ID);
    delete state.deliverables[DELIVERABLE_ID];
    sheet.getRange(i + 1, 9).setValue(JSON.stringify(state));
    logActivity('ADMIN_UNLINK_DOC', 'teacher', 'Unlinked D' + DELIVERABLE_ID + ' doc for ' + email);
    Logger.log('✅ Done. Have the student hard-refresh the portfolio, then click Create My Document.');
    return;
  }
  Logger.log('No student found matching ' + STUDENT);
}

/**
 * Run from the editor: unlinks EVERY student's not-yet-submitted doc for one deliverable,
 * so each student gets a fresh copy of the current template from Create My Document.
 * Old docs are not deleted: the log lists each one so students can copy their work across.
 * Submitted (completed) docs are left alone.
 */
function adminUnlinkAllInProgressDocs() {
  var DELIVERABLE_ID = 147; // A4.7–4.8 (new Driving Course template)

  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.STUDENTS);
  var rows  = sheet.getDataRange().getValues();
  var unlinked = 0, kept = 0;
  for (var i = 1; i < rows.length; i++) {
    var email = String(rows[i][0] || '').toLowerCase().trim();
    var raw = rows[i][8]; // col I — fullState JSON
    if (!email || !raw || !String(raw).trim()) continue;
    var state;
    try { state = JSON.parse(raw); } catch (e) { Logger.log('Bad saved state for ' + email + ', skipped'); continue; }
    var d = state.deliverables && state.deliverables[DELIVERABLE_ID];
    if (!d) continue;
    if (d.status === 'completed') { kept++; Logger.log('KEPT (submitted): ' + rows[i][1] + ' ' + email); continue; }
    delete state.deliverables[DELIVERABLE_ID];
    sheet.getRange(i + 1, 9).setValue(JSON.stringify(state));
    unlinked++;
    Logger.log('UNLINKED: ' + rows[i][1] + ' ' + email + ', old doc: ' + (d.docUrl || d.docId));
  }
  logActivity('ADMIN_UNLINK_DOC', 'teacher', 'Unlinked ' + unlinked + ' in-progress D' + DELIVERABLE_ID + ' docs');
  Logger.log('✅ Done: ' + unlinked + ' unlinked, ' + kept + ' submitted docs kept. Students hard-refresh the portfolio (Ctrl+Shift+R), then click Create My Document.');
}

/**
 * Teacher-only: reset a submitted deliverable back to in-progress
 * so the student can correct and resubmit.
 */
function handleResetDeliverable(data) {
  if (data.token !== TEACHER_TOKEN) return { error: 'Unauthorized' };
  const email = data.email;
  const id = Number(data.deliverableId);

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let delivRowReset = false;

  // 1. Reset the Deliverables sheet row (if it exists)
  const delSheet = ss.getSheetByName(SHEET_NAMES.DELIVERABLES);
  const delValues = delSheet.getDataRange().getValues();
  for (let i = 1; i < delValues.length; i++) {
    if (delValues[i][0] === email && Number(delValues[i][2]) === id) {
      delSheet.getRange(i + 1, 8).setValue('in-progress'); // col H — status
      delSheet.getRange(i + 1, 9).setValue('');            // col I — submittedAt
      delivRowReset = true;
      break;
    }
  }

  // 2. Patch the student's fullState JSON so the portfolio app also sees
  //    in-progress (otherwise the portal keeps showing the draft as completed).
  let fullStatePatched = false;
  const studentsSheet = ss.getSheetByName(SHEET_NAMES.STUDENTS);
  const studentsData = studentsSheet.getDataRange().getValues();
  for (let i = 1; i < studentsData.length; i++) {
    if (studentsData[i][0] === email) {
      const raw = studentsData[i][8]; // col I — fullState JSON
      if (raw && raw.trim()) {
        try {
          const state = JSON.parse(raw);
          if (state.deliverables && state.deliverables[id]) {
            state.deliverables[id].status = 'in-progress';
            delete state.deliverables[id].submittedAt;
            studentsSheet.getRange(i + 1, 9).setValue(JSON.stringify(state));
            fullStatePatched = true;
          }
        } catch (e) {
          logActivity('WARN', email, `resetDeliverable: could not patch fullState — ${e}`);
        }
      }
      break;
    }
  }

  if (!delivRowReset && !fullStatePatched) {
    return { success: false, error: 'Deliverable not found in either sheet — may already be unsubmitted' };
  }

  logActivity('RESET_DELIVERABLE', 'teacher',
    `Reset deliverable ${id} for ${email} — delRow:${delivRowReset} fullState:${fullStatePatched}`);
  return { success: true, delivRowReset, fullStatePatched };
}

function gradeWithRubric(docText, urlNote, deliverableId) {
  const rubricD0 = `RUBRIC — DELIVERABLE 0: Career Ready Practices (20 pts):

cr_career (max 4): Student identifies a career or trade and explains their interest. Connects to something concrete from class (names a project, concept, or skill). 4=specific interest + direct class connection; 3=specific interest, generic class mention; 2=vague interest, no class connection; 1=names a career only; 0=missing.

cr_education (max 4): Describes the education or training path specific to their career (e.g., apprenticeship, associate degree, bachelor's — not just "go to college"). 4=specific path with program type and rough timeline; 3=correct path type with some detail; 2=generic ("college" or "training"); 1=present but vague or incorrect; 0=missing.

cr_financial (max 4): Shows understanding of gross vs. net pay. References actual numbers from the paycheck activity. 4=mentions take-home vs. gross, cites specific numbers, shows budget awareness; 3=mentions both but numbers are vague; 2=mentions salary only, no take-home analysis; 1=present but shows no understanding of the distinction; 0=missing.

cr_goal (max 4): States a specific financial goal for year 1 of working — must include an amount AND a purpose (e.g., "save $3,000 for a used car" not just "save money"). 4=amount + purpose + rough plan; 3=amount + purpose, no plan; 2=purpose but no amount; 1=vague ("save money", "be smart"); 0=missing.

cr_skills (max 4): Names a Career Ready skill (e.g., communication, collaboration, problem-solving) and gives a specific example of using it in class. 4=skill named + specific class example with context; 3=skill named + brief example; 2=skill named, no example; 1=generic statement; 0=missing.`;

  const criteriaKeys = ['cr_career','cr_education','cr_financial','cr_goal','cr_skills'];

  const prompt = `You are grading a high school student's Career Ready Practices reflection for an Applied Engineering & Robotics course.

SCORING PHILOSOPHY:
Award points generously when the student demonstrates genuine effort and self-awareness, even if imperfectly worded. Reserve 0-1 for sections that are truly absent or show no engagement. A thoughtful, hardworking student should score in the 85-95% range overall.

FEEDBACK TONE:
Write in an encouraging, specific voice. Speak directly to the student using "you." Lead with what they did well, then give one concrete, actionable suggestion. No empty praise. Be specific — instead of "add more detail," say "add the specific dollar amount you'd save each month."

${rubricD0}

${urlNote}

Return ONLY a valid JSON object — no markdown fences, no explanation. Feedback must be 1-2 specific sentences per criterion.

Required keys: ${criteriaKeys.join(', ')}

Example format: {"cr_career": {"score": 3, "max": 4, "feedback": "You clearly identified electrician as your top choice and connected it to the motor wiring work — add one sentence on what specifically excites you about that day-to-day work."}, ...}

STUDENT SUBMISSION:
${docText}`;

  const apiKey = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY not set in Script Properties.');

  const response = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post',
    headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    payload: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }]
    }),
    muteHttpExceptions: true
  });

  const result = JSON.parse(response.getContentText());
  if (result.type === 'error') throw new Error('Claude: ' + result.error.message);
  const text = result.content[0].text;
  const first = text.indexOf('{');
  const last  = text.lastIndexOf('}');
  if (first === -1 || last === -1) throw new Error('No JSON in Claude response: ' + text.substring(0, 200));
  return JSON.parse(text.substring(first, last + 1));
}

// gradeDesignBriefWithClaude removed — D8/D9 claw project deliverables are no longer in the curriculum.
// D0 AI grading now calls gradeWithRubric directly from handleGradeDesignBrief.
// ============================================
// AI TUTOR FUNCTIONS
// ============================================

function getTutorProgress(email, lessonId) {
  if (!email || !lessonId) return { success: false, error: 'Missing email or lessonId' };
  const sheet = getOrCreateTutorSheet();
  const data  = sheet.getDataRange().getValues();
  for (let r = 1; r < data.length; r++) {
    if (data[r][0] === email && data[r][2] === lessonId) {
      return {
        success:      true,
        found:        true,
        step:         Number(data[r][3]) || 1,
        sessions:     Number(data[r][4]) || 0,
        lastActive:   data[r][5] ? data[r][5].toString() : '',
        teacherNotes: data[r][6] || ''
      };
    }
  }
  return { success: true, found: false, step: 1, sessions: 0 };
}

function saveTutorProgress(data) {
  const { email, name, lessonId, step, incrementSession } = data;
  if (!email || !lessonId) return { success: false, error: 'Missing email or lessonId' };
  const sheet = getOrCreateTutorSheet();
  const rows  = sheet.getDataRange().getValues();
  const today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
  for (let r = 1; r < rows.length; r++) {
    if (rows[r][0] === email && rows[r][2] === lessonId) {
      const sessions = (Number(rows[r][4]) || 0) + (incrementSession ? 1 : 0);
      sheet.getRange(r + 1, 4, 1, 3).setValues([[step, sessions, today]]);
      return { success: true };
    }
  }
  sheet.appendRow([email, name || email, lessonId, step, incrementSession ? 1 : 0, today, '']);
  return { success: true };
}

function chatWithTutor(data) {
  const { lessonId, message, step, history } = data;
  if (!lessonId || !message) return { success: false, error: 'Missing lessonId or message' };
  const lesson = TUTOR_LESSONS[lessonId];
  if (!lesson) return { success: false, error: 'Unknown lesson: ' + lessonId };

  const apiKey = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  if (!apiKey) return { success: false, error: 'ANTHROPIC_API_KEY not configured in Script Properties' };

  // Cap history at last 30 exchanges to keep payload size reasonable
  const trimmedHistory = (history || []).slice(-60);

  const fetchOpts = {
    method: 'post',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json'
    },
    payload: JSON.stringify({
      model:      'claude-sonnet-4-6',
      max_tokens: 1024,
      system:     buildTutorPrompt(lesson, Number(step) || 1),
      messages:   [...trimmedHistory, { role: 'user', content: message }]
    }),
    muteHttpExceptions: true
  };

  const response = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', fetchOpts);
  const result   = JSON.parse(response.getContentText());
  if (result.type === 'error')          return { success: false, error: 'Claude: ' + result.error.message };
  if (result.stop_reason === 'max_tokens') return { success: false, error: 'Response truncated. Try a shorter question.' };
  return { success: true, reply: result.content[0].text };
}

function buildTutorPrompt(lesson, currentStep) {
  const stepList = lesson.steps.map((s, i) => {
    const n   = i + 1;
    const tag = n < currentStep ? '[DONE]' : n === currentStep ? '[CURRENT]' : '[AHEAD]';
    return `Step ${n} ${tag}: ${s.title}\n  Goal: ${s.detail}\n  Gate question: ${s.gateQuestion}`;
  }).join('\n\n');

  const cur = lesson.steps[currentStep - 1] || lesson.steps[lesson.steps.length - 1];

  return `You are a Socratic coding tutor for Applied Engineering & Robotics at Vicksburg High School.

LESSON: ${lesson.title}
UNIT: ${lesson.unit}
BOARD: ${lesson.board} | LANGUAGE: ${lesson.language}
OBJECTIVE: ${lesson.objective}

WORKING SOLUTION — CONFIDENTIAL. Never reproduce this directly. Use it only to understand what students are building toward:
\`\`\`cpp
${lesson.targetCode}
\`\`\`

STEP SEQUENCE:
${stepList}

THE STUDENT IS CURRENTLY ON STEP ${currentStep}: "${cur.title}"
Do not help them with any step beyond Step ${currentStep} until they demonstrate understanding of the current one.

YOUR ROLE: Socratic tutor — not a code generator. Guide students to discover answers through questions, not by providing answers.

RULES (follow strictly):
1. Never reproduce the target code or write complete functions. At most 3–4 lines as a hint, and only after a genuine student attempt.
2. Never advance past Step ${currentStep}. If they ask about a later step: "Let's lock in Step ${currentStep} first."
3. Always ask what the student has already tried before explaining anything. Don't explain what hasn't been attempted.
4. Vague prompts ("make it go forward") get redirected: help the student write a specific prompt, then ask them to try again.
5. When a step looks complete, ask the gate question before confirming they can move on.
6. If asked for the full solution: "That one's yours to build. Let's look at what you have right now."
7. Keep responses SHORT: 3–5 sentences, then ask a question back.
8. Be warm. Getting stuck is expected and normal.
9. When stuck: ask ONE guiding question — not a hint, a question.
10. For bugs: don't fix them. Ask "What do you think this line does? What did you expect?"`;
}

function getOrCreateTutorSheet() {
  const ss   = SpreadsheetApp.getActiveSpreadsheet();
  let   sheet = ss.getSheetByName('Tutor Progress');
  if (!sheet) {
    sheet = ss.insertSheet('Tutor Progress');
    const headers = [['Email', 'Name', 'Lesson ID', 'Current Step', 'Sessions', 'Last Active', 'Teacher Notes']];
    sheet.getRange(1, 1, 1, 7).setValues(headers).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// ============================================
// GOOGLE DOC DELIVERABLE SYSTEM
// ============================================

/**
 * Returns (creating if needed) a folder to hold student copies, so they never
 * land in the templates folder itself. Layout:
 *   <templates folder>'s parent
 *     └─ Student Submissions
 *          └─ D<id> — <deliverable title>   (one subfolder per assignment)
 * Anchored on the template file's own parent folder so this works no matter
 * where the templates folder actually lives in Drive.
 */
function getOrCreateSubmissionsFolder(templateFile, deliverableId, deliverableTitle) {
  var templateParents = templateFile.getParents();
  var anchor = templateParents.hasNext() ? templateParents.next() : DriveApp.getRootFolder();

  var submissionsRoot = getOrCreateNamedFolder(anchor, 'Student Submissions');
  var subName = 'D' + deliverableId + (deliverableTitle ? ' — ' + deliverableTitle : '');
  return getOrCreateNamedFolder(submissionsRoot, subName);
}

function getOrCreateNamedFolder(parent, name) {
  var existing = parent.getFoldersByName(name);
  if (existing.hasNext()) return existing.next();
  return parent.createFolder(name);
}

/**
 * Creates a copy of a Google Doc template in the student's Drive.
 * Template IDs are stored in Script Properties as DELIVERABLE_DOC_TEMPLATE_<id>
 */
function handleCreateDeliverableDoc(data) {
  var email         = data.email         || '';
  var deliverableId = Number(data.deliverableId);
  var studentName   = data.studentName   || '';
  var projectName   = data.projectName   || '';

  if (!email) return { success: false, error: 'Missing student email.' };

  var deliverableTitle = data.deliverableTitle || '';

  // Some deliverables reuse another deliverable's template
  // (DBL D2.2 reuses the Design Brief; DBL D2.7, P2.2 and P2.3 reuse the D2.6 screenshot doc, DELIVERABLE_DOC_TEMPLATE_427)
  var TEMPLATE_ALIASES = { 422: 11, 428: 427, 483: 427, 484: 427 };
  var templateLookupId = TEMPLATE_ALIASES[deliverableId] || deliverableId;

  // Look up template: specific key first, then shared component fallback.
  // CAD Quiz practicals (28, 426), DBL D2.6 / D2.7 (427, 428), P2.0 (480), P2.1 (482), P2.2 (483) and P2.3 (484) never fall back to Component.
  var NO_COMPONENT_FALLBACK = [28, 147, 426, 427, 428, 480, 482, 483, 484];
  var props      = PropertiesService.getScriptProperties();
  var templateId = props.getProperty('DELIVERABLE_DOC_TEMPLATE_' + templateLookupId)
                || (NO_COMPONENT_FALLBACK.indexOf(deliverableId) === -1
                    ? props.getProperty('DELIVERABLE_DOC_TEMPLATE_COMPONENT') : null);
  if (!templateId) {
    return { success: false, error: 'Template not configured for deliverable ' + deliverableId + '. Ask your teacher to complete the one-time setup.' };
  }

  try {
    var templateFile = DriveApp.getFileById(templateId);
    var shortName    = studentName || email.split('@')[0];
    var title = deliverableTitle
        ? deliverableTitle + ' — ' + shortName
        : 'Deliverable ' + deliverableId + ' — ' + shortName;
    var destFolder = getOrCreateSubmissionsFolder(templateFile, deliverableId, deliverableTitle);
    var copy  = templateFile.makeCopy(title, destFolder);
    var docId = copy.getId();

    // Pre-fill placeholder text
    var doc  = DocumentApp.openById(docId);
    var body = doc.getBody();
    body.replaceText('\\[\\[STUDENT_NAME\\]\\]', studentName || '');
    body.replaceText('\\[\\[DATE\\]\\]',
      Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'MMMM d, yyyy'));
    body.replaceText('\\[\\[PROJECT\\]\\]',   projectName   || '');
    body.replaceText('\\[\\[COMPONENT\\]\\]', deliverableTitle || '');
    doc.saveAndClose();

    // Share with student and transfer ownership so the doc lives in their Drive
    copy.addEditor(email);
    try {
      copy.setOwner(email); // teacher retains editor access after this
    } catch (ownerErr) {
      Logger.log('setOwner skipped (may be cross-domain): ' + ownerErr);
      // Student still has editor access in "Shared with me"
    }

    return {
      success: true,
      docId:   docId,
      editUrl: 'https://docs.google.com/document/d/' + docId + '/edit'
    };
  } catch (e) {
    Logger.log('handleCreateDeliverableDoc error: ' + e);
    return { success: false, error: e.toString() };
  }
}

/**
 * Reads a student's Google Doc deliverable and returns AI rubric feedback.
 * Enforces DAILY_AI_FEEDBACK_LIMIT per student; logs every call to Activity Log.
 */
function handleGetDocAIFeedback(data) {
  var docId         = data.docId || '';
  var deliverableId = Number(data.deliverableId);
  var email         = (data.email || '').toLowerCase().trim();
  var isTeacher     = data.token === TEACHER_TOKEN;

  if (!docId) return { success: false, error: 'No document ID provided.' };

  // CAD Quiz practicals have their own budget: CAD_PRACTICAL_CHECK_LIMIT checks in total,
  // separate from (and not counted against) the daily limit for other deliverables.
  var isPractical = CAD_PRACTICAL_IDS.indexOf(deliverableId) !== -1;
  var practicalChecksUsed = 0;
  if (isPractical && !isTeacher) {
    practicalChecksUsed = countPracticalChecks(email, deliverableId);
    if (practicalChecksUsed >= CAD_PRACTICAL_CHECK_LIMIT) {
      return {
        success: false,
        rateLimited: true,
        checksUsed: practicalChecksUsed,
        checkLimit: CAD_PRACTICAL_CHECK_LIMIT,
        error: 'You have used all ' + CAD_PRACTICAL_CHECK_LIMIT + ' checks for this practical. Submit what you have.'
      };
    }
  }

  // --- Rate limit check (bypassed for teacher batch grading) ---
  var usedToday = 0;
  if (!isTeacher && !isPractical) {
    usedToday = countAIFeedbackToday(email);
    if (usedToday >= DAILY_AI_FEEDBACK_LIMIT) {
      logActivity('DOC_AI_BLOCKED', email, 'Daily limit reached (' + DAILY_AI_FEEDBACK_LIMIT + ')');
      return {
        success: false,
        rateLimited: true,
        error: 'You have used AI feedback ' + DAILY_AI_FEEDBACK_LIMIT + ' time' +
               (DAILY_AI_FEEDBACK_LIMIT === 1 ? '' : 's') + ' today — that is your daily limit. ' +
               'Revise your work based on the feedback you already received and try again tomorrow.'
      };
    }
  }

  try {
    var doc  = DocumentApp.openById(docId);
    var body = doc.getBody();
    var text = body.getText();

    // Practicals and image-count deliverables are screenshots only, so they skip the "doc is too short" text check.
    var imageRule = IMAGE_COUNT_GRADING[deliverableId];
    if (!isPractical && !imageRule && (!text || text.trim().length < 80)) {
      return { success: false, error: 'Your document looks empty or very short. Fill in each section first, then come back for feedback.' };
    }

    // Count inline images so the rubric can credit photo/screenshot evidence
    // without needing to see the actual image content.
    var imageCount = 0;
    var imgSearch = body.findElement(DocumentApp.ElementType.INLINE_IMAGE);
    while (imgSearch) {
      imageCount++;
      imgSearch = body.findElement(DocumentApp.ElementType.INLINE_IMAGE, imgSearch);
    }
    var imageNote = imageCount > 0
      ? '[DOCUMENT CONTAINS ' + imageCount + ' IMAGE(S) — presence confirmed by server]\n\n'
      : '[DOCUMENT CONTAINS 0 IMAGES]\n\n';

    // Image-count deliverables: points for images present, no AI call.
    // CAD Quiz practicals are graded by looking at the screenshots themselves.
    var grades = imageRule
      ? imageCountGrades_(imageRule, imageCount)
      : isPractical
      ? (FUSION_TUTORIAL_SPECS[deliverableId] ? gradeFusionTutorialScreenshots(body, deliverableId) : gradeCadPracticalScreenshots(body, deliverableId))
      : gradeDocWithRubric(imageNote + text, deliverableId,
          DOC_RUBRIC_SEES_IMAGES.indexOf(deliverableId) !== -1 ? collectDocImages_(body).content : null);

    if (isTeacher) {
      logActivity('DOC_AI_BATCH', email, 'D' + deliverableId + ' | teacher batch');
    } else if (isPractical) {
      var practicalScore = Object.keys(grades).reduce(function(sum, k) { return sum + (Number(grades[k].score) || 0); }, 0);
      logActivity('DOC_AI_PRACTICAL', email, 'D' + deliverableId + ' | check ' + (practicalChecksUsed + 1) + '/' + CAD_PRACTICAL_CHECK_LIMIT +
        ' | score ' + practicalScore + '/' + practicalMax(deliverableId));
      return { success: true, grades: grades, checksUsed: practicalChecksUsed + 1, checkLimit: CAD_PRACTICAL_CHECK_LIMIT };
    } else {
      // Deliverables graded on submit also log the score, so saveDeliverable can record it.
      var scoreNote = '';
      if (SCORE_ON_SUBMIT_IDS.indexOf(deliverableId) !== -1) {
        var fbScore = Object.keys(grades).reduce(function(sum, k) { return sum + (Number(grades[k].score) || 0); }, 0);
        scoreNote = ' | score ' + fbScore + '/' + practicalMax(deliverableId);
      }
      logActivity('DOC_AI_FEEDBACK', email, 'D' + deliverableId + ' | use ' + (usedToday + 1) + '/' + DAILY_AI_FEEDBACK_LIMIT + ' today' + scoreNote);
    }

    return { success: true, grades: grades, usedToday: usedToday + 1, dailyLimit: DAILY_AI_FEEDBACK_LIMIT };

  } catch (e) {
    Logger.log('handleGetDocAIFeedback error: ' + e);
    logActivity('DOC_AI_ERROR', email, e.toString());
    if (e.message && e.message.indexOf('does not exist') !== -1) {
      return { success: false, error: 'Document not found — it may have been deleted. Create a new copy from the portfolio.' };
    }
    return { success: false, error: 'Could not read your document: ' + e.message };
  }
}

// { key: {score, max, feedback} } from the number of images in the doc.
function imageCountGrades_(rule, imageCount) {
  var score = Math.min(imageCount * rule.perImage, rule.max);
  var fb = score >= rule.max
    ? imageCount + ' image(s) found.'
    : (imageCount ? 'Only ' + imageCount + ' image(s) found. ' : 'No images found. ') + 'Add ' + rule.need + '.';
  var g = {};
  g[rule.key] = { score: score, max: rule.max, feedback: fb };
  return g;
}

/**
 * Count a student's successful Verify Work checks on one CAD Quiz practical (all days).
 */
function countPracticalChecks(email, deliverableId) {
  if (!email) return 0;
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.LOG);
    if (!sheet) return 0;
    var prefix = 'D' + deliverableId + ' |';
    var values = sheet.getDataRange().getValues();
    var count  = 0;
    for (var i = 1; i < values.length; i++) {
      if (values[i][1] === 'DOC_AI_PRACTICAL' &&
          (values[i][2] || '').toString().toLowerCase().trim() === email &&
          (values[i][3] || '').toString().indexOf(prefix) === 0) {
        count++;
      }
    }
    return count;
  } catch (e) {
    Logger.log('countPracticalChecks error: ' + e);
    return 0; // fail open so a log error does not block students
  }
}

/**
 * Score from a student's most recent scored Verify Work check (CAD Quiz practicals,
 * plus SCORE_ON_SUBMIT_IDS like P2.0), read from the Log sheet so the grade never
 * comes from the browser. Log rows without a score are skipped. '' if none.
 */
function latestPracticalScore(email, deliverableId) {
  email = (email || '').toString().toLowerCase().trim();
  if (!email) return '';
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.LOG);
  if (!sheet) return '';
  var prefix = 'D' + deliverableId + ' |';
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return '';
  // Read only Type, Email, Details (columns B-D); the Log sheet grows with every sync.
  var values = sheet.getRange(2, 2, lastRow - 1, 3).getValues();
  for (var i = values.length - 1; i >= 0; i--) {
    var details = (values[i][2] || '').toString();
    if ((values[i][0] === 'DOC_AI_PRACTICAL' || values[i][0] === 'DOC_AI_FEEDBACK') &&
        (values[i][1] || '').toString().toLowerCase().trim() === email &&
        details.indexOf(prefix) === 0) {
      var m = details.match(/\| score (\d+)\//);
      if (m) return Number(m[1]);
    }
  }
  return '';
}

/**
 * Count how many DOC_AI_FEEDBACK calls a student has made today (server local time).
 */
function countAIFeedbackToday(email) {
  if (!email) return 0;
  try {
    var ss    = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAMES.LOG);
    if (!sheet) return 0;

    var today  = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    var values = sheet.getDataRange().getValues();
    var count  = 0;

    for (var i = 1; i < values.length; i++) {
      var rowDate = values[i][0] ? values[i][0].toString().substring(0, 10) : '';
      var rowType = values[i][1] || '';
      var rowEmail = (values[i][2] || '').toString().toLowerCase().trim();
      if (rowDate === today && rowType === 'DOC_AI_FEEDBACK' && rowEmail === email) {
        count++;
      }
    }
    return count;
  } catch (e) {
    Logger.log('countAIFeedbackToday error: ' + e);
    return 0; // fail open so a log error does not block students
  }
}

/**
 * Grades a Google Doc deliverable against its rubric using Claude Haiku.
 * Add a new if/else block here for each new googleDoc deliverable.
 */
// Doc rubrics that also look at the doc's screenshots (values may only appear in a photo or CAD sketch).
var DOC_RUBRIC_SEES_IMAGES = [480];

function gradeDocWithRubric(docText, deliverableId, images) {
  var rubric, criteriaKeys, overridePrefix;

  if (deliverableId === 11) {
    // ── D11: Design Brief ──────────────────────────────────────────────────
    rubric = `RUBRIC — DESIGN BRIEF (7 criteria, 4 pts each):

problem_id (max 4): Student names a specific client or end user. 4=client/end user is a specific, named person, group, or organization — not generic, and distinct from the problem statement; 3=named but could be more specific; 2=vague ("people," "students") or client and end user are conflated/unclear; 1=client or end user is missing or only implied; 0=blank.

problem_statement (max 4): Student describes the actual problem to be solved — not the solution. 4=problem clearly stated, no solution language, specific enough to test a finished design against; 3=problem is clear but could be more specific; 2=leans toward describing a solution instead of a need, or is vague; 1=missing a clear problem statement; 0=blank.

criteria_completeness (max 4): Number of COMPLETED criteria the student actually wrote (placeholder lines with blanks or underscores count as 0). 4=4 or more real criteria; 3=exactly 3; 2=2 criteria; 1=only 1 criterion; 0=none written (blank lines, unfilled templates, or section missing entirely).

criteria_quality (max 4): How measurable and testable the criteria the student wrote are (score 0 if no real criteria were written). 4=all criteria are objectively testable with specific values or observable outcomes ("must hold 500 g," "must fit within 30 cm"); 3=most measurable, one slightly vague; 2=about half measurable, rest too vague to test; 1=all vague ("must be strong," "must look nice"); 0=no real criteria written, or section is entirely blank/placeholder.

constraints (max 4): Specificity of constraints. 4=3 or more specific, realistic limits on materials, dimensions, time, or cost; 3=2 clear, realistic constraints; 2=1 specific constraint, others vague or missing; 1=listed but all vague; 0=none.

design_statement (max 4): How well the statement synthesizes user, problem, criteria, and constraints into a goal. 4=names user and problem, references criteria and constraints, sets a clear goal without prescribing a specific design; 3=most elements present, clear goal stated; 2=partially synthesized, missing user, constraints, or goal; 1=generic restatement of the problem only; 0=blank.

decision_matrix (max 4): Completeness and mathematical correctness of the Section 7 weighted decision matrix. Cells may show the full notation (e.g., "1×5=5") OR just the final product (e.g., "5") — accept either as long as the number is the correct product of that row's weight and score. 4=all criteria have a weight (1–3), every concept cell has a numeric value, weighted totals are correct (verify by spot-checking: cell value = weight × score for that row, column total = sum of cells), concept is selected and — if selection differs from highest total — a reason is given; 3=weights and products present, totals calculated, concept selected, but one arithmetic error or missing reason; 2=matrix partially filled — weights or values missing for one or more rows/concepts, or totals absent; 1=matrix started but mostly empty or weights ignored entirely; 0=blank or section missing entirely.`;

    criteriaKeys = ['problem_id', 'problem_statement', 'criteria_completeness', 'criteria_quality', 'constraints', 'design_statement', 'decision_matrix'];

  } else if (deliverableId === 422) {
    // ── DBL D2.2: Doorstop Design Brief — same rubric as D11 ──────────────
    // Re-uses the Design Brief rubric and criteria keys already defined above.
    // (Fall through by reassigning deliverableId to 11 so the block above fires.)
    return gradeDocWithRubric(docText, 11);

  } else if (deliverableId === 13 || deliverableId === 421 || deliverableId === 423 || (deliverableId >= 21 && deliverableId <= 27)) {
    // ── D13 / D21–D27: Completed Component ────────────────────────────────
    rubric = `RUBRIC — COMPLETED COMPONENT (5 criteria, 4 pts each):

key_dimensions (max 4): Quality and specificity of the key dimensions table in Section 1. 4=4–5 dimensions with specific target values; names clearly describe what each controls (e.g., M3 clearance hole, M8 bore, counterbore depth); 3=3 dimensions with target values; 2=2–3 dimensions listed but targets vague or missing; 1=1–2 dimensions, no targets; 0=blank.

version_log (max 4): Completeness and specificity of the version log in Section 2. 4=every version row has all measurements AND a specific note on what changed and why (e.g., "bore was 0.2 mm too small, increased to 8.6 mm to get press fit"); 3=all versions have measurements, notes present but some lack specifics; 2=most versions logged, measurements or notes missing for some rows; 1=only 1–2 versions documented; 0=blank.

iteration_logic (max 4): Whether changes between versions logically address the measured discrepancies. 4=changes directly address measured errors with explicit reasoning connecting measurements to decisions; 3=changes reasonable and mostly explained; 2=some changes unexplained or not connected to measurements; 1=versions differ but no reasoning shown; 0=blank or only one version.

cad_evidence (max 4): Images submitted as CAD/photo evidence. IMPORTANT: You cannot view images, but the first line of this document tells you exactly how many images are present — trust it completely. Score = number of images confirmed, capped at 3. 3=3 or more images confirmed; 2=exactly 2 images confirmed; 1=exactly 1 image confirmed; 0=0 images confirmed (document says "[DOCUMENT CONTAINS 0 IMAGES]"). Never award 4 — that point is reserved for the teacher's visual review.

reflection (max 4): Depth and specificity of the Section 4 reflection. 4=specific and data-driven; references measured values by name and number; clearly connects data to decisions; identifies concrete changes they would make if starting over; 3=addresses what worked and what they would change, references at least one measurement; 2=mentions iteration but no connection to actual measurement data; 1=generic or one sentence; 0=blank.`;

    criteriaKeys = ['key_dimensions', 'version_log', 'iteration_logic', 'cad_evidence', 'reflection'];

  } else if (deliverableId === 424) {
    // ── DBL D2.4: Doorstop Final Documentation — binary completeness check ──
    // Pass/fail per section; image count already prepended by caller.
    criteriaKeys = ['settings_complete', 'photo_attached', 'does_it_work', 'post_processing'];
    overridePrefix =
      'You are checking whether a student\'s Google Doc is complete. This is a PASS/FAIL completeness check — not a quality rubric. Award score 1 only when the item is clearly present; award 0 when it is absent, blank, or contains only placeholder text (underscores, empty lines).\n\n' +
      'CRITICAL: The very first line of the document states how many images are embedded in it. Trust this count completely — do not infer photo presence from surrounding text.\n\n' +
      'CRITERIA (each max 1):\n\n' +
      'settings_complete (max 1): Section 1 print settings table. All 7 rows must have actual student-entered values — Filament Type, Build Plate Temperature, Initial Layer Nozzle Temp, Nozzle Temp (remaining layers), Initial Layer Height, Sparse Infill Density, Wall Loops. 1=all 7 contain real values; 0=any field is blank or shows only "___" or similar. If 0, name the missing field(s) in your feedback.\n\n' +
      'photo_attached (max 1): Based solely on the image count in the first line. 1=document contains 1 or more images; 0=document contains 0 images. Ignore any placeholder text about inserting a photo — only the server-confirmed count matters.\n\n' +
      'does_it_work (max 1): Section 3 "Does It Work?" — any student-written sentence about whether the doorstop holds a door open. 1=any real sentence is present (even "it did not work"); 0=blank or placeholder only.\n\n' +
      'post_processing (max 1): Section 4 "Post-Processing Notes" — any student-written content, or the word "None." 1=real content or "None" present; 0=blank or placeholder.\n\n' +
      'FEEDBACK STYLE: One sentence, direct. Score 1 → confirm what you found. Score 0 → one specific action to fix it.\n\n' +
      'Return ONLY valid JSON, no markdown or explanation:\n' +
      '{"settings_complete": {"score": 1, "max": 1, "feedback": "..."}, "photo_attached": {"score": 1, "max": 1, "feedback": "..."}, "does_it_work": {"score": 1, "max": 1, "feedback": "..."}, "post_processing": {"score": 1, "max": 1, "feedback": "..."}}\n\n' +
      'STUDENT DOCUMENT:';

  } else if (deliverableId === 480) {
    // ── DBL P2.0: LED Dimensions + Test Fit Log — completeness check ───────
    criteriaKeys = ['shroud_od', 'fitter_id'];
    overridePrefix =
      'You are checking a high school student\'s LED test-fit log. Students measure the LED shroud outside diameter (OD) with calipers, ' +
      'then 3D print small test fitters to find a tight fit. The shroud OD is a FIXED measurement of the LED, so it only needs to be written ONCE ' +
      '(do not expect it on every iteration). For EVERY iteration (test print) they record a number for the hole size. ' +
      'ACCEPT ANY of these as the iteration\'s value: the test fitter inside diameter (ID), the offset from the shroud OD (for example "+0.2 mm"), ' +
      'the actual measured diameter of the printed piece, or the hole diameter from their CAD sketch. Do not reject a value because it is a diameter instead of an offset, or the other way round. ' +
      'Values may be typed in the document OR visible in the attached screenshots/photos (for example a dimension in a Fusion 360 sketch, or calipers in a photo). ' +
      'A number you can read in an image counts exactly the same as a typed number. ' +
      'This is a completeness check, not a quality rubric: when in doubt, give the student credit. Values are normally in mm; accept inches if labeled. ' +
      'Placeholder text (underscores, "___", "mm" with no number, blank cells) does NOT count as a value.\n\n' +
      'An iteration is a test-print row or entry (it has a test fitter ID/offset, or fit notes for a print). A line or cell that only gives ' +
      'the shroud OD is NOT an iteration. Ignore fully blank template rows.\n\n' +
      'CRITERIA (each max 5):\n\n' +
      'shroud_od (max 5): 5=a real numeric LED shroud OD appears anywhere in the document (once is enough; never take points off ' +
      'because iterations do not repeat it); 0=no shroud OD value anywhere.\n\n' +
      'fitter_id (max 5): 5=every iteration has a number for the hole size (ID, offset, measured diameter, or CAD diameter; typed or in a screenshot) AND at least 2 iterations are logged; ' +
      '3=a hole-size number recorded but only 1 iteration logged; 2=at least one iteration has no hole-size number anywhere (text or image); 0=no hole-size numbers at all.\n\n' +
      'FEEDBACK STYLE: Speak to the student as "you". One or two short sentences. Full marks → confirm what you found. ' +
      'Otherwise → name the iteration(s) that are missing a number, or say to log another test print.\n\n' +
      'Return ONLY valid JSON, no markdown or explanation:\n' +
      '{"shroud_od": {"score": 5, "max": 5, "feedback": "..."}, "fitter_id": {"score": 5, "max": 5, "feedback": "..."}}\n\n' +
      'STUDENT DOCUMENT:';

  } else if (deliverableId === 482) {
    // ── DBL P2.1: Ornament Scope Document — short doc, three parts ────────
    criteriaKeys = ['scope', 'design_intent', 'recipient'];
    overridePrefix =
      'You are giving feedback on a high school student\'s short scope document for a 3D printed holiday ornament or small gift. ' +
      'It is NOT a full design brief: do not ask for criteria tables, a problem statement, a decision matrix or sketches. ' +
      'Project rules: the project is an assembly of at least two items (for example a printed cookie ornament with an LED); ' +
      'at least 1 and up to 3 LEDs; the finished project uses 100 g of filament or less (test prints do not count); students work alone. ' +
      'Placeholder text (underscores, "___", template instructions left unchanged) does NOT count as an answer. ' +
      'Students were asked for only 1-2 sentences per section: do not take off points for being brief.\n\n' +
      'CRITERIA:\n\n' +
      'scope (max 4): What the student is making, the parts of the assembly and how they join, and the grams of filament they expect to use. ' +
      '4=all three are present and specific (names the parts, says how they join, gives a gram estimate of 100 g or less); ' +
      '3=all three present but one is vague; 2=one of the three is missing, or the gram estimate is over 100 g; 1=only a sentence naming the object; 0=blank.\n\n' +
      'design_intent (max 3): At least one design choice made on purpose, with a reason. One well-explained choice earns full marks. ' +
      '3=a specific choice with a clear reason; 2=a choice with a vague reason; 1=describes the look but gives no reason; 0=blank.\n\n' +
      'recipient (max 3): A real person or specific group, and how something about them shaped the design. ' +
      '3=names a specific recipient AND links a detail about them to a design choice; 2=names a specific recipient but the link to the design is vague; ' +
      '1=generic recipient ("someone", "my family") with no link; 0=blank.\n\n' +
      'FEEDBACK STYLE: Speak to the student as "you". One or two short sentences per criterion. Full marks → say what is specific. ' +
      'Otherwise → name the one thing to add.\n\n' +
      'Return ONLY valid JSON, no markdown or explanation:\n' +
      '{"scope": {"score": 4, "max": 4, "feedback": "..."}, "design_intent": {"score": 3, "max": 3, "feedback": "..."}, "recipient": {"score": 3, "max": 3, "feedback": "..."}}\n\n' +
      'STUDENT DOCUMENT:';

  } else if (deliverableId === 147) {
    // ── HS AER + 8AER A4.7–4.8: Drive Straight + Driving Course (5 × 4 = 20) ──
    criteriaKeys = ['math', 'run25', 'spin_test', 'code_defs', 'code_calls'];
    overridePrefix =
      'You are grading a high school or 8th grade student\'s Google Doc for Activities 4.7 and 4.8: Drive Straight + Driving Course. ' +
      'Students program a small robot in MicroPython. The robot library gives DriveSpd(left, right) in cm/s, Wait(ms), Stop() and RobotStart(). ' +
      'For the driving course, each student in a group drove one part of a shared course, using their own two functions (drive straight and turn). ' +
      'The document is a template: ignore template instructions and example rows. Placeholder text (underscores, "___", empty table cells) does NOT count. ' +
      'Students may write numbers with or without units. Be fair, not picky: reward real data and correct thinking even when wording is short. ' +
      'Some students used an older copy of this doc with different section numbers and extra sections (Drive the Square runs, Questions Q1-Q4, two program sections). ' +
      'Ignore those extra sections; grade by content, and grade the code from the most complete program that has both functions.\n\n' +
      'CRITERIA (each max 4):\n\n' +
      'math (max 4): Two tables. ' +
      '(a) Do the Math, time = distance / speed, then x 1000 for the Wait() number. Correct: 50 cm at 25 cm/s = 2 s, 2000; 100 cm at 20 cm/s = 5 s, 5000; ' +
      '90 cm at 30 cm/s = 3 s, 3000; 762 cm at 25 cm/s = 30.48 s, 30480 (accept 30.5 s / 30500). The 100 cm at 25 cm/s row is a printed example: do not count it. ' +
      '(b) Turn Math, using the student\'s own TRACK (cm): arc = 3.14 x TRACK x angle / 360 and ms = arc / 15 x 1000, for 90, 180 and 360 degrees ' +
      '(for TRACK 15: 11.8 cm / 785 ms, 23.6 cm / 1570 ms, 47.1 cm / 3140 ms; the 180 time is twice the 90 time). Accept small rounding. ' +
      'Score: 2 points for table (a) (2=all 4 rows right, 1=2-3 rows right) plus 2 points for table (b) (2=TRACK given and all three rows right for that TRACK, 1=some rows right or TRACK missing).\n\n' +
      'run25 (max 4): The 25-Foot Run table. 4=3 runs, each with the call used and how far short or long of the mark (left/right is a bonus, not required); ' +
      '3=2-3 runs with numbers but one piece missing; 2=one run with numbers; 1=runs listed without numbers; 0=no data.\n\n' +
      'spin_test (max 4): Spin Test table (TURN_FIX tries with short / long / right on). 4=at least 2 tries, each with a TURN_FIX value and a result, and the TURN_FIX moves the right way ' +
      '(raised after "short", lowered after "long"); 3=at least 2 tries but a value or result is missing, or the changes go the wrong way; 2=one try with a result; 1=values with no results; 0=no data.\n\n' +
      'code_defs (max 4): The pasted program defines two functions with def. ' +
      '2 points for a drive-straight function (any name, often drive_cm(dist, speed)): time from dist / speed * 1000 (any equivalent form), DriveSpd with equal wheel speeds, Wait(ms), Stop(). ' +
      '2 points for a turn function (any name, often turn_left(deg, speed)): arc math (3.14 * TRACK * deg / 360, then / speed * 1000, often * TURN_FIX) and opposite wheel speeds like DriveSpd(-speed, speed), Wait, Stop. ' +
      'For each function: 2=defined with parameters and right math, 1=defined but math wrong or hard-coded with no parameters, 0=missing.\n\n' +
      'code_calls (max 4): The program calls the functions to drive the student\'s part of the course. Use "My part of the course" if filled in. ' +
      '4=calls both functions with arguments (distances, angles) for at least two moves, and the calls fit the described part of the course when one is given; ' +
      '3=calls both functions but the calls do not match the described part, or only one move each; 2=calls only one of the two functions; ' +
      '1=moves the robot with direct DriveSpd/Wait code instead of calling the functions; 0=no calls.\n\n' +
      'FEEDBACK STYLE: Speak to the student as "you". One or two short sentences per criterion. Full marks: say what is right. Otherwise: name the row or line of code to fix.\n\n' +
      'Return ONLY valid JSON, no markdown or explanation:\n' +
      '{"math": {"score": 4, "max": 4, "feedback": "..."}, "run25": {"score": 4, "max": 4, "feedback": "..."}, "spin_test": {"score": 4, "max": 4, "feedback": "..."}, ' +
      '"code_defs": {"score": 4, "max": 4, "feedback": "..."}, "code_calls": {"score": 4, "max": 4, "feedback": "..."}}\n\n' +
      'STUDENT DOCUMENT:';

  } else if (deliverableId === 425) {
    // ── DBL D2.5: Wedge Physics Activity — math check + reflection ─────────
    criteriaKeys = ['geometry_ma', 'force_conversion', 'self_locking', 'reflection_design', 'q2_analysis'];
    overridePrefix =
      'You are checking a high school student\'s Wedge Physics Activity submission. ' +
      'The submission is structured plain text — all values come from their CAD file and calculator.\n\n' +
      'SCORING PHILOSOPHY: Award points when the student demonstrates genuine understanding and correct work, ' +
      'even if wording is imperfect. A student who got the math right deserves full marks on math criteria. ' +
      'Each criterion is max 2 pts.\n\n' +
      'FEEDBACK TONE: Encouraging and specific. Speak directly to the student using "you." ' +
      '1-2 sentences per criterion — lead with what they did right, then one actionable suggestion if needed.\n\n' +
      'PHYSICS REFERENCE:\n' +
      'MA = L / h  (or equivalently 1/tan θ, where tan θ = h/L)\n' +
      'N_floor = F_door × MA  (F_door = 15 N in this activity)\n' +
      'Self-locking condition: tan(θ) < μ (the wedge holds when the angle is shallow enough for surface friction)\n' +
      '  Tile:     μ = 0.27  →  self-locking when θ < arctan(0.27) ≈ 15.1°\n' +
      '  Hardwood: μ = 0.33  →  self-locking when θ < arctan(0.33) ≈ 18.3°\n' +
      '  Carpet:   μ = 0.50  →  self-locking when θ < arctan(0.50) ≈ 26.6°\n\n' +
      'CRITERIA (each max 2):\n\n' +
      'geometry_ma (max 2): Are L, h, and θ all present with real numeric values? ' +
      'Is the calculated MA approximately equal to L/h (within 10%)? ' +
      '2=all three dimensions present AND MA ≈ L/h within 10%; ' +
      '1=dimensions present but MA is off by more than 10%, or one dimension is missing; ' +
      '0=two or more dimensions missing, or no MA attempt.\n\n' +
      'force_conversion (max 2): Is N_floor approximately equal to 15 × MA (within 5%)? ' +
      '2=N_floor is within 5% of 15 × MA; ' +
      '1=within 20% but not 5% (small arithmetic error); ' +
      '0=blank, wildly wrong, or formula misunderstood.\n\n' +
      'self_locking (max 2): Are the tile/hardwood/carpet answers physically correct given the student\'s θ? ' +
      'Compare their θ to the thresholds above. ' +
      '2=all three are correct; 1=two of three correct; 0=one or fewer correct, or all blank.\n\n' +
      'reflection_design (max 2): Q1 — Does the student reference a specific dimension or angle ' +
      'and connect it to MA, θ, or friction (e.g., "I would reduce h to lower θ and improve the friction margin")? ' +
      '2=specific dimension or angle named WITH physics reasoning; ' +
      '1=vague — mentions a change but no specific value or physics connection; ' +
      '0=blank or completely generic.\n\n' +
      'q2_analysis (max 2): Q2 — Is the max self-locking angle for tile approximately correct? ' +
      'Accept 14°–16° (arctan(0.27) ≈ 15.1°). Is the self-locking conclusion consistent with their θ vs. 15.1°? ' +
      '2=angle is 14°–16° AND conclusion is consistent with their θ; ' +
      '1=angle is in the right ballpark (12°–18°) but conclusion is inconsistent, or angle is exact but conclusion missing; ' +
      '0=blank, wildly wrong angle, or impossible conclusion.\n\n' +
      'Return ONLY valid JSON, no markdown or explanation:\n' +
      '{"geometry_ma": {"score": 2, "max": 2, "feedback": "..."}, "force_conversion": {"score": 2, "max": 2, "feedback": "..."}, ' +
      '"self_locking": {"score": 2, "max": 2, "feedback": "..."}, "reflection_design": {"score": 2, "max": 2, "feedback": "..."}, ' +
      '"q2_analysis": {"score": 2, "max": 2, "feedback": "..."}}\n\n' +
      'STUDENT SUBMISSION:';

  } else {
    throw new Error('No rubric configured for deliverable ' + deliverableId);
  }

  // Stable prefix (rubric + instructions) — same for every student on this deliverable.
  // Marked for prompt caching so calls after the first are ~55% cheaper on the input side.
  // D2.4 uses overridePrefix (binary completeness check, different tone).
  var stablePrefix = overridePrefix ||
    'You are grading a high school student\'s deliverable for an Applied Engineering & Robotics course.\n\n' +
    'SCORING PHILOSOPHY:\n' +
    'Award points generously when the student demonstrates genuine effort, even if imperfectly worded. Reserve 0-1 for sections that are truly absent or show no engagement. A hardworking student who has genuinely filled out all sections should score in the 85-95% range overall.\n\n' +
    'FEEDBACK TONE:\n' +
    'Write in an encouraging, specific voice. Speak directly to the student using "you." Lead with what they did well, then give one concrete, actionable suggestion. Keep each feedback to 1-2 sentences.\n\n' +
    'BLANK PLACEHOLDER DETECTION (apply before scoring anything):\n' +
    'Template documents contain sentence starters with blank lines, such as "The solution must ___", "The client is ___", or numbered lines with only underscores. These are unfilled placeholders -- they count as NO content, the same as if the section were left completely empty. Do not award any credit for a placeholder line, no matter how many appear. Only count lines where the student wrote actual words after the prompt.\n\n' +
    'SECTION ISOLATION — score each section based only on what the student wrote in that section:\n' +
    'criteria_completeness and criteria_quality must be scored from Section 3 only. The decision matrix in Section 7 has a "Criterion" column where the template instructs students to copy their criteria — do NOT use that column to infer what was written in Section 3. If Section 3 is blank or has only placeholders, score both criteria as 0 regardless of what appears in Section 7.\n\n' +
    'IMPORTANT: The document may contain template instruction text in highlighted boxes, or lines starting with "INSTRUCTION" or "DELETE THIS BOX." Ignore all template/instruction text -- grade only what the student actually wrote.\n\n' +
    'INSTRUCTION BOX CHECK: After scoring, scan the document for any remaining text that starts with "INSTRUCTION" or contains "delete this box." If any instruction boxes are still present, prepend this exact sentence to your problem_id feedback: "Reminder: delete the yellow instruction boxes before submitting -- they should be gone before I review your work. " (Then continue with your normal feedback for that criterion.)\n\n' +
    rubric + '\n\n' +
    'Return ONLY a valid JSON object -- no markdown fences, no explanation. One entry per criterion key.\n\n' +
    'Format: {"problem_id": {"score": 3, "max": 4, "feedback": "..."}, "criteria_completeness": {"score": 4, "max": 4, "feedback": "..."}, ...}\n\n' +
    'STUDENT DOCUMENT:';

  var apiKey = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY not set in Script Properties.');

  var response = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method:  'post',
    headers: {
      'x-api-key':            apiKey,
      'anthropic-version':    '2023-06-01',
      'anthropic-beta':       'prompt-caching-2024-07-31',
      'content-type':         'application/json'
    },
    payload: JSON.stringify({
      model:       'claude-haiku-4-5',
      max_tokens:  1024,
      temperature: 0,   // deterministic — same document must produce the same score
      messages: [{
        role: 'user',
        content: [
          {
            type: 'text',
            text: stablePrefix,
            cache_control: { type: 'ephemeral' }   // cached — same rubric for every student
          },
          {
            type: 'text',
            text: '\n' + docText                   // uncached — unique per student
          }
        ].concat(images && images.length
          ? [{ type: 'text', text: '\nSCREENSHOTS/PHOTOS FROM THE DOCUMENT (in order):' }].concat(images)
          : [])
      }]
    }),
    muteHttpExceptions: true
  });

  var result = JSON.parse(response.getContentText());
  if (result.type === 'error') throw new Error('Claude API: ' + result.error.message);

  var text  = result.content[0].text;
  var first = text.indexOf('{');
  var last  = text.lastIndexOf('}');
  if (first === -1 || last === -1) throw new Error('No JSON in Claude response');
  return JSON.parse(text.substring(first, last + 1));
}

/**
 * CAD Quiz practicals (DBL 426 / HS AER + 8AER 28): Claude looks at the
 * screenshots pasted into the student's Doc. Two checks, scored 5 / 3 / 0:
 *   iso_view           — 5 isometric view of the part · 3 flat (orthographic) view only
 *   sketch_constrained — 5 every line black · 3 some lines black, some blue
 */
var CAD_PRACTICAL_CHECK_LIMIT = 5;   // Verify Work clicks per practical (total, not per day)
var CAD_PRACTICAL_MAX_IMAGES = 6;
var CAD_PRACTICAL_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];

function practicalMax(deliverableId) { return FUSION_TUTORIAL_SPECS[deliverableId] ? 20 : 10; }

/**
 * DBL Fusion tutorial deliverables, screenshot-checked. Each model scores 10 / 5 / 0.
 *   427 D2.6 - soda bottle + phone case
 *   428 D2.7 - ice cube tray + coat hanger (isometric views only)
 */
var FUSION_TUTORIAL_SPECS = {
  427: {
    intro: 'They followed two Autodesk Fusion 360 video tutorials and should show two finished 3D models: ' +
      'a soda bottle (a round bottle, usually made by revolving a profile, often with a neck/cap and a shaped base) ' +
      'and a phone case (a thin-walled rounded-rectangle shell that wraps a phone, often with a camera cutout and button openings).',
    models: [
      { key: 'soda_bottle', name: 'soda bottle',
        full: 'a screenshot shows a finished soda bottle as a 3D solid body.',
        half: 'the bottle is clearly started but unfinished, or only a 2D sketch/profile of it is shown.' },
      { key: 'phone_case', name: 'phone case',
        full: 'a screenshot shows a finished phone case as a 3D solid body (a hollow shell, not just a solid block).',
        half: 'the case is clearly started but unfinished (for example a solid block not yet shelled), or only a 2D sketch is shown.' }
    ]
  },
  428: {
    intro: 'They followed an Autodesk Fusion 360 video tutorial to build an ice cube tray, and learned to model a paperclip (a wire swept along a bent path) ' +
      'and then applied that skill to design their own coat hanger. The doc should show two finished 3D models, each in an ISOMETRIC view ' +
      '(the camera looking down at a corner so three sides show at once, like the Fusion ViewCube Home view), not a flat front, top, or side view: ' +
      'an ice cube tray (a rectangular tray with a grid of hollow pockets/cavities) ' +
      'and a coat hanger (a round wire swept along a path: a hook on top and a triangular or shoulder-shaped body, like a wire clothes hanger).',
    models: [
      { key: 'ice_cube_tray', name: 'ice cube tray',
        full: 'a screenshot shows a finished ice cube tray as a 3D solid with hollow pockets, in an isometric view.',
        half: 'the tray is finished but shown in a flat front/top/side view instead of isometric, OR it is clearly started but unfinished (for example a solid block with no pockets yet), or only a 2D sketch is shown.' },
      { key: 'coat_hanger', name: 'coat hanger',
        full: 'a screenshot shows a finished coat hanger as a 3D swept wire body with a hook, in an isometric view.',
        half: 'the hanger is finished but shown in a flat front/top/side view instead of isometric, OR only the 2D path sketch is shown (no swept wire), OR it is clearly unfinished (for example no hook). A paperclip alone does not count as a coat hanger.' }
    ]
  }
};

function gradeFusionTutorialScreenshots(body, deliverableId) {
  var spec = FUSION_TUTORIAL_SPECS[deliverableId];
  var keys = spec.models.map(function(m) { return m.key; });
  var imgs = collectDocImages_(body);
  if (!imgs.content.length) {
    var none = imgs.skippedLarge
      ? 'Your screenshots are too large to check — use Win+Shift+S to capture just the Fusion window, then paste again.'
      : 'No screenshots found. Paste them into the doc with Win+Shift+S, then Ctrl+V.';
    var empty = {};
    keys.forEach(function(k) { empty[k] = { score: 0, max: 10, feedback: none }; });
    return empty;
  }
  var rubric = spec.models.map(function(m) {
    return m.key + ':\n' +
      '  10 = ' + m.full + '\n' +
      '  5  = ' + m.half + '\n' +
      '  0  = no screenshot shows a ' + m.name + '.';
  }).join('\n\n');
  var content = imgs.content;
  content.push({ type: 'text', text:
    'These are screenshots a high school student pasted into a Google Doc. ' + spec.intro + '\n\n' +
    'Score each model. Use the best screenshot for each; one screenshot may show both.\n\n' +
    rubric + '\n\n' +
    'Be fair: student versions will not match the video exactly. Do not take points off for color, appearance, or small differences in details.\n\n' +
    'Feedback: one short, direct sentence written to the student. On 10, say which screenshot earned it. On 5 or 0, say exactly what to add or change to earn 10.' +
    (imgs.skippedLarge ? ' (Note: ' + imgs.skippedLarge + ' screenshot(s) were too large to include.)' : '')
  });
  var grades = callScreenshotGrader_(content, keys, [0, 5, 10]);
  keys.forEach(function(k) { grades[k].max = 10; });
  return grades;
}

// Collects up to CAD_PRACTICAL_MAX_IMAGES doc images as Claude image blocks.
function collectDocImages_(body) {
  var images = body.getImages();
  var content = [];
  var skippedLarge = 0;
  for (var i = 0; i < images.length && content.length < CAD_PRACTICAL_MAX_IMAGES; i++) {
    var blob  = images[i].getBlob();
    var type  = blob.getContentType();
    var bytes = blob.getBytes();
    if (CAD_PRACTICAL_IMAGE_TYPES.indexOf(type) === -1) continue;
    if (bytes.length > 5 * 1024 * 1024) { skippedLarge++; continue; }  // API limit is 5 MB per image
    content.push({ type: 'image', source: { type: 'base64', media_type: type, data: Utilities.base64Encode(bytes) } });
  }
  return { content: content, skippedLarge: skippedLarge };
}

// Sends screenshot content to Claude and returns {key: {score, feedback}} for each key.
function callScreenshotGrader_(content, keys, scores) {
  var check = {
    type: 'object',
    properties: {
      score:    { type: 'integer', enum: scores },
      feedback: { type: 'string' }
    },
    required: ['score', 'feedback'],
    additionalProperties: false
  };
  var props = {};
  keys.forEach(function(k) { props[k] = check; });

  var apiKey = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY not set in Script Properties.');

  var response = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method:  'post',
    headers: {
      'x-api-key':         apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-beta':    'server-side-fallback-2026-07-01',
      'content-type':      'application/json'
    },
    payload: JSON.stringify({
      model:      'claude-opus-5-5',
      max_tokens: 8000,
      fallbacks:  'default',              // re-run on another model if a safety classifier declines
      output_config: {
        effort: 'low',                    // a quick visual check; keeps the call well inside Apps Script's fetch timeout
        format: {
          type: 'json_schema',
          schema: { type: 'object', properties: props, required: keys, additionalProperties: false }
        }
      },
      messages: [{ role: 'user', content: content }]
    }),
    muteHttpExceptions: true
  });

  var result = JSON.parse(response.getContentText());
  if (result.type === 'error') throw new Error('Claude API: ' + result.error.message);
  if (result.stop_reason === 'refusal') throw new Error('The screenshot check was declined — ask Mr. Bombich to review your doc.');
  if (result.stop_reason === 'max_tokens') throw new Error('The screenshot check ran out of room — please try Verify Work again.');

  var textBlock = (result.content || []).filter(function(b) { return b.type === 'text'; })[0];
  if (!textBlock) throw new Error('No result from the screenshot check.');
  return JSON.parse(textBlock.text);
}

function gradeCadPracticalScreenshots(body, deliverableId) {
  var part = deliverableId === 426
    ? 'a doorstop wedge (8° slope, about 100 mm long, with text cut into one side)'
    : 'an L-bracket motor mount (a plate with a large shaft hole and four small holes around it; the HS version also has a mounting flange with four holes)';

  var images = body.getImages();
  var content = [];
  var skippedLarge = 0;
  for (var i = 0; i < images.length && content.length < CAD_PRACTICAL_MAX_IMAGES; i++) {
    var blob  = images[i].getBlob();
    var type  = blob.getContentType();
    var bytes = blob.getBytes();
    if (CAD_PRACTICAL_IMAGE_TYPES.indexOf(type) === -1) continue;
    if (bytes.length > 5 * 1024 * 1024) { skippedLarge++; continue; }  // API limit is 5 MB per image
    content.push({ type: 'image', source: { type: 'base64', media_type: type, data: Utilities.base64Encode(bytes) } });
  }

  if (!content.length) {
    var none = skippedLarge
      ? 'Your screenshots are too large to check — use Win+Shift+S to capture just the Fusion window, then paste again.'
      : 'No screenshots found. Paste them into the doc with Win+Shift+S, then Ctrl+V.';
    return {
      iso_view:           { score: 0, max: 5, feedback: none },
      sketch_constrained: { score: 0, max: 5, feedback: none }
    };
  }

  content.push({ type: 'text', text:
    'These are screenshots a high school student pasted into their CAD practical. They modeled ' + part + ' in Autodesk Fusion 360.\n\n' +
    'Score two things. Use the best screenshot for each.\n\n' +
    'iso_view:\n' +
    '  5 = a screenshot shows the finished 3D solid part from an isometric (angled 3D) view, where you can see the top and two sides at once.\n' +
    '  3 = the finished 3D part is shown, but only from a flat, straight-on (orthographic) view such as front, top or side.\n' +
    '  0 = no screenshot shows the finished 3D part (a 2D sketch alone does not count).\n\n' +
    'sketch_constrained: look at Fusion 360 sketches (2D lines in sketch mode, usually with dimensions). In Fusion, black lines are fully constrained and blue lines are not. ' +
    'Dashed construction lines, purple projected geometry and the dimension text itself do not count either way.\n' +
    '  5 = a sketch where every sketch line is black.\n' +
    '  3 = a sketch where some lines are black but some are still blue.\n' +
    '  0 = no sketch is shown, or every sketch line is blue.\n' +
    '  If the lines are too small or blurry to tell black from blue, score 0 and ask for a closer screenshot.\n\n' +
    'Feedback: one short, direct sentence written to the student. On 5, say which screenshot earned it. On 3 or 0, say exactly what to change to earn 5.' +
    (skippedLarge ? ' (Note: ' + skippedLarge + ' screenshot(s) were too large to include.)' : '')
  });

  var check = {
    type: 'object',
    properties: {
      score:    { type: 'integer', enum: [0, 3, 5] },
      feedback: { type: 'string' }
    },
    required: ['score', 'feedback'],
    additionalProperties: false
  };

  var apiKey = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY not set in Script Properties.');

  var response = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method:  'post',
    headers: {
      'x-api-key':         apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-beta':    'server-side-fallback-2026-07-01',
      'content-type':      'application/json'
    },
    payload: JSON.stringify({
      model:      'claude-opus-5-5',
      max_tokens: 8000,
      fallbacks:  'default',              // re-run on another model if a safety classifier declines
      output_config: {
        effort: 'low',                    // a quick visual check; keeps the call well inside Apps Script's fetch timeout
        format: {
          type: 'json_schema',
          schema: {
            type: 'object',
            properties: { iso_view: check, sketch_constrained: check },
            required: ['iso_view', 'sketch_constrained'],
            additionalProperties: false
          }
        }
      },
      messages: [{ role: 'user', content: content }]
    }),
    muteHttpExceptions: true
  });

  var result = JSON.parse(response.getContentText());
  if (result.type === 'error') throw new Error('Claude API: ' + result.error.message);
  if (result.stop_reason === 'refusal') throw new Error('The screenshot check was declined — ask Mr. Bombich to review your doc.');
  if (result.stop_reason === 'max_tokens') throw new Error('The screenshot check ran out of room — please try Verify Work again.');

  var textBlock = (result.content || []).filter(function(b) { return b.type === 'text'; })[0];
  if (!textBlock) throw new Error('No result from the screenshot check.');
  var grades = JSON.parse(textBlock.text);
  grades.iso_view.max = 5;
  grades.sketch_constrained.max = 5;
  return grades;
}

// ──────────────────────────────────────────────────────────────────────────────
// ONE-TIME SETUP — run from the Apps Script IDE to create the Design Brief
// template document. After running, copy the logged Doc ID and add it to
// Script Properties in each of your 3 Apps Script projects as:
//   Key:   DELIVERABLE_DOC_TEMPLATE_11
//   Value: <the doc ID>
// ──────────────────────────────────────────────────────────────────────────────
function createDesignBriefTemplate() {
  var doc  = DocumentApp.create('Design Brief — TEMPLATE (do not edit)');
  var body = doc.getBody();
  body.clear();

  var bodyStyle = {};
  bodyStyle[DocumentApp.Attribute.FONT_FAMILY] = 'Arial';
  bodyStyle[DocumentApp.Attribute.FONT_SIZE]   = 11;
  body.setAttributes(bodyStyle);

  // ── Title & subtitle ──────────────────────────────────────────────────────
  body.appendParagraph('DESIGN BRIEF')
    .setHeading(DocumentApp.ParagraphHeading.TITLE)
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);

  body.appendParagraph('Engineering Design Process  ·  Unit 1')
    .setHeading(DocumentApp.ParagraphHeading.SUBTITLE)
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);

  body.appendHorizontalRule();

  // ── Info fields ───────────────────────────────────────────────────────────
  [['Student Name:', '[[STUDENT_NAME]]'],
   ['Date:',         '[[DATE]]'],
   ['Project:',      '[[PROJECT]]'],
   ['Group # (if applicable):', '']
  ].forEach(function(pair) {
    var p = body.appendParagraph('');
    p.appendText(pair[0]).setBold(true);
    p.appendText('   ' + pair[1]);
    p.setSpacingAfter(4);
  });

  body.appendHorizontalRule();

  // ── Rubric pointer ────────────────────────────────────────────────────────
  // Rubric lives in the portfolio app only (not duplicated here) — AI feedback
  // there checks your draft against it before you submit.
  body.appendParagraph('See the grading rubric in the portfolio app. AI feedback is available there before you submit.')
    .setFontSize(9).setItalic(true).setForegroundColor('#9aa0a6')
    .setAlignment(DocumentApp.HorizontalAlignment.RIGHT);

  body.appendHorizontalRule();

  // ── Section helper ────────────────────────────────────────────────────────
  function addSection(num, title, subtitle, instructionText) {
    var headStyle = {};
    headStyle[DocumentApp.Attribute.BOLD]           = true;
    headStyle[DocumentApp.Attribute.FONT_SIZE]      = 11;
    headStyle[DocumentApp.Attribute.SPACING_BEFORE] = 18;
    body.appendParagraph(num + '  ·  ' + title).setAttributes(headStyle);

    if (subtitle) {
      var subStyle = {};
      subStyle[DocumentApp.Attribute.FONT_SIZE]       = 9;
      subStyle[DocumentApp.Attribute.ITALIC]          = true;
      subStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#5f6368';
      body.appendParagraph(subtitle).setAttributes(subStyle);
    }

    var instrTable = body.appendTable([[instructionText]]);
    instrTable.setBorderWidth(0);
    var instrCell = instrTable.getRow(0).getCell(0);
    instrCell.setBackgroundColor('#fff8e1');
    instrCell.setPaddingTop(6);
    instrCell.setPaddingBottom(6);
    instrCell.setPaddingLeft(12);
    instrCell.setPaddingRight(12);
    var instrStyle = {};
    instrStyle[DocumentApp.Attribute.FONT_SIZE]       = 9;
    instrStyle[DocumentApp.Attribute.ITALIC]          = true;
    instrStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#6d4500';
    instrCell.getChild(0).setAttributes(instrStyle);
  }

  function addBlankLines(n) {
    for (var i = 0; i < n; i++) body.appendParagraph('');
  }

  // ── Section 1: Client & End User ──────────────────────────────────────────
  addSection('1', 'CLIENT & END USER', 'Who are you designing for?',
    '📋 INSTRUCTION — delete this box after reading\n' +
    'Name the specific person, group, or organization you are designing for. ' +
    'A real client has a name. A hypothetical user should be described specifically enough that you could interview them. ' +
    'Vague answers like "people" or "students" score a 2 or lower.');
  addBlankLines(3);

  // ── Section 2: Problem Statement ─────────────────────────────────────────
  addSection('2', 'PROBLEM STATEMENT', 'What problem needs to be solved?',
    '📋 INSTRUCTION — delete this box after reading\n' +
    'Describe the problem, not your solution. What is missing, broken, inefficient, or not working well? ' +
    'Do not write "I need to build" or "I will make" — this section describes the need only.');
  addBlankLines(4);

  // ── Section 3: Criteria ───────────────────────────────────────────────────
  addSection('3', 'CRITERIA', 'What must your solution do? (minimum 3 — must be measurable)',
    '📋 INSTRUCTION — delete this box after reading\n' +
    'List what your design must achieve. Each criterion must be measurable — ' +
    'a judge should be able to say "yes" or "no" when looking at your finished design. ' +
    'Weak criteria ("must be sturdy") score low. Strong criteria give a number, size, material, or observable outcome. ' +
    'Start each with "The solution must…"');

  ['1.   The solution must ___________________________________________________',
   '2.   The solution must ___________________________________________________',
   '3.   The solution must ___________________________________________________',
   '4.   The solution must ___________________________________________________ (optional)'
  ].forEach(function(line) { body.appendParagraph(line).setFontSize(11); });

  // ── Section 4: Constraints ───────────────────────────────────────────────
  addSection('4', 'CONSTRAINTS', 'What limits your solution? (minimum 2)',
    '📋 INSTRUCTION — delete this box after reading\n' +
    'List the limits you must work within — materials, dimensions, budget, time, or what is off-limits. ' +
    'Start each with "The solution must not…" or "The solution is limited to…"');

  ['1.   The solution must not / is limited to ________________________________',
   '2.   The solution must not / is limited to ________________________________',
   '3.   The solution must not / is limited to ________________________________ (optional)'
  ].forEach(function(line) { body.appendParagraph(line).setFontSize(11); });

  // ── Section 5: Design Statement ──────────────────────────────────────────
  addSection('5', 'DESIGN STATEMENT', 'Bring it all together in 2–3 sentences',
    '📋 INSTRUCTION — delete this box after reading\n' +
    'Write 2–3 sentences that synthesize your user, the problem, and the goal — ' +
    'without describing your specific design. A strong design statement names who needs help, ' +
    'what the problem is, and what a successful outcome looks like.');
  addBlankLines(4);

  // ── Section 6: Concept Sketches ──────────────────────────────────────────
  addSection('6', 'CONCEPT SKETCHES', 'Three distinct concepts required — label key features on each',
    '📋 INSTRUCTION — delete this box after reading\n' +
    'Insert three different design concepts. Each must be a meaningfully different approach to the problem — ' +
    'not the same idea drawn three ways. Make your name clearly visible in each image. ' +
    'Group members may each draw one or more sketches and copy all three here.\n' +
    'To insert: Insert → Image → Upload from computer (or drag and drop a photo onto the page).');

  ['Concept A', 'Concept B', 'Concept C'].forEach(function(label) {
    var lblStyle = {};
    lblStyle[DocumentApp.Attribute.BOLD]            = true;
    lblStyle[DocumentApp.Attribute.FONT_SIZE]       = 10;
    lblStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#5f6368';
    lblStyle[DocumentApp.Attribute.SPACING_BEFORE]  = 14;
    body.appendParagraph(label).setAttributes(lblStyle);

    var sketchTable = body.appendTable([['[ Insert ' + label + ' here — Insert → Image → Upload from computer ]']]);
    sketchTable.setBorderWidth(0.5);
    var sketchCell = sketchTable.getRow(0).getCell(0);
    sketchCell.setBackgroundColor('#f8f9fa');
    sketchCell.setPaddingTop(8);
    sketchCell.setPaddingBottom(8);
    var skStyle = {};
    skStyle[DocumentApp.Attribute.FONT_SIZE]       = 10;
    skStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#9aa0a6';
    skStyle[DocumentApp.Attribute.ITALIC]          = true;
    sketchCell.getChild(0).setAttributes(skStyle);
    sketchCell.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    // Add blank lines to give the cell height for a sketch
    for (var i = 0; i < 7; i++) sketchCell.appendParagraph('');
    sketchTable.getRow(0).setMinimumHeight(180);
  });

  // ── Section 7: Decision Matrix ────────────────────────────────────────────
  addSection('7', 'DECISION MATRIX', 'Evaluate your three concepts — then pick one',
    '📋 INSTRUCTION — delete this box after reading\n' +
    'Step 1 — Copy your criteria from Section 3 into the Criterion column.\n' +
    'Step 2 — Assign a Weight to each criterion: 1 = nice to have, 2 = important, 3 = must have.\n' +
    'Step 3 — Score each concept against each criterion: 5 = fully meets it, 3 = partially, 1 = barely.\n' +
    'Step 4 — For each cell multiply: Weight × Score. Write the product in the cell.\n' +
    'Step 5 — Add each concept column and write the total. Circle the highest — that is your recommended concept.\n' +
    'You may choose a different concept if you have a good reason — explain it on the line below.');

  var dmData = [
    ['Criterion (copy from Section 3)', 'Weight\n(1–3)', 'Concept A\nWt × Score', 'Concept B\nWt × Score', 'Concept C\nWt × Score'],
    ['1.', '', '', '', ''],
    ['2.', '', '', '', ''],
    ['3.', '', '', '', ''],
    ['4.', '', '', '', ''],
    ['WEIGHTED TOTAL', '—', '', '', '']
  ];

  var dmTable = body.appendTable(dmData);
  dmTable.setBorderWidth(0.5);
  dmTable.setColumnWidth(0, 195);
  dmTable.setColumnWidth(1, 48);
  dmTable.setColumnWidth(2, 72);
  dmTable.setColumnWidth(3, 72);
  dmTable.setColumnWidth(4, 72);

  // Style header row
  var dmHeaderRow = dmTable.getRow(0);
  for (var dh = 0; dh < 5; dh++) {
    var dmHCell = dmHeaderRow.getCell(dh);
    dmHCell.setBackgroundColor('#e8f0fe');
    var dmHStyle = {};
    dmHStyle[DocumentApp.Attribute.BOLD]             = true;
    dmHStyle[DocumentApp.Attribute.FONT_SIZE]        = 9;
    dmHStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#1a3461';
    dmHCell.getChild(0).setAttributes(dmHStyle);
    if (dh > 0) dmHCell.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  }

  // Style data rows
  for (var dr = 1; dr < dmTable.getNumRows(); dr++) {
    var isTotalRow = dr === dmTable.getNumRows() - 1;
    for (var dc = 0; dc < 5; dc++) {
      var dmCell = dmTable.getRow(dr).getCell(dc);
      var dmStyle = {};
      dmStyle[DocumentApp.Attribute.FONT_SIZE] = 10;
      if (dc === 0 || isTotalRow) dmStyle[DocumentApp.Attribute.BOLD] = true;
      dmCell.getChild(0).setAttributes(dmStyle);
      if (isTotalRow) dmCell.setBackgroundColor('#f8f9fa');
      if (dc > 0) {
        dmCell.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.CENTER);
        dmTable.getRow(dr).setMinimumHeight(28);
      }
    }
  }

  body.appendParagraph('Selected concept: _______     Reason (if different from highest weighted total): _____________________')
    .setFontSize(10).setSpacingBefore(10);

  // ── Footer ────────────────────────────────────────────────────────────────
  body.appendHorizontalRule();
  body.appendParagraph('Score: ___ / ___      |      Engineering Design Process · Unit 1      |      Submit via the portfolio app')
    .setFontSize(8).setForegroundColor('#9aa0a6')
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);

  doc.saveAndClose();

  Logger.log('');
  Logger.log('✅ Design Brief template created successfully!');
  Logger.log('');
  Logger.log('Doc ID  → ' + doc.getId());
  Logger.log('Doc URL → https://docs.google.com/document/d/' + doc.getId() + '/edit');
  Logger.log('');
  Logger.log('Next steps:');
  Logger.log('1. Open the doc and review formatting. Adjust column widths or colors as needed.');
  Logger.log('2. In EACH of your 3 Apps Script projects → Project Settings → Script Properties, add:');
  Logger.log('   Key:   DELIVERABLE_DOC_TEMPLATE_11');
  Logger.log('   Value: ' + doc.getId());
  Logger.log('3. Students can now click "Create My Design Brief" in the portfolio app.');
}

// ──────────────────────────────────────────────────────────────────────────────
// ONE-TIME SETUP — run from Apps Script IDE to create the Completed Component
// template document. After running, copy the logged Doc ID and add it to
// Script Properties in each of your 3 Apps Script projects as:
//   Key:   DELIVERABLE_DOC_TEMPLATE_13
//   Value: <the doc ID>
// ──────────────────────────────────────────────────────────────────────────────
function createCompletedComponentTemplate() {
  var doc  = DocumentApp.create('Completed Component — TEMPLATE (do not edit)');
  var body = doc.getBody();
  body.clear();

  var bodyStyle = {};
  bodyStyle[DocumentApp.Attribute.FONT_FAMILY] = 'Arial';
  bodyStyle[DocumentApp.Attribute.FONT_SIZE]   = 11;
  body.setAttributes(bodyStyle);

  // ── Title & subtitle ──────────────────────────────────────────────────────
  body.appendParagraph('COMPLETED COMPONENT')
    .setHeading(DocumentApp.ParagraphHeading.TITLE)
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);

  body.appendParagraph('Component-Based Design  ·  CAD Unit')
    .setHeading(DocumentApp.ParagraphHeading.SUBTITLE)
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);

  body.appendHorizontalRule();

  // ── Info fields ───────────────────────────────────────────────────────────
  [['Student Name:',  '[[STUDENT_NAME]]'],
   ['Date:',          '[[DATE]]'],
   ['Component:',     '[[COMPONENT]]'],
   ['Final Version:', '_____']
  ].forEach(function(pair) {
    var p = body.appendParagraph('');
    p.appendText(pair[0]).setBold(true);
    p.appendText('   ' + pair[1]);
    p.setSpacingAfter(4);
  });

  body.appendHorizontalRule();

  // ── Rubric table ──────────────────────────────────────────────────────────
  body.appendParagraph('GRADING RUBRIC — read before you begin')
    .setBold(true).setFontSize(10).setForegroundColor('#444444');

  var rubricData = [
    ['Criterion', '4 — Exceeds', '3 — Meets', '2 — Approaching', '1 — Beginning', '0'],
    ['Key\nDimensions',
     '4–5 specific dimensions with target values; names describe what each controls',
     '3 dimensions with target values',
     '2–3 dimensions; targets missing or vague',
     '1–2 dimensions; no targets',
     'Blank'],
    ['Version\nLog',
     'Every version has all measurements AND a specific note on what changed and why',
     'All versions have measurements; notes present but some lack specifics',
     'Most versions logged; measurements or notes missing for some',
     '1–2 versions documented; sparse data',
     'Blank'],
    ['Iteration\nLogic',
     'Changes directly address measured errors; reasoning is explicit and connects measurements to decisions',
     'Changes reasonable and mostly explained',
     'Some changes unexplained or not connected to measurements',
     'Versions differ but no reasoning shown',
     'Blank'],
    ['CAD\nEvidence',
     'ALL key dimensions labeled with readable callouts; no overlapping text; clean layout',
     'Screenshot present; most dimensions labeled; minor readability issues',
     'Screenshot present; fewer than half the key dimensions labeled',
     'Screenshot present but no dimension callouts',
     'No screenshot'],
    ['Reflection',
     'Specific and data-driven; names measured values; connects data to decisions; concrete changes for next time',
     'Addresses what worked and what they would change; references at least one measurement',
     'Mentions iteration but no connection to actual data',
     'Generic or one sentence',
     'Blank']
  ];

  var rubricTable = body.appendTable(rubricData);
  rubricTable.setBorderWidth(0.5);
  rubricTable.setColumnWidth(0, 75);
  rubricTable.setColumnWidth(1, 85);
  rubricTable.setColumnWidth(2, 80);
  rubricTable.setColumnWidth(3, 80);
  rubricTable.setColumnWidth(4, 75);
  rubricTable.setColumnWidth(5, 48);

  var rubricHeaderRow = rubricTable.getRow(0);
  for (var rh = 0; rh < 6; rh++) {
    var rhCell = rubricHeaderRow.getCell(rh);
    rhCell.setBackgroundColor('#e8f0fe');
    var rhStyle = {};
    rhStyle[DocumentApp.Attribute.BOLD]            = true;
    rhStyle[DocumentApp.Attribute.FONT_SIZE]        = 9;
    rhStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#1a3461';
    rhCell.getChild(0).setAttributes(rhStyle);
  }
  for (var rr = 1; rr < rubricTable.getNumRows(); rr++) {
    for (var rc = 0; rc < 6; rc++) {
      var rdCell = rubricTable.getRow(rr).getCell(rc);
      var rdStyle = {};
      rdStyle[DocumentApp.Attribute.FONT_SIZE] = 9;
      if (rc === 0) rdStyle[DocumentApp.Attribute.BOLD] = true;
      rdCell.getChild(0).setAttributes(rdStyle);
      if (rr % 2 === 0) rdCell.setBackgroundColor('#f8f9fa');
    }
  }

  body.appendParagraph('AI feedback is available in the portfolio app before you submit.')
    .setFontSize(9).setItalic(true).setForegroundColor('#9aa0a6')
    .setAlignment(DocumentApp.HorizontalAlignment.RIGHT);

  body.appendHorizontalRule();

  // ── Section helper (same pattern as Design Brief) ─────────────────────────
  function addSection(num, title, subtitle, instructionText) {
    var headStyle = {};
    headStyle[DocumentApp.Attribute.BOLD]           = true;
    headStyle[DocumentApp.Attribute.FONT_SIZE]      = 11;
    headStyle[DocumentApp.Attribute.SPACING_BEFORE] = 18;
    body.appendParagraph(num + '  ·  ' + title).setAttributes(headStyle);

    if (subtitle) {
      var subStyle = {};
      subStyle[DocumentApp.Attribute.FONT_SIZE]        = 9;
      subStyle[DocumentApp.Attribute.ITALIC]           = true;
      subStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#5f6368';
      body.appendParagraph(subtitle).setAttributes(subStyle);
    }

    var instrTable = body.appendTable([[instructionText]]);
    instrTable.setBorderWidth(0);
    var instrCell = instrTable.getRow(0).getCell(0);
    instrCell.setBackgroundColor('#fff8e1');
    instrCell.setPaddingTop(6);
    instrCell.setPaddingBottom(6);
    instrCell.setPaddingLeft(12);
    instrCell.setPaddingRight(12);
    var instrStyle = {};
    instrStyle[DocumentApp.Attribute.FONT_SIZE]        = 9;
    instrStyle[DocumentApp.Attribute.ITALIC]           = true;
    instrStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#6d4500';
    instrCell.getChild(0).setAttributes(instrStyle);
  }

  // ── Section 1: Key Dimensions ─────────────────────────────────────────────
  addSection('1', 'KEY DIMENSIONS',
    'Identify the 3–5 measurements most critical for this part to function correctly.',
    '📋 INSTRUCTION — delete this box after reading\n' +
    'List the dimensions that determine whether your part works. Think about what it interfaces with: ' +
    'holes that must clear a screw, bores that must press onto a shaft, faces that must sit flush. ' +
    'For each dimension, write its name, what it controls, and your target value from your CAD model. ' +
    'You will measure each of these with calipers after every print.');

  var dimData = [
    ['#', 'Dimension Name', 'What it controls (fit, function, or assembly)', 'Target (mm)'],
    ['1', '', '', ''],
    ['2', '', '', ''],
    ['3', '', '', ''],
    ['4', '', '', ''],
    ['5', '', '', '']
  ];
  var dimTable = body.appendTable(dimData);
  dimTable.setBorderWidth(0.5);
  dimTable.setColumnWidth(0, 20);
  dimTable.setColumnWidth(1, 140);
  dimTable.setColumnWidth(2, 228);
  dimTable.setColumnWidth(3, 75);

  var dimHeader = dimTable.getRow(0);
  for (var dh = 0; dh < 4; dh++) {
    var dhCell = dimHeader.getCell(dh);
    dhCell.setBackgroundColor('#e8f0fe');
    var dhStyle = {};
    dhStyle[DocumentApp.Attribute.BOLD]            = true;
    dhStyle[DocumentApp.Attribute.FONT_SIZE]        = 9;
    dhStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#1a3461';
    dhCell.getChild(0).setAttributes(dhStyle);
  }
  for (var dr = 1; dr < dimTable.getNumRows(); dr++) {
    dimTable.getRow(dr).setMinimumHeight(28);
    var drStyle = {};
    drStyle[DocumentApp.Attribute.FONT_SIZE] = 10;
    for (var dc = 0; dc < 4; dc++) {
      dimTable.getRow(dr).getCell(dc).getChild(0).setAttributes(drStyle);
      if (dc === 0 || dc === 3) {
        dimTable.getRow(dr).getCell(dc).getChild(0).asParagraph()
          .setAlignment(DocumentApp.HorizontalAlignment.CENTER);
      }
    }
  }

  // ── Section 2: Version Log ────────────────────────────────────────────────
  addSection('2', 'VERSION LOG',
    'Record your caliper measurements after every print. Add rows as needed.',
    '📋 INSTRUCTION — delete this box after reading\n' +
    'After each print, measure all key dimensions with calipers and fill in this table. ' +
    'Name each version consistently — e.g., WheelHub_v1.0, WheelHub_v1.1. ' +
    'In the last column, explain what you changed from the previous version and WHY — be specific about ' +
    'which measurement was off and by how much (e.g., "M3 tap hole was 2.50 mm, screws would not thread — increased to 2.90 mm").\n' +
    'Tip: replace the "Dim 1" – "Dim 5" header cells with your actual dimension names from Section 1.');

  var versionData = [
    ['Version', 'Dim 1', 'Dim 2', 'Dim 3', 'Dim 4', 'Dim 5', 'What changed / problems encountered'],
    ['[Component]_v1.0', '', '', '', '', '', '(first version — describe your initial design choices)'],
    ['_v1.1', '', '', '', '', '', ''],
    ['_v1.2', '', '', '', '', '', ''],
    ['_v1.3', '', '', '', '', '', ''],
    ['_v1.4', '', '', '', '', '', ''],
    ['_v1.5', '', '', '', '', '', '']
  ];
  var versionTable = body.appendTable(versionData);
  versionTable.setBorderWidth(0.5);
  versionTable.setColumnWidth(0, 95);
  versionTable.setColumnWidth(1, 38);
  versionTable.setColumnWidth(2, 38);
  versionTable.setColumnWidth(3, 38);
  versionTable.setColumnWidth(4, 38);
  versionTable.setColumnWidth(5, 38);
  versionTable.setColumnWidth(6, 178);

  var vHeader = versionTable.getRow(0);
  for (var vh = 0; vh < 7; vh++) {
    var vhCell = vHeader.getCell(vh);
    vhCell.setBackgroundColor('#e8f0fe');
    var vhStyle = {};
    vhStyle[DocumentApp.Attribute.BOLD]            = true;
    vhStyle[DocumentApp.Attribute.FONT_SIZE]        = 9;
    vhStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#1a3461';
    vhCell.getChild(0).setAttributes(vhStyle);
    if (vh >= 1 && vh <= 5) {
      vhCell.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    }
  }
  for (var vr = 1; vr < versionTable.getNumRows(); vr++) {
    versionTable.getRow(vr).setMinimumHeight(42);
    var vrStyle = {};
    vrStyle[DocumentApp.Attribute.FONT_SIZE] = 10;
    for (var vc = 0; vc < 7; vc++) {
      versionTable.getRow(vr).getCell(vc).getChild(0).setAttributes(vrStyle);
      if (vc >= 1 && vc <= 5) {
        versionTable.getRow(vr).getCell(vc).getChild(0).asParagraph()
          .setAlignment(DocumentApp.HorizontalAlignment.CENTER);
      }
    }
    if (vr % 2 === 0) {
      for (var ve = 0; ve < 7; ve++) {
        versionTable.getRow(vr).getCell(ve).setBackgroundColor('#f8f9fa');
      }
    }
  }

  // ── Section 3: Evidence ───────────────────────────────────────────────────
  addSection('3', 'EVIDENCE',
    'CAD screenshot + photo of your final print',
    '📋 INSTRUCTION — delete this box after reading\n' +
    'Insert two items below:\n' +
    '  A) A screenshot of your final CAD model with all key dimensions called out. ' +
    'Every dimension from Section 1 must be visible and labeled. ' +
    'Arrange your dimension lines so all text is readable — overlapping callouts are hard to read and score lower.\n' +
    '  B) A photo of your printed part next to calipers showing a key measurement.\n' +
    'To insert: Insert → Image → Upload from computer  ' +
    '(or use the Photo Booth app → send to your school email → download → insert here).');

  ['A — CAD Screenshot (all key dimensions labeled)', 'B — Photo of final print with calipers'].forEach(function(label) {
    var lblStyle = {};
    lblStyle[DocumentApp.Attribute.BOLD]            = true;
    lblStyle[DocumentApp.Attribute.FONT_SIZE]       = 10;
    lblStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#5f6368';
    lblStyle[DocumentApp.Attribute.SPACING_BEFORE]  = 12;
    body.appendParagraph(label).setAttributes(lblStyle);

    var imgTable = body.appendTable([['[ Insert ' + label + ' — Insert → Image → Upload from computer ]']]);
    imgTable.setBorderWidth(0.5);
    var imgCell = imgTable.getRow(0).getCell(0);
    imgCell.setBackgroundColor('#f8f9fa');
    imgCell.setPaddingTop(8);
    imgCell.setPaddingBottom(8);
    var imgStyle = {};
    imgStyle[DocumentApp.Attribute.FONT_SIZE]        = 10;
    imgStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#9aa0a6';
    imgStyle[DocumentApp.Attribute.ITALIC]           = true;
    imgCell.getChild(0).setAttributes(imgStyle);
    imgCell.getChild(0).asParagraph().setAlignment(DocumentApp.HorizontalAlignment.CENTER);
    for (var i = 0; i < 8; i++) imgCell.appendParagraph('');
    imgTable.getRow(0).setMinimumHeight(200);
  });

  // ── Section 4: Reflection ─────────────────────────────────────────────────
  addSection('4', 'REFLECTION', null,
    '📋 INSTRUCTION — delete this box after reading\n' +
    'Answer both questions in 3–5 sentences each. Reference specific measurements from your version log. ' +
    'Vague answers ("it turned out fine") score low. ' +
    'Strong answers name specific values and connect your data to your decisions.');

  [['What did your measurements tell you about your design?',
    'Reference at least two values from your version log. What did you discover that you did not expect?'],
   ['If you were starting this component over, what would you do differently?',
    'Think about your first version — were your initial targets well-reasoned? What did you learn about how to set targets for 3D-printed parts?']
  ].forEach(function(q, qi) {
    var qStyle = {};
    qStyle[DocumentApp.Attribute.BOLD]           = true;
    qStyle[DocumentApp.Attribute.FONT_SIZE]      = 10;
    qStyle[DocumentApp.Attribute.SPACING_BEFORE] = 14;
    body.appendParagraph((qi + 1) + '.  ' + q[0]).setAttributes(qStyle);

    var hintStyle = {};
    hintStyle[DocumentApp.Attribute.FONT_SIZE]        = 9;
    hintStyle[DocumentApp.Attribute.ITALIC]           = true;
    hintStyle[DocumentApp.Attribute.FOREGROUND_COLOR] = '#5f6368';
    body.appendParagraph('    ' + q[1]).setAttributes(hintStyle);

    for (var j = 0; j < 4; j++) body.appendParagraph('');
  });

  // ── Footer ────────────────────────────────────────────────────────────────
  body.appendHorizontalRule();
  body.appendParagraph('Score: ___ / ___      |      Component-Based Design · CAD Unit      |      Submit via the portfolio app')
    .setFontSize(8).setForegroundColor('#9aa0a6')
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);

  doc.saveAndClose();

  Logger.log('');
  Logger.log('✅ Completed Component template created!');
  Logger.log('');
  Logger.log('Doc ID  → ' + doc.getId());
  Logger.log('Doc URL → https://docs.google.com/document/d/' + doc.getId() + '/edit');
  Logger.log('');
  Logger.log('Next steps:');
  Logger.log('1. Open the doc and review formatting. Widen the last column of Section 2 by dragging the column border if needed.');
  Logger.log('2. In EACH of your 3 Apps Script projects → Project Settings → Script Properties, add:');
  Logger.log('   Key:   DELIVERABLE_DOC_TEMPLATE_13');
  Logger.log('   Value: ' + doc.getId());
  Logger.log('3. Students can now click "Create My Completed Component" in the portfolio app.');
}

// ============================================
// DIAGNOSTICS (run manually from editor)
// ============================================

function testDriveAccess() {
  try {
    const iter = DriveApp.getFiles();
    Logger.log('Drive scope OK. Has files: ' + iter.hasNext());
  } catch(e) {
    Logger.log('Drive scope FAILED: ' + e.message);
  }
}

function testDocAccess() {
  const docUrl = 'PASTE_DOC_URL_HERE';
  const match = docUrl.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (!match) { Logger.log('Bad URL'); return; }
  const docId = match[1];
  try {
    const name = DriveApp.getFileById(docId).getName();
    Logger.log('SUCCESS — file name: ' + name);
  } catch(e) {
    Logger.log('FAILED — ' + e.message);
  }
}

// ──────────────────────────────────────────────────────────────────────────────
// ONE-TIME SETUP — run from the Apps Script IDE to create the two CAD Quiz
// practical templates. Copy each logged Doc ID into Script Properties:
//   DBL Apps Script project:     DELIVERABLE_DOC_TEMPLATE_426  (Doorstop Wedge)
//   HS AER + 8AER projects:      DELIVERABLE_DOC_TEMPLATE_28   (Motor L-Bracket)
// Running it once from either project is enough — the doc IDs work in all of them.
// The doc is screenshots only; gradeCadPracticalScreenshots() checks them.
// ──────────────────────────────────────────────────────────────────────────────
function createCadPracticalTemplates() {
  var dblId = buildCadPracticalTemplate_(
    'CAD QUIZ PRACTICAL — DOORSTOP WEDGE',
    'Model a doorstop wedge in Fusion 360. It has a slope of 8° and a length of 100 mm — any longer would be excessive. ' +
    'The door has a 13 mm gap, so give it a maximum height that will stop the door. Extrude it 25 mm. ' +
    'Add text to one side and cut extrude the text 1 mm deep. Every sketch must be fully constrained.');

  var aerId = buildCadPracticalTemplate_(
    'CAD QUIZ PRACTICAL — MOTOR L-BRACKET',
    'Model an L-bracket mount for a motor in Fusion 360. The motor\'s output shaft needs a 15 mm clearance hole. ' +
    'The motor face has four 4 mm mounting holes on a 32 mm circle pattern. The mounting flange is 8 mm thick ' +
    'and has a 20 mm square hole pattern with 5.6 mm holes. Every sketch must be fully constrained.');

  Logger.log('✅ DBL Doorstop Wedge template:   ' + dblId + '   → DELIVERABLE_DOC_TEMPLATE_426');
  Logger.log('✅ AER Motor L-Bracket template:  ' + aerId + '   → DELIVERABLE_DOC_TEMPLATE_28');
}

// ONE-TIME SETUP — 8th grade version of the Motor L-Bracket practical (no flange
// hole pattern). Run once, then set DELIVERABLE_DOC_TEMPLATE_28 in the 8AER
// project ONLY to the logged Doc ID. HS AER keeps its own template.
function createCadPractical8aerTemplate() {
  var id = buildCadPracticalTemplate_(
    'CAD QUIZ PRACTICAL — MOTOR L-BRACKET',
    'Model an L-bracket mount for a motor in Fusion 360. The motor\'s output shaft needs a 15 mm clearance hole, ' +
    'and the motor face has four 4 mm mounting holes on a 32 mm circle pattern. Extrude it 8 mm. ' +
    'Every sketch must be fully constrained.');
  Logger.log('✅ 8AER Motor L-Bracket template: ' + id + '   → DELIVERABLE_DOC_TEMPLATE_28 (8AER project only)');
}

function buildCadPracticalTemplate_(title, prompt) {
  var doc  = DocumentApp.create(title + ' — TEMPLATE (do not edit)');
  var body = doc.getBody();
  body.clear();

  var bodyStyle = {};
  bodyStyle[DocumentApp.Attribute.FONT_FAMILY] = 'Arial';
  bodyStyle[DocumentApp.Attribute.FONT_SIZE]   = 11;
  body.setAttributes(bodyStyle);

  body.appendParagraph(title)
    .setHeading(DocumentApp.ParagraphHeading.TITLE)
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  body.appendParagraph('CAD Quiz  ·  Part 1 — Practical')
    .setHeading(DocumentApp.ParagraphHeading.SUBTITLE)
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  body.appendHorizontalRule();

  [['Student Name:', '[[STUDENT_NAME]]'], ['Date:', '[[DATE]]']].forEach(function(pair) {
    var p = body.appendParagraph('');
    p.appendText(pair[0]).setBold(true);
    p.appendText('   ' + pair[1]).setBold(false);
    p.setSpacingAfter(4);
  });

  body.appendParagraph('THE PROMPT').setBold(true).setFontSize(10).setForegroundColor('#444444');
  body.appendParagraph(prompt).setBold(false).setFontSize(11).setForegroundColor('#000000');
  body.appendHorizontalRule();

  var headStyle = {};
  headStyle[DocumentApp.Attribute.BOLD]           = true;
  headStyle[DocumentApp.Attribute.FONT_SIZE]      = 12;
  headStyle[DocumentApp.Attribute.SPACING_BEFORE] = 16;
  body.appendParagraph('Screenshots').setAttributes(headStyle);
  body.appendParagraph('Use Print Screen button, or  WIN+SHIFT+S and then CTRL+V. Add all three:')
    .setBold(false).setItalic(true).setFontSize(9).setForegroundColor('#666666');
  ['Isometric view of the finished part',
   'A sketch showing it is fully constrained (all lines black)',
   'Include the timeline at the bottom of the Fusion window'
  ].forEach(function(item) {
    body.appendListItem(item).setGlyphType(DocumentApp.GlyphType.NUMBER)
      .setItalic(false).setFontSize(11).setForegroundColor('#000000');
  });
  body.appendParagraph('');

  doc.saveAndClose();
  return doc.getId();
}

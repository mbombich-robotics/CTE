// P3 LED Sign - starter sketch
// Chip: ATtiny85 at 8 MHz (internal)    LEDs: WS2812E strip on 5V USB power
// Wiring: ATtiny85 pin 5 (PB0) -> 330 ohm resistor -> strip DIN

#include <FastLED.h>

// ===== Change these for each sign =====
#define NUM_LEDS 19      // how many LEDs on the strip (60 or fewer)
#define PATTERN 4        // 1 = solid, 2 = rainbow, 3 = chase, 4 = alternate halves
#define COLOR CRGB::Red  // color for patterns 1, 3 and 4 (or CRGB(255, 80, 0))
#define FIRST_GROUP 10   // pattern 4: LEDs in the first group (the rest are the second)
#define FLASH_MS 500     // pattern 4: milliseconds each group stays on
#define BRIGHTNESS 200   // 0 to 255. Keep it low: USB can't power full brightness
unsigned long previousMillis = 0;
const long interval = 10000;
int pattern = 1;

// ===== Leave these alone =====
#define DATA_PIN 0  // PB0 = physical pin 5

CRGB leds[NUM_LEDS];  // one color for each LED
uint8_t hue = 0;      // starting color for the rainbow

void setup() {
  FastLED.addLeds<WS2812, DATA_PIN, GRB>(leds, NUM_LEDS);  // WS2812E uses WS2812 timing
  FastLED.setBrightness(BRIGHTNESS);
  FastLED.setMaxPowerInVoltsAndMilliamps(5, 450);  // stay under the USB limit
}

void loop() {
  unsigned long currentMillis = millis();

  if (currentMillis - previousMillis >= interval) {
    // switch case
    previousMillis = currentMillis;
    pattern += 1;
    if (pattern == 5) {pattern = 1;}
  }
  switch (pattern) {
    case 1: solidColor(); break;
    case 2: rainbow();    break;
    case 3: chase();      break;
    case 4: alternate();  break;
  }

  // if (PATTERN == 1) solidColor();
  // if (PATTERN == 2) rainbow();
  // if (PATTERN == 3) chase();
  // if (PATTERN == 4) alternate();
}

// Pattern 1: every LED the same color
void solidColor() {
  fill_solid(leds, NUM_LEDS, COLOR);
  FastLED.show();
  delay(100);
}

// Pattern 2: a rainbow that slides along the strip
void rainbow() {
  fill_rainbow(leds, NUM_LEDS, hue, 10);  // 10 = color change from one LED to the next
  FastLED.show();
  hue = hue + 1;  // bigger number = faster slide
  delay(20);
}

// Pattern 3: one dot runs down the strip
void chase() {
  for (int i = 0; i < NUM_LEDS; i++) {
    fill_solid(leds, NUM_LEDS, CRGB::Black);  // turn everything off
    leds[i] = COLOR;                          // light one LED
    FastLED.show();
    delay(50);  // smaller number = faster dot
  }
}

// Pattern 4: first group on, then second group on, back and forth
void alternate() {
  fill_solid(leds, NUM_LEDS, CRGB::Black);  // all off
  fill_solid(leds, FIRST_GROUP, COLOR);     // first group on
  FastLED.show();
  delay(FLASH_MS);

  fill_solid(leds, NUM_LEDS, CRGB::Black);                        // all off
  fill_solid(leds + FIRST_GROUP, NUM_LEDS - FIRST_GROUP, COLOR);  // second group on
  FastLED.show();
  delay(FLASH_MS);
}

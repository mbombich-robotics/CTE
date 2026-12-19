// P3 LED Sign - starter sketch
// Chip: ATtiny85 at 8 MHz (internal)    LEDs: WS2812E strip on 5V USB power
// Wiring: ATtiny85 pin 5 (PB0) -> 330 ohm resistor -> strip DIN   (Uno testing: D6)

#include <FastLED.h>

// ===== Change these for each sign =====
#define NUM_LEDS 19          // how many LEDs on the strip (60 or fewer)
#define PATTERN 4            // which pattern to upload:
                             //   1 = solid          6 = color cycle (whole panel)
                             //   2 = rainbow slide  7 = sweep (wipe left to right)
                             //   3 = chase          8 = two-color split
                             //   4 = alternate      9 = twinkle
                             //   5 = breathe       10 = flicker (candle / fire)
#define COLOR CRGB::Red      // main color (patterns 1, 3, 4, 5, 7, 8, 9)
#define COLOR2 CRGB::Blue    // second color (pattern 8)
#define FIRST_GROUP 10       // patterns 4 and 8: LEDs in the first group (the rest are the second)
#define FLASH_MS 500         // pattern 4: milliseconds each group stays on
#define BRIGHTNESS 200       // 0 to 255. The power limit below dims it if needed

// ===== Leave these alone =====
// The pin is picked from the board selected in Tools > Board
#if defined(__AVR_ATtiny85__)
  #define DATA_PIN 0  // ATtiny85: PB0 = physical pin 5
#else
  #define DATA_PIN 6  // Arduino Uno (for testing): digital pin 6. Not D0, which is used for uploading
#endif

CRGB leds[NUM_LEDS];  // one color for each LED
uint8_t hue = 0;      // color wheel position for patterns 2 and 6
uint8_t step = 0;     // position in the fade for pattern 5

void setup() {
  FastLED.addLeds<WS2812, DATA_PIN, GRB>(leds, NUM_LEDS);  // WS2812E uses WS2812 timing
  FastLED.setBrightness(BRIGHTNESS);
  FastLED.setMaxPowerInVoltsAndMilliamps(5, 450);  // stay under the USB limit
}

// Only the pattern chosen above is uploaded, so adding more patterns
// here doesn't take up more space on the chip.
// To add one: write its function below, then add an "if" line here.
void loop() {
  if (PATTERN == 1) solidColor();
  if (PATTERN == 2) rainbow();
  if (PATTERN == 3) chase();
  if (PATTERN == 4) alternate();
  if (PATTERN == 5) breathe();
  if (PATTERN == 6) colorCycle();
  if (PATTERN == 7) sweep();
  if (PATTERN == 8) split();
  if (PATTERN == 9) twinkle();
  if (PATTERN == 10) flicker();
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

// Pattern 5: the whole sign fades up and down
void breathe() {
  uint8_t level;
  if (step < 128) level = step * 2;          // fading up
  else            level = (255 - step) * 2;  // fading down
  CRGB c = COLOR;
  c.nscale8(level);                          // dim the color to this level
  fill_solid(leds, NUM_LEDS, c);
  FastLED.show();
  step = step + 1;
  delay(12);  // bigger number = slower breath (12 = about 3 seconds)
}

// Pattern 6: the whole sign drifts slowly through the rainbow
void colorCycle() {
  fill_solid(leds, NUM_LEDS, CHSV(hue, 255, 255));
  FastLED.show();
  hue = hue + 1;
  delay(40);  // bigger number = slower (40 = about 10 seconds per cycle)
}

// Pattern 7: light wipes across, holds, then clears
void sweep() {
  for (int i = 0; i < NUM_LEDS; i++) {
    leds[i] = COLOR;
    FastLED.show();
    delay(60);  // smaller number = faster wipe
  }
  delay(1000);  // hold fully lit
  fill_solid(leds, NUM_LEDS, CRGB::Black);
  FastLED.show();
  delay(400);   // dark pause before the next wipe
}

// Pattern 8: first group one color, second group another
void split() {
  fill_solid(leds, FIRST_GROUP, COLOR);
  fill_solid(leds + FIRST_GROUP, NUM_LEDS - FIRST_GROUP, COLOR2);
  FastLED.show();
  delay(100);
}

// Pattern 9: main color with random white sparkles
void twinkle() {
  fill_solid(leds, NUM_LEDS, COLOR);
  leds[random8(NUM_LEDS)] = CRGB::White;  // one random sparkle
  FastLED.show();
  delay(80);  // smaller number = busier sparkle
}

// Pattern 10: warm, random flicker like a candle or fire
void flicker() {
  for (int i = 0; i < NUM_LEDS; i++) {
    uint8_t r = random8(120, 255);    // random brightness for each LED
    leds[i] = CRGB(r, r / 3, 0);      // orange-red
  }
  FastLED.show();
  delay(random8(50, 120));            // random timing looks more natural
}

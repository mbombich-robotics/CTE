// P3 LED Sign - Tinkercad version (Adafruit_NeoPixel)
// Same patterns and numbers as the FastLED starter sketch, so a pattern
// picked in Tinkercad is the same PATTERN number on the real sign.
// Wiring: ATtiny85 pin 5 (PB0) -> 330 ohm resistor -> strip DIN
// Note: unlike the FastLED sketch, this one has no 450 mA power limit.

#include <Adafruit_NeoPixel.h>

// ===== Change these for each sign =====
#define NUM_LEDS    20    // how many LEDs on the strip
#define PATTERN     4     // which pattern to run:
                          //   1 = solid          6 = color cycle (whole panel)
                          //   2 = rainbow slide  7 = sweep (wipe left to right)
                          //   3 = chase          8 = two-color split
                          //   4 = alternate      9 = twinkle
                          //   5 = breathe       10 = flicker (candle / fire)
#define RED         255   // main color, 0 to 255 each (patterns 1, 3, 4, 5, 7, 8, 9)
#define GREEN       0
#define BLUE        0
#define RED2        0     // second color (pattern 8)
#define GREEN2      0
#define BLUE2       255
#define FIRST_GROUP 10    // patterns 4 and 8: LEDs in the first group (the rest are the second)
#define FLASH_MS    500   // pattern 4: milliseconds each group stays on
#define BRIGHTNESS  200   // 0 to 255

// ===== Leave these alone =====
#define DATA_PIN    0     // ATtiny85: PB0 = physical pin 5 (use 6 on an Uno)

Adafruit_NeoPixel strip(NUM_LEDS, DATA_PIN, NEO_GRB + NEO_KHZ800);
uint32_t color;           // main color
uint32_t color2;          // second color
uint8_t hue = 0;          // color wheel position for patterns 2 and 6
uint8_t step = 0;         // position in the fade for pattern 5

// Function list (so the compiler knows them before they are used)
void solidColor();
void rainbow();
void chase();
void alternate();
void breathe();
void colorCycle();
void sweep();
void split();
void twinkle();
void flicker();
void setRange(int first, int last, uint32_t c);
uint32_t wheel(uint8_t pos);

void setup() {
  strip.begin();
  strip.setBrightness(BRIGHTNESS);
  color = strip.Color(RED, GREEN, BLUE);
  color2 = strip.Color(RED2, GREEN2, BLUE2);
  strip.show();           // start with all LEDs off
}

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

// Set LEDs first..last to one color
void setRange(int first, int last, uint32_t c) {
  for (int i = first; i <= last; i++) {
    strip.setPixelColor(i, c);
  }
}

// Pattern 1: every LED the same color
void solidColor() {
  setRange(0, NUM_LEDS - 1, color);
  strip.show();
  delay(100);
}

// Pattern 2: a rainbow that slides along the strip
void rainbow() {
  for (int i = 0; i < NUM_LEDS; i++) {
    strip.setPixelColor(i, wheel(hue + i * 10));  // 10 = color change from one LED to the next
  }
  strip.show();
  hue = hue + 1;                                   // bigger number = faster slide
  delay(20);
}

// Pattern 3: one dot runs down the strip
void chase() {
  for (int i = 0; i < NUM_LEDS; i++) {
    strip.clear();                // turn everything off
    strip.setPixelColor(i, color);
    strip.show();
    delay(50);                    // smaller number = faster dot
  }
}

// Pattern 4: first group on, then second group on, back and forth
void alternate() {
  strip.clear();
  setRange(0, FIRST_GROUP - 1, color);              // first group on
  strip.show();
  delay(FLASH_MS);

  strip.clear();
  setRange(FIRST_GROUP, NUM_LEDS - 1, color);       // second group on
  strip.show();
  delay(FLASH_MS);
}

// Pattern 5: the whole sign fades up and down
void breathe() {
  uint8_t level;
  if (step < 128) level = step * 2;          // fading up
  else            level = (255 - step) * 2;  // fading down
  uint32_t c = strip.Color(RED * (long)level / 255, GREEN * (long)level / 255, BLUE * (long)level / 255);
  setRange(0, NUM_LEDS - 1, c);
  strip.show();
  step = step + 1;
  delay(12);              // bigger number = slower breath (12 = about 3 seconds)
}

// Pattern 6: the whole sign drifts slowly through the rainbow
void colorCycle() {
  setRange(0, NUM_LEDS - 1, wheel(hue));
  strip.show();
  hue = hue + 1;
  delay(40);              // bigger number = slower (40 = about 10 seconds per cycle)
}

// Pattern 7: light wipes across, holds, then clears
void sweep() {
  for (int i = 0; i < NUM_LEDS; i++) {
    strip.setPixelColor(i, color);
    strip.show();
    delay(60);            // smaller number = faster wipe
  }
  delay(1000);            // hold fully lit
  strip.clear();
  strip.show();
  delay(400);             // dark pause before the next wipe
}

// Pattern 8: first group one color, second group another
void split() {
  setRange(0, FIRST_GROUP - 1, color);
  setRange(FIRST_GROUP, NUM_LEDS - 1, color2);
  strip.show();
  delay(100);
}

// Pattern 9: main color with random white sparkles
void twinkle() {
  setRange(0, NUM_LEDS - 1, color);
  strip.setPixelColor(random(NUM_LEDS), strip.Color(255, 255, 255));  // one random sparkle
  strip.show();
  delay(80);              // smaller number = busier sparkle
}

// Pattern 10: warm, random flicker like a candle or fire
void flicker() {
  for (int i = 0; i < NUM_LEDS; i++) {
    uint8_t r = random(120, 256);               // random brightness for each LED
    strip.setPixelColor(i, strip.Color(r, r / 3, 0));  // orange-red
  }
  strip.show();
  delay(random(50, 120));                       // random timing looks more natural
}

// Turn a number 0-255 into a rainbow color (red -> green -> blue -> red)
uint32_t wheel(uint8_t pos) {
  if (pos < 85) {
    return strip.Color(255 - pos * 3, pos * 3, 0);
  }
  if (pos < 170) {
    pos = pos - 85;
    return strip.Color(0, 255 - pos * 3, pos * 3);
  }
  pos = pos - 170;
  return strip.Color(pos * 3, 0, 255 - pos * 3);
}

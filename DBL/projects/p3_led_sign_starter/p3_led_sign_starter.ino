// P3 LED Sign - starter sketch
// Chip: ATtiny85 at 8 MHz (internal)    LEDs: WS2812E strip on 5V USB power
// Wiring: ATtiny85 pin 5 (PB0) -> 330 ohm resistor -> strip DIN

#include <FastLED.h>

// ===== Change these for your sign =====
#define NUM_LEDS    20    // how many LEDs on your strip (60 or fewer)
#define BRIGHTNESS  60    // 0 to 255. Keep it low: USB can't power full brightness
#define PATTERN     2     // 1 = solid color, 2 = rainbow, 3 = chase

// ===== Leave these alone =====
#define DATA_PIN    0     // PB0 = physical pin 5

CRGB leds[NUM_LEDS];      // one color for each LED
uint8_t hue = 0;          // starting color for the rainbow

void setup() {
  FastLED.addLeds<WS2812, DATA_PIN, GRB>(leds, NUM_LEDS);  // WS2812E uses WS2812 timing
  FastLED.setBrightness(BRIGHTNESS);
  FastLED.setMaxPowerInVoltsAndMilliamps(5, 450);          // stay under the USB limit
}

void loop() {
  if (PATTERN == 1) solidColor();
  if (PATTERN == 2) rainbow();
  if (PATTERN == 3) chase();
}

// Pattern 1: every LED the same color
void solidColor() {
  fill_solid(leds, NUM_LEDS, CRGB::Purple);  // try CRGB::Red or CRGB(255, 80, 0)
  FastLED.show();
  delay(100);
}

// Pattern 2: a rainbow that slides along the strip
void rainbow() {
  fill_rainbow(leds, NUM_LEDS, hue, 10);     // 10 = color change from one LED to the next
  FastLED.show();
  hue = hue + 1;                             // bigger number = faster slide
  delay(20);
}

// Pattern 3: one dot runs down the strip
void chase() {
  for (int i = 0; i < NUM_LEDS; i++) {
    fill_solid(leds, NUM_LEDS, CRGB::Black); // turn everything off
    leds[i] = CRGB::Blue;                    // light one LED
    FastLED.show();
    delay(50);                               // smaller number = faster dot
  }
}

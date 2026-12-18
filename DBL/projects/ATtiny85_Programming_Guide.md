# Programming an ATtiny85 with a USB ISP Programmer (Arduino IDE)

Works with FabISP, USBtinyISP, SparkFun Tiny AVR Programmer, and similar USBtiny-based programmers. USBasp notes included where they differ.

---

## 1. Install ATTinyCore (one time)

1. **File → Preferences → Additional Boards Manager URLs**, add:
   ```
   http://drazzy.com/package_drazzy.com_index.json
   ```
2. **Tools → Board → Boards Manager**, search **ATTinyCore** (by Spence Konde), and install it.

## 2. Install the USB driver with Zadig (Windows only, one time per PC)

Zadig is a free Windows tool (zadig.akeo.ie) that binds a USB device to the libusb driver that avrdude needs. Mac and Linux don't need this step.

1. Plug in the programmer and run Zadig.
2. If the programmer isn't listed, choose **Options → List All Devices**.
3. Select the programmer in the dropdown. A FabISP shows up as **FabISP**; others show as "USBtiny" or "USBasp".
   - Check that the USB ID reads **1781 0C9F** (the USBtiny ID).
   - **Don't select the wrong device.** Replacing the driver on a keyboard, mouse, network adapter, etc. will break it.
4. Set the target driver to **libusb-win32** and click **Install / Replace Driver**.
5. Unplug the programmer, plug it back in, and restart Arduino IDE.

If uploads report "Could not find USBtiny device", run Zadig again and try **libusbK**.

## 3. Wiring (skip if your programmer has a DIP socket)

| Programmer | ATtiny85 pin |
|---|---|
| MOSI | 5 (PB0) |
| MISO | 6 (PB1) |
| SCK | 7 (PB2) |
| RESET | 1 (PB5) |
| VCC | 8 |
| GND | 4 |

Pin 1 is next to the dot or notch.

> Many FabISP builds **don't supply power** to the target. Check for about 5 V between pins 8 and 4. If it isn't there, power the chip from another source and keep the grounds connected.

## 4. Tools menu settings

| Setting | Value |
|---|---|
| Board | ATTinyCore → **ATtiny25/45/85 (No bootloader)** |
| Chip | ATtiny85 |
| Clock Source | **8 MHz (internal)** |
| Programmer | **USBtinyISP (ATTinyCore) SLOW, for new or 1 MHz parts** (for a new chip) |
| Port | Doesn't matter; ISP doesn't use a COM port |

USBasp users: choose **USBasp (ATTinyCore)** as the programmer.

## 5. Burn Bootloader (once per new chip)

**Tools → Burn Bootloader**

The "No bootloader" board doesn't actually install a bootloader. This step just sets the fuses for the clock you selected. If you skip it, the chip stays at its factory 1 MHz and `delay()` and timing will run 8× slow.

> **A new ATtiny85 runs at 1 MHz, so use the SLOW programmer for this step.** FAST is too fast for a 1 MHz chip and fails with `initialization failed, rc=-1`.

## 6. Switch to FAST and upload

1. Once the bootloader is burned (the chip now runs at 8 MHz), switch the programmer to **USBtinyISP (ATTinyCore) FAST, for parts running >=2 MHz** for quicker uploads.
2. Upload with **Sketch → Upload Using Programmer** (Ctrl+Shift+U).

**Quick test:** load Blink, change `LED_BUILTIN` to `0`, and wire an LED plus a resistor to PB0 (physical pin 5).

In code, use PB numbers (0–5), not physical pin numbers.

---

## Troubleshooting

| Error | Cause / Fix |
|---|---|
| `Could not find USBtiny device` / `cannot find USB device` | Driver problem. Redo Zadig and try libusbK. |
| `initialization failed, rc=-1` | The programmer was found but the chip didn't answer. Use the **SLOW** programmer on new chips, then check power, orientation, and wiring. |
| `Device signature = 0x000000` or `0xFFFFFF` | Wiring, power, or a chip in backwards. Check pins 1, 4, and 8 first. MOSI and MISO are often swapped. |
| Programming fails with circuitry attached | Loads on PB0–PB2 (pins 5–7) can interfere. Disconnect them while programming. |
| USBasp `cannot set sck period` | A harmless warning. If uploads actually fail, the firmware is old: jumper the slow-clock pins (JP3) or update the firmware. |
| Timing is 8× slow | The bootloader was never burned. Run Burn Bootloader (on SLOW). |

## Workflow summary for each new chip

1. Programmer → **SLOW**
2. **Burn Bootloader**
3. Programmer → **FAST**
4. **Upload Using Programmer** (Ctrl+Shift+U)

> **Digispark boards** (an ATtiny85 with a built-in USB plug) are different. They use the Micronucleus bootloader and their own board package, and you plug them in only when the IDE prompts you.

# Rotary wheel firmware

`encoder_keyboard/encoder_keyboard.ino` runs on the Seeed Studio XIAO ESP32-S3 behind the wheel. The board shows up as a USB keyboard: each click clockwise types Right Arrow, anticlockwise Left Arrow. The iPad needs no setup for it.

## Wiring

| Encoder | XIAO |
| ------- | ---- |
| CLK     | D0   |
| DT      | D1   |
| +       | 3V3  |
| GND     | GND  |

Use 3V3, never 5V: the XIAO's pins don't take 5 V. On encoder boards like the KY-040, `+` feeds the board's own pull-up resistors; left unconnected, those resistors link CLK and DT and the clicks can be misread. A bare encoder without a `+` pin works too, on the XIAO's internal pull-ups. `SW` (the push button) stays unconnected.

The XIAO plugs into the iPad's USB-C port through a hub with charging pass-through.

## Upload

**Arduino IDE:**

1. In the IDE's settings, under **Additional boards manager URLs**, add `https://espressif.github.io/arduino-esp32/package_esp32_index.json`.
2. Install **esp32 by Espressif Systems** in the Boards Manager (tested with 3.3.11).
3. Select the board **XIAO_ESP32S3**, then in the Tools menu set:
   - **USB Mode:** USB-OTG (TinyUSB)
   - **USB CDC On Boot:** Disabled
   - **Upload Mode:** USB-OTG CDC (TinyUSB)
4. Open the sketch and click Upload.

**arduino-cli:**

```sh
arduino-cli core install esp32:esp32 \
  --additional-urls https://espressif.github.io/arduino-esp32/package_esp32_index.json
arduino-cli board list   # find the port, for example /dev/cu.usbmodem1101
arduino-cli compile --upload -p <port> \
  --fqbn esp32:esp32:XIAO_ESP32S3:USBMode=default,CDCOnBoot=cdc,UploadMode=cdc \
  firmware/encoder_keyboard
```

(`CDCOnBoot=cdc` means Disabled on this board.)

The first time a board is used, the upload may not find it. In that case, hold **BOOT** while plugging in the USB cable, then upload again. After that, uploads work without the buttons.

## Check

Plug the XIAO into a Mac and click into any text field. Each click of the wheel should move the cursor one character left or right. If the wheel moves the wrong way once mounted, set `REVERSE = true` at the top of the sketch and upload again.

// Rotary wheel for the Patagonia viewer, on a Seeed Studio XIAO ESP32-S3.
//
// The board appears to the iPad as a USB keyboard. Each click of the wheel
// types one arrow key, and the web app listens for those keys:
//   clockwise      -> Right Arrow -> next item
//   anticlockwise  -> Left Arrow  -> previous item
// Safari on iPad can't read MIDI or raw USB, but it does pass keyboard keys
// to web pages, which is why the wheel pretends to be a keyboard.
//
// Wiring: CLK -> D0, DT -> D1, GND -> GND. The + and SW pins stay unconnected:
// the pins use the XIAO's internal pull-ups. Board settings: see README.md.

#include "USB.h"
#include "USBHIDKeyboard.h"

#if ARDUINO_USB_CDC_ON_BOOT
#error "Set USB CDC On Boot to Disabled, or the USB power setting is ignored"
#endif

const bool REVERSE = false;  // true if the wheel moves the wrong way once mounted

const int PIN_A = D0;  // encoder CLK
const int PIN_B = D1;  // encoder DT

USBHIDKeyboard Keyboard;
USBCDC USBSerial;  // not used by the sketch; lets new code upload without pressing BOOT/RESET

// ---- Encoder decoder -------------------------------------------------------
//
// Full-step state machine (after Ben Buxton's rotary decoder). A click only
// counts once the pins have gone through the whole sequence (A then B for
// clockwise, B then A for anticlockwise) and come back to rest, so contact
// bounce and wobbling between clicks never produce a false click.
// The input is (A << 1) | B; both pins rest high.

enum : uint8_t { R_START, R_CW_FINAL, R_CW_BEGIN, R_CW_NEXT, R_CCW_BEGIN, R_CCW_FINAL, R_CCW_NEXT };
const uint8_t DIR_CW = 0x10;
const uint8_t DIR_CCW = 0x20;
const uint8_t TRANSITION[7][4] = {
    {R_START, R_CW_BEGIN, R_CCW_BEGIN, R_START},            // R_START
    {R_CW_NEXT, R_START, R_CW_FINAL, R_START | DIR_CW},     // R_CW_FINAL
    {R_CW_NEXT, R_CW_BEGIN, R_START, R_START},              // R_CW_BEGIN
    {R_CW_NEXT, R_CW_BEGIN, R_CW_FINAL, R_START},           // R_CW_NEXT
    {R_CCW_NEXT, R_START, R_CCW_BEGIN, R_START},            // R_CCW_BEGIN
    {R_CCW_NEXT, R_CCW_FINAL, R_START, R_START | DIR_CCW},  // R_CCW_FINAL
    {R_CCW_NEXT, R_CCW_FINAL, R_CCW_BEGIN, R_START},        // R_CCW_NEXT
};

// Shared between the interrupt and loop(), hence volatile.
volatile uint8_t decoderState = R_START;
volatile uint8_t lastPins = 0b11;
volatile long position = 0;  // clicks, + is clockwise

// Runs on every change of either encoder pin.
void IRAM_ATTR onEdge() {
  uint8_t pins = (digitalRead(PIN_A) << 1) | digitalRead(PIN_B);
  if (pins == lastPins) return;  // the pin bounced back before it was read
  lastPins = pins;
  decoderState = TRANSITION[decoderState & 0x0F][pins];
  if (decoderState & DIR_CW) {
    position++;
  } else if (decoderState & DIR_CCW) {
    position--;
  }
}

// ---- Main program ----------------------------------------------------------

long sentPosition = 0;  // clicks already turned into key presses

void setup() {
  pinMode(PIN_A, INPUT_PULLUP);
  pinMode(PIN_B, INPUT_PULLUP);
  lastPins = (digitalRead(PIN_A) << 1) | digitalRead(PIN_B);
  attachInterrupt(digitalPinToInterrupt(PIN_A), onEdge, CHANGE);
  attachInterrupt(digitalPinToInterrupt(PIN_B), onEdge, CHANGE);

  // The core asks for 500 mA by default; an iPad may refuse that.
  USB.usbPower(100);
  Keyboard.begin();
  USBSerial.begin();
  USB.begin();
}

void loop() {
  // One key press per click, even if several clicks arrived since the last loop.
  while (sentPosition != position) {
    bool clockwise = position > sentPosition;
    sentPosition += clockwise ? 1 : -1;
    Keyboard.write(clockwise != REVERSE ? KEY_RIGHT_ARROW : KEY_LEFT_ARROW);  // press and release
  }
}

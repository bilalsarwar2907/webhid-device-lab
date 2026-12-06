# WebHID Device Lab

![CI](https://github.com/bilalsarwar2907/webhid-device-lab/actions/workflows/ci.yml/badge.svg)

I built this project to learn how WebHID works and how a browser can communicate with hardware devices. The app connects to a Logitech receiver, sends simple commands, and shows the responses in real time.HID++ is the language Logitech devices use to communicate. In this project, I send a message to the receiver and display the reply in the browser.

<!-- GIF goes here later -->

## What it does

- **Connect device**: opens Chrome's HID picker
- **Device info**: name, vendor ID and product ID in hex (e.g. `0x046D` / `0xC548`)
- **Send and receive**: sends a HID++ question to a Logitech receiver and shows the answer live

## Tested with real hardware

Logitech MX Master 3S + keyboard on a Logi Bolt receiver.

    Sent:     10 FF 81 02 00 00 00   → "how many devices are connected?"
    Answer:   10 FF 81 02 00 02 00   → 2 devices

At first, I got a NotAllowedError when sending messages to the receiver. After checking the browser console, I discovered that Chrome showed two similar "USB Receiver" devices and my code was selecting the wrong one. I wrote a test for the problem, updated the code to choose the correct receiver, and the communication started working.

## How it's built

- Vue 3 + TypeScript + Vite
- Tests first (TDD) with Vitest, using a fake device, so no hardware is needed in tests
- GitHub Actions runs the type check, tests and build on every push

## Run it

```bash
npm install
npm run dev          # open in Chrome or Edge
npx vitest run       # run the tests
```

Browsers block normal keyboard and mouse input in WebHID for security.
Vendor channels (like Logitech's HID++) are allowed.

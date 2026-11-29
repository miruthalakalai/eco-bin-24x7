# EcoBin – Smart Waste Management System

**Less Waste. Smarter Monitoring. Cleaner Environment.**

EcoBin is an IoT-based smart dustbin monitoring web application designed for ultrasonic sensor (HC-SR04) waste-level tracking, automated alerts, and collection staff coordination.

---

## Demo Mode Notice

EcoBin runs out of the box in **DEMO MODE** with persistent `localStorage` sample readings, clearly labeled with `DEMO` / `DEMO DATA` badges. No live hardware connectivity is claimed until you connect your Arduino/ESP32 and Firebase project.

### Demo Login Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@ecobin.io` | `admin123` |
| **Collection Staff** | `staff@ecobin.io` | `staff123` |

*(You can also register new Admin or Collection Staff accounts directly from the **Create Account** tab, or use the 1-click Demo Dashboard buttons.)*

---

## Quick Start

1. **Unzip** `ecobin.zip` to any folder.
2. Open `index.html` directly in your browser **or** serve locally:
   ```bash
   npx serve .
   # or
   python -m http.server 8080
   ```
3. Visit `http://localhost:8080` in your browser.

---

## Ultrasonic Sensor Formula (`js/sensor.js`)

The ultrasonic sensor measures the distance $D$ (in cm) from the bin lid to the waste surface, given an empty bin height $H$ (in cm):

```text
Fill Percentage = ((Empty Bin Height - Measured Distance) / Empty Bin Height) × 100
```

Results are clamped between `0%` and `100%`. Missing or invalid readings safely display **Sensor Offline** or **Sensor Error**.

### Status Thresholds
- **0–49%**: Normal (Green)
- **50–79%**: Nearly Full (Yellow)
- **80–99%**: Full (Orange)
- **100%**: Overflow (Red)

---

## Hardware & Firebase Integration

The sensor logic (`js/sensor.js`) and Firebase adapter (`js/firebase-config.js`) are isolated from the UI so live hardware can be connected cleanly:

1. Flash `hardware/esp32_ecobin_hcsr04.ino` to an **ESP32** (or Arduino Uno + Wi-Fi module) wired to an **HC-SR04** ultrasonic sensor (`TRIG -> GPIO 5`, `ECHO -> GPIO 18`).
2. Create a **Firebase** project and enable **Email/Password Authentication** + **Realtime Database**.
3. Add your Firebase credentials in `js/firebase-config.js`, set `DEMO_MODE: false`, and include the Firebase JS SDK scripts in `index.html`.

---

## Project Structure

```text
ecobin/
├── index.html                        # Root entry point
├── css/
│   └── styles.css                    # Responsive green/white/grey UI theme
├── js/
│   ├── sensor.js                     # Ultrasonic calculation & status validation
│   ├── firebase-config.js            # Prepared Firebase Auth & RTDB adapter
│   ├── data.js                       # Persistent demo store & auto-alerts
│   ├── auth.js                       # Role-based login, register & guards
│   ├── components.js                 # SVG bin gauges, charts, zone map, modals
│   ├── landing.js                    # Landing page & authentication views
│   ├── admin.js                      # Admin dashboard (9 modules + profile)
│   ├── staff.js                      # Collection staff dashboard
│   └── app.js                        # Hash router, clock & demo stream
├── assets/
│   └── smart-dustbin.svg             # Smart dustbin hero illustration
├── hardware/
│   └── esp32_ecobin_hcsr04.ino       # ESP32 + HC-SR04 sample firmware
└── README.md
```

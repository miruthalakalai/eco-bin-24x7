# ♻️ EcoBin – Smart Waste Management System

### Less Waste. Smarter Monitoring. Cleaner Environment.

<p align="center">
  <strong>Making Waste Management Smarter Through IoT Technology</strong>
</p>

---

## 🌍 About the Project

**EcoBin** is an IoT-based Smart Waste Management System designed to monitor dustbin fill levels, generate automated alerts, and improve waste collection coordination.

The system uses an ultrasonic sensor concept to measure the distance between the bin lid and the waste surface. Based on the measured distance, it calculates the waste fill percentage and displays the bin status through a web-based dashboard.

EcoBin provides separate dashboards for administrators and collection staff, making waste monitoring and collection management more organized and efficient.

## 🎯 Problem Statement

Traditional waste management systems often face challenges such as:

- Overflowing dustbins.
- Delayed waste collection.
- Lack of real-time waste-level monitoring.
- Inefficient collection coordination.
- Difficulty identifying bins that require immediate attention.

**EcoBin aims to address these challenges through smart monitoring and automated alert mechanisms.**

## ✨ Key Features

### 📊 Admin Dashboard
- Monitor waste bin status.
- View waste-level statistics.
- Track bin locations and zones.
- Manage collection staff.
- Monitor alerts and notifications.
- Manage system activities and user profiles.

### 🚛 Collection Staff Dashboard
- View assigned collection activities.
- Monitor bin fill levels.
- Identify bins requiring collection.
- Track collection-related updates.
- Manage collection tasks.

### 📡 Smart Sensor Monitoring
- HC-SR04 ultrasonic sensor integration concept.
- Distance-based waste-level measurement.
- Automatic fill percentage calculation.
- Bin status identification.
- Sensor error and offline handling.

### 🚨 Automated Alerts

EcoBin identifies waste levels using the following thresholds:

| Fill Percentage | Status | Indicator |
|---|---|---|
| 0–49% | Normal | 🟢 Green |
| 50–79% | Nearly Full | 🟡 Yellow |
| 80–99% | Full | 🟠 Orange |
| 100% | Overflow | 🔴 Red |

### 📈 Additional Features
- Interactive dashboard.
- SVG-based smart dustbin visualizations.
- Waste-level gauges.
- Charts and statistics.
- Zone map interface.
- Responsive user interface.
- Demo data streaming.
- Role-based dashboard navigation.

## 🧮 Waste-Level Calculation

EcoBin calculates the fill percentage using the following formula:

**Fill Percentage = ((H − D) / H) × 100**

Where:

- **H** = Empty bin height in centimetres.
- **D** = Measured distance between the bin lid and waste surface.

The calculated result is restricted between 0% and 100%.

Missing or invalid sensor readings are displayed as Sensor Offline or Sensor Error.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application functionality |
| ESP32 | Microcontroller for sensor integration |
| HC-SR04 | Ultrasonic distance measurement |
| Firebase | Planned real-time database and authentication integration |
| SVG | Smart dustbin illustrations and visualizations |
| LocalStorage | Demo data persistence |

## 🔌 Hardware Components

- ESP32 development board.
- HC-SR04 ultrasonic sensor.
- Connecting jumper wires.
- Smart dustbin setup.

### Sensor Pin Configuration

| HC-SR04 Pin | ESP32 Connection |
|---|---|
| TRIG | GPIO 5 |
| ECHO | GPIO 18 |
| VCC | 5V |
| GND | GND |

**Important:** Use an appropriate voltage divider or level shifter on the HC-SR04 ECHO line because ESP32 GPIO pins are not 5V tolerant.

## 👤 Demo Login Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@ecobin.io | admin123 |
| Collection Staff | staff@ecobin.io | staff123 |

The application also provides account registration and demo dashboard access.

## 🚀 Demo Mode

EcoBin currently runs in **DEMO MODE** with sample sensor readings stored in browser LocalStorage.

- Demo data is displayed using DEMO / DEMO DATA labels.
- Dashboard modules can be explored without physical hardware.
- Sensor and Firebase integration modules are separated from the user interface.

**Note:** Live hardware connectivity and Firebase services are not active by default. They require separate configuration.

## 📂 Project Structure

```text
ecobin/
│
├── index.html
│
├── css/
│   └── styles.css
│
├── js/
│   ├── sensor.js
│   ├── firebase-config.js
│   ├── data.js
│   ├── auth.js
│   ├── components.js
│   ├── landing.js
│   ├── admin.js
│   ├── staff.js
│   └── app.js
│
├── assets/
│   └── smart-dustbin.svg
│
├── hardware/
│   └── esp32_ecobin_hcsr04.ino
│
└── README.md
```

## 💻 How to Run the Project

### Method 1: Open Directly

1. Download or clone the repository.
2. Extract `ecobin.zip`.
3. Open the project folder.
4. Open `index.html` in your browser.


## 🚀 Live Demo

**Explore the FarmConnect Website:**

👉https://trashbin-24x7.netlify.app/ 


## 🔥 Firebase Integration Setup

To enable live Firebase functionality:

1. Create a Firebase project.
2. Enable Email/Password Authentication.
3. Create a Firebase Realtime Database.
4. Configure Firebase credentials in `js/firebase-config.js`.
5. Include the Firebase JavaScript SDK scripts in `index.html`.
6. Set `DEMO_MODE: false`.
7. Configure and connect the ESP32 sensor hardware.


## 🔮 Future Enhancements

- Real-time IoT sensor connectivity.
- Live Firebase data synchronization.
- GPS-based smart bin tracking.
- AI-based waste collection prediction.
- Optimized collection routes.
- Mobile application for collection staff.
- Advanced waste management analytics.

## 🌱 Project Impact

EcoBin aims to contribute towards:

- Cleaner and healthier communities.
- Reduced waste overflow.
- Efficient waste collection.
- Smart city development.
- Environmentally responsible waste management.

**SDG Alignment:**
- SDG 11 – Sustainable Cities and Communities.
- SDG 12 – Responsible Consumption and Production.

## 👩‍💻 Project Information

| Detail | Information |
|---|---|
| Project Name | EcoBin |
| Category | IoT / Web Development |
| Project Type | Smart Waste Management System |
| Domain | Internet of Things |
| Hardware | ESP32 + HC-SR04 |
| Application | Web-Based Dashboard |
| Mode | Demo Mode |

---

<p align="center">
  <strong>♻️ EcoBin – Less Waste. Smarter Monitoring. Cleaner Environment.</strong>
</p>

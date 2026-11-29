/*
 * EcoBin Smart Dustbin - ESP32 + HC-SR04 Ultrasonic Sensor Sketch
 * ----------------------------------------------------------------
 * Hardware:
 *   - ESP32 Dev Board (or Arduino Uno + ESP8266 Wi-Fi module)
 *   - HC-SR04 Ultrasonic Distance Sensor
 *       VCC -> 5V (or VIN)
 *       GND -> GND
 *       TRIG -> GPIO 5
 *       ECHO -> GPIO 18 (use voltage divider 5V -> 3.3V on ESP32)
 *
 * Sends measured distance (cm) to Firebase Realtime Database:
 *   PUT https://<your-project>.firebaseio.com/dustbins/EB001.json
 */

#include <WiFi.h>
#include <HTTPClient.h>

const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";
const char* FIREBASE_URL = "https://your-ecobin-project-default-rtdb.firebaseio.com/dustbins/EB001.json";

const int TRIG_PIN = 5;
const int ECHO_PIN = 18;
const float EMPTY_BIN_HEIGHT_CM = 40.0;

float measureDistanceCm() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);

  long duration = pulseIn(ECHO_PIN, HIGH, 30000); // 30ms timeout
  if (duration == 0) {
    return -1.0; // Sensor Offline / Timeout
  }
  return (duration * 0.0343) / 2.0;
}

void setup() {
  Serial.begin(115200);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected!");
}

void loop() {
  float distanceCm = measureDistanceCm();
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(FIREBASE_URL);
    http.addHeader("Content-Type", "application/json");

    String payload;
    if (distanceCm < 0) {
      payload = "{\"id\":\"EB001\",\"isOnline\":false,\"distanceCm\":null}";
    } else {
      payload = "{\"id\":\"EB001\",\"isOnline\":true,\"emptyHeightCm\":" +
                String(EMPTY_BIN_HEIGHT_CM, 1) + ",\"distanceCm\":" +
                String(distanceCm, 1) + "}";
    }

    int code = http.PUT(payload);
    Serial.printf("Distance: %.1f cm | HTTP: %d\n", distanceCm, code);
    http.end();
  }
  delay(5000); // Send reading every 5 seconds
}

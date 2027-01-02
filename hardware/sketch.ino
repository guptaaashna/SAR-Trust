
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <time.h>
#include <Crypto.h>
#include <SHA256.h>
#include <esp_system.h>
#include "esp_sntp.h"
#include "certificate.h"

#define TRIG 5
#define ECHO 18
#define BUTTON 4

const float SENSOR_HEIGHT = 4.0f;
const float MIN_DISTANCE = 2.0f;
const float MAX_DISTANCE = 400.0f;

const unsigned long PUBLISH_INTERVAL = 1000;
const unsigned long RECONNECT_INTERVAL = 5000;
const unsigned long WIFI_INTERVAL = 15000;
const unsigned long DEBOUNCE_INTERVAL = 50;

const bool TEST_RECONNECTION = false;
const unsigned long TEST_DELAY = 30000;

WiFiClientSecure espClient;
PubSubClient mqtt(espClient);

const char* broker = "broker.hivemq.com";
const char* topic = "sartrust/demo/484288110581790721/telemetry";

const char* demoKey = "YOUR_DEMO_KEY_HERE";

unsigned char key[32];

enum SimulationMode {
  NORMAL_MODE,
  STUCK_MODE,
  SPIKE_MODE
};

SimulationMode mode = NORMAL_MODE;

float lastLevel = 0.0f;

bool initialized = false;
bool securityReady = false;
bool lastButton = HIGH;
bool stableButton = HIGH;
bool wifiWasConnected = false;
bool clockAnnounced = false;
bool testCompleted = false;
bool connectedOnce = false;

unsigned long lastDebounceTime = 0;
unsigned long lastPublish = 0;
unsigned long lastReconnect = 0;
unsigned long lastWiFiAttempt = 0;
unsigned long firstConnectionTime = 0;

String clientId;

// Clock validation

bool validClock() {
  return time(nullptr) > 1700000000;
}

// Nonce generation

String generateNonce() {
  char nonce[33];

  for (int i = 0; i < 4; i++) {
    snprintf(
      nonce + i * 8,
      9,
      "%08lx",
      (unsigned long)esp_random()
    );
  }

  return String(nonce);
}

// HMAC-SHA256 authentication

String generateSignature(const String& message) {
  SHA256 sha256;
  unsigned char result[32];

  sha256.resetHMAC(key, sizeof(key));

  sha256.update(
    message.c_str(),
    message.length()
  );

  sha256.finalizeHMAC(
    key,
    sizeof(key),
    result,
    sizeof(result)
  );

  char hex[65];

  for (int i = 0; i < 32; i++) {
    snprintf(hex + i * 2, 3, "%02x", result[i]);
  }

  return String(hex);
}

// WiFi management

void maintainWiFi() {
  unsigned long now = millis();

  if (WiFi.status() == WL_CONNECTED) {

    if (!wifiWasConnected) {
      wifiWasConnected = true;
      clockAnnounced = false;

      Serial.println("WiFi Connected!");
      Serial.println(WiFi.localIP());

configTime(
  0, 0,
  "pool.ntp.org",
  "time.google.com"
);

sntp_set_sync_interval(15000);

      Serial.println("Synchronizing UTC clock...");
    }

    if (validClock() && !clockAnnounced) {
      clockAnnounced = true;

      Serial.print("UTC timestamp: ");
      Serial.println((unsigned long)time(nullptr));
    }

    return;
  }

  if (wifiWasConnected) {
    wifiWasConnected = false;

    mqtt.disconnect();
    espClient.stop();

    Serial.println("WiFi Disconnected");
  }

  if (now - lastWiFiAttempt >= WIFI_INTERVAL) {
    lastWiFiAttempt = now;

    Serial.println("Retrying WiFi...");
    WiFi.reconnect();
  }
}

// Secure MQTT management

void maintainMQTT() {

  if (WiFi.status() != WL_CONNECTED ||
      !validClock()) {
    return;
  }

  if (mqtt.connected()) {
    mqtt.loop();
    return;
  }

  unsigned long now = millis();

  if (now - lastReconnect < RECONNECT_INTERVAL) {
    return;
  }

  lastReconnect = now;

  espClient.stop();

  Serial.println("Connecting to Secure MQTT...");

  if (mqtt.connect(clientId.c_str())) {

    Serial.println("Secure MQTT Connected!");

    if (!connectedOnce) {
      connectedOnce = true;
      firstConnectionTime = millis();
    }

  } else {

    Serial.print("MQTT Error: ");
    Serial.println(mqtt.state());

    char errorBuffer[256] = {0};

    int tlsError = espClient.lastError(
      errorBuffer,
      sizeof(errorBuffer)
    );

    Serial.print("TLS Error: ");
    Serial.println(tlsError);
    Serial.println(errorBuffer);

    espClient.stop();
  }

  lastReconnect = millis();
}

// Debounced button handling

void handleButton() {

  bool currentButton = digitalRead(BUTTON);

  if (currentButton != lastButton) {
    lastDebounceTime = millis();
  }

  if (millis() - lastDebounceTime >= DEBOUNCE_INTERVAL) {

    if (currentButton != stableButton) {

      stableButton = currentButton;

      if (stableButton == LOW) {

        mode = static_cast<SimulationMode>(
          (static_cast<int>(mode) + 1) % 3
        );

        switch (mode) {

          case NORMAL_MODE:
            Serial.println("MODE: NORMAL");
            break;

          case STUCK_MODE:
            Serial.println("MODE: STUCK SENSOR");
            break;

          case SPIKE_MODE:
            Serial.println("MODE: SPIKE ANOMALY");
            break;
        }
      }
    }
  }

  lastButton = currentButton;
}

// Ultrasonic measurement

float measureDistance() {

  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);

  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);

  digitalWrite(TRIG, LOW);

  unsigned long duration = pulseIn(
    ECHO, HIGH, 30000
  );

  if (duration == 0) {
    return -1.0f;
  }

  return duration / 58.8f;
}

// Hardware range validation

bool isValidReading(float distance) {

  return distance >= MIN_DISTANCE &&
         distance <= MAX_DISTANCE;
}

// Python-compatible decimal formatting

String formatLevel(float level) {

  String value = String(level, 2);

  if (value.endsWith("0")) {
    value.remove(value.length() - 1);
  }

  return value;
}

// Sensor sampling and signed telemetry

void publishTelemetry() {

  float distance = measureDistance();

  String status;
  String reportedLevel;

  Serial.print("Distance (cm): ");
  Serial.println(distance, 2);

  if (!isValidReading(distance)) {

    status = "SENSOR_FAILURE";
    reportedLevel = "null";

    Serial.println("Invalid sensor measurement");

  } else {

    float waterLevel = max(
      0.0f,
      SENSOR_HEIGHT - distance / 100.0f
    );

    switch (mode) {

      case NORMAL_MODE:

        lastLevel = waterLevel;
        initialized = true;

        status = "NORMAL";
        reportedLevel = formatLevel(waterLevel);

        break;

      case STUCK_MODE:

        if (!initialized) {
          lastLevel = waterLevel;
          initialized = true;
        }

        status = "STUCK_SENSOR";
        reportedLevel = formatLevel(lastLevel);

        break;

      case SPIKE_MODE: {

        float spikeLevel = min(
          SENSOR_HEIGHT,
          waterLevel + 2.0f
        );

        status = "NORMAL";
        reportedLevel = formatLevel(spikeLevel);

        Serial.println("TEST: Artificial spike");

        break;
      }
    }
  }

  String payload = "{";

  payload += "\"heartbeat\":1,";
  payload += "\"sensor_id\":\"WL_001\",";
  payload += "\"status\":\"" + status + "\",";
  payload += "\"uptime_ms\":" + String(millis()) + ",";
  payload += "\"water_level_m\":" + reportedLevel;

  payload += "}";

  Serial.println(payload);

  if (!validClock()) {
    Serial.println("Reading captured: waiting for UTC clock");
    return;
  }

  if (!mqtt.connected()) {
    Serial.println("Reading captured: MQTT offline");
    return;
  }

  String nonce = generateNonce();

  String timestamp = String(
    (unsigned long)time(nullptr)
  );

  String message = "{";

  message += "\"nonce\":\"" + nonce + "\",";
  message += "\"payload\":" + payload + ",";
  message += "\"timestamp\":" + timestamp;

  message += "}";

  String signature = generateSignature(message);

  String packet = message.substring(
    0,
    message.length() - 1
  );

  packet += ",\"signature\":\"" + signature + "\"}";

  bool sent = mqtt.publish(
    topic,
    packet.c_str()
  );

  Serial.println(packet);

  Serial.println(
    sent
    ? "Signed MQTT Packet Published"
    : "Publish Failed"
  );
}

// Optional controlled disconnection

void testReconnection() {

  if (TEST_RECONNECTION &&
      !testCompleted &&
      connectedOnce &&
      mqtt.connected() &&
      millis() - firstConnectionTime >= TEST_DELAY) {

    Serial.println("TEST: FORCED MQTT DISCONNECTION");

    mqtt.disconnect();
    espClient.stop();

    testCompleted = true;
    lastReconnect = millis();
  }
}

// Setup

void setup() {

  Serial.begin(115200);

  if (strlen(demoKey) != 64 ||
      strspn(demoKey, "0123456789abcdefABCDEF") != 64) {

    Serial.println("Invalid Demo Key");
    return;
  }

  for (int i = 0; i < 32; i++) {

    char pair[3] = {
      demoKey[i * 2],
      demoKey[i * 2 + 1],
      '\0'
    };

    key[i] = strtoul(pair, nullptr, 16);
  }

  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUTTON, INPUT_PULLUP);

  digitalWrite(TRIG, LOW);

  espClient.setCACert(root_ca);
  espClient.setHandshakeTimeout(10);

  mqtt.setServer(broker, 8883);
  mqtt.setBufferSize(1024);
  mqtt.setKeepAlive(60);
  mqtt.setSocketTimeout(5);

  clientId = "SARTrust-" +
             String(esp_random(), HEX);

  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);

  WiFi.begin("Wokwi-GUEST", "", 6);

  lastWiFiAttempt = millis();

  securityReady = true;

  Serial.println("==============================");
  Serial.println("SAR-Trust Secure Ground Station V3");
  Serial.println("MODE: NORMAL");
  Serial.println("==============================");
}

// Main loop

void loop() {

  if (!securityReady) {
    delay(1000);
    return;
  }

  handleButton();

  maintainWiFi();

  testReconnection();

  unsigned long now = millis();

  if (now - lastPublish >= PUBLISH_INTERVAL) {

    lastPublish = now;

    publishTelemetry();
  }

  maintainMQTT();

  delay(5);
}

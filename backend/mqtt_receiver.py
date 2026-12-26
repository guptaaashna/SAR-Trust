import paho.mqtt.client as mqtt
import json
import time
from fault_detector import FaultDetector
from fallback_engine import FallbackEngine
from data_logger import log_data

BROKER = "broker.hivemq.com"
PORT = 8883
TOPIC = "sartrust/demo/484288110581790721/telemetry"

detector = FaultDetector()
fallback = FallbackEngine()

last_received = time.monotonic()
communication_failed = False
TIMEOUT = 10

def show_decision(status, trust):
    decision = fallback.decide(status, trust)
    print("Data Source:", decision["source"])
    print("System Action:", decision["action"])
    print("Decision Reason:", decision["reason"])
    return decision

def on_connect(client, userdata, flags, reason_code, properties):
    if reason_code == 0:
        print("MQTT Connected!")
        client.subscribe(TOPIC)
    else:
        print("Connection failed:", reason_code)

def on_message(client, userdata, msg):
    global last_received, communication_failed

    try:
        data = json.loads(msg.payload.decode())
        level = data["water_level_m"]

        if communication_failed:
            print("\nCOMMUNICATION RESTORED")
            detector.readings.clear()
            communication_failed = False

        last_received = time.monotonic()

        status, trust, reason = detector.detect(level)

        print("\n-----------------------------")
        print("Sensor:", data["sensor_id"])
        print("Water Level:", level)
        print("Actual Status:", data["status"])
        print("Heartbeat:", data["heartbeat"])
        print("Detected Status:", status)
        print("Trust Score:", str(trust) + "/100")
        print("Reason:", reason)

        decision = show_decision(status, trust)

        log_data(
            data["sensor_id"],
            level,
            data["status"],
            status,
            data["heartbeat"],
            trust,
            reason,
            decision
        )

        print("-----------------------------")

    except (ValueError, KeyError, TypeError) as e:
        print("Invalid data:", e)

client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
client.on_connect = on_connect
client.on_message = on_message

client.tls_set()
client.connect(BROKER, PORT, 60)

try:
    while True:
        client.loop(timeout=1.0)

        elapsed = time.monotonic() - last_received

        if elapsed >= TIMEOUT and not communication_failed:
            communication_failed = True

            print("\n-----------------------------")
            print("Sensor: WL_001")
            print("Detected Status: COMMUNICATION_FAILURE")
            print("Trust Score: 0/100")
            print("Reason: No telemetry for 10 seconds")

            decision = show_decision("COMMUNICATION_FAILURE", 0)

            log_data(
                "WL_001",
                None,
                "UNKNOWN",
                "COMMUNICATION_FAILURE",
                None,
                0,
                "No telemetry for 10 seconds",
                decision
            )

            print("-----------------------------")

        time.sleep(0.1)

except KeyboardInterrupt:
    client.disconnect()
    print("\nMonitoring stopped.")
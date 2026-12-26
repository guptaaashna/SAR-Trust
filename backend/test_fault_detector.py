from fault_detector import FaultDetector

def test(name, level, reference):
    detector = FaultDetector()

    for _ in range(10):
        status, trust, reason = detector.detect(level, reference)

    print("\nTest:", name)
    print("Sensor Reading:", level)
    print("Reference Reading:", reference)
    print("Detected Status:", status)
    print("Trust Score:", trust)
    print("Reason:", reason)

test("Normal Stable Sensor", 2.5, 2.5)
test("Stuck Sensor", 2.5, 3.5)
test("Reference Unavailable", 2.5, None)
test("Invalid Sensor Reading", -1, None)
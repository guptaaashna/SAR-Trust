import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline

rng = np.random.default_rng(42)

# Sensor model test
X = pd.DataFrame({
    "heartbeat": [1, 1, 0, 1, 1, 0],
    "water_level_missing": [0, 0, 1, 0, 1, 1],
    "level_change": [0.2, 0, np.nan, 0.3, np.nan, np.nan],
    "rolling_std": [0.1, 0, np.nan, 0.2, np.nan, np.nan]
})

y = ["Normal", "Stuck_Sensor", "Communication_Failure",
     "Normal", "Sensor_Failure", "Communication_Failure"]

sensor = Pipeline([
    ("imputer", SimpleImputer(strategy="median", add_indicator=True)),
    ("model", RandomForestClassifier(n_estimators=5, random_state=42))
])

sensor.fit(X, y)
sensor.predict(X)
print("Sensor Model: PASS")

# SAR model test
X = rng.normal(size=(30, 3))
y = np.array([0, 1] * 15)

sar = RandomForestClassifier(n_estimators=5, random_state=42)
sar.fit(X, y)
sar.predict(X)
print("SAR Model: PASS")

# Forecasting model test
X = rng.normal(size=(30, 5))
y = rng.normal(size=30)

forecast = GradientBoostingRegressor(n_estimators=5, random_state=42)
forecast.fit(X, y)
forecast.predict(X)
print("Forecasting Model: PASS")

print("\nAll dummy model tests completed!")
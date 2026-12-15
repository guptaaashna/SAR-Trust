# SAR-Trust TODO (College PC Continuation)

## 1. Backend & Messaging
- [ ] Scaffold FastAPI service (`backend/app/main.py`) matching `src/services/apiClient.js` endpoints.
- [ ] Configure Eclipse Mosquitto MQTT broker for satellite TT&C and ground-station telemetry topics.
- [ ] Implement WebSocket broadcaster matching `src/services/wsClient.js` message schema.

## 2. Database & Geospatial Storage
- [ ] Provision PostgreSQL + PostGIS schema for SAR scene footprints, trust scores, and flood-risk polygons.
- [ ] Set up SQLite local edge cache for offline ground-station resilience.

## 3. Cryptography & Security
- [ ] Implement Ed25519 keypair generation, command signing, and verification using Python `cryptography`.
- [ ] Enforce TLS 1.3 mutual authentication between ground station and forecast server.
- [ ] Persist immutable security audit logs with hash chaining.

## 4. Machine Learning & SAR Processing
- [ ] Acquire OPS-SAT telemetry, Sentinel-1 GRD imagery, ERA5 rainfall, and historical flood datasets.
- [ ] Process Sentinel-1 backscatter with ESA SNAP, Rasterio, GDAL, and OpenCV.
- [ ] Train Isolation Forest & One-Class SVM (PyOD / Scikit-learn) for predictive fault detection.
- [ ] Train Random Forest, XGBoost, and Quantile Regression Forest for flood-risk & uncertainty estimation.
- [ ] Replace simulated benchmark values on Research Analytics page with real cross-validated metrics.

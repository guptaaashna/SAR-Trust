# SAR-Trust System Architecture

## 1. Research Pipeline (17-Stage Core Logic)

SAR-Trust implements a closed-loop trust-aware fallback pipeline:

1. **Ground command generation** (AOI, timestamp, priority)
2. **Secure uplink** (simulated TLS 1.3 + Ed25519 signature + SHA-256 digest)
3. **Onboard verification** (signature, nonce/replay check, RBAC authorization)
4. **Command execution** (SAR payload scheduling)
5. **Data acquisition** (C-band SAR backscatter capture)
6. **Temporary storage** (onboard solid-state recorder / queue)
7. **Health monitoring** (Payload, Power, Storage, GNSS, TT&C, Downlink)
8. **Predictive fault detection** (simulated Isolation Forest & One-Class SVM)
9. **Early warning** (prepares SAR fallback without replacing healthy primary data)
10. **Downlink** (X-band payload downlink / S-band TT&C telemetry)
11. **Ground-data monitoring** (station availability, sensor integrity, drift)
12. **SAR fallback** (activated *only* when primary data is unavailable or untrustworthy, using *previously archived* SAR imagery)
13. **Cybersecurity verification** (SHA-256, Ed25519, replay nonce, forensic consistency)
14. **Trust scoring** (weighted score across Authenticity, Integrity, Provenance, Quality, Forensic Reliability; mandatory security failures override numerical scores)
15. **Data fusion** (replaces or down-weights compromised feeds)
16. **Forecasting** (simulated Random Forest & XGBoost flood-risk models)
17. **Uncertainty estimation** (Quantile Regression Forest intervals; switches to **ABSTAIN** and disables forecasting if no trustworthy data exists)

## 2. Frontend Architecture

- **Framework:** React 18 + Vite + Tailwind CSS + React Router v6
- **3D Visualization:** Three.js + `@react-three/fiber` + `@react-three/drei`
- **Charts & Maps:** Recharts, `plotly.js-dist-min`, `react-leaflet` + `leaflet`
- **State Management:** Centralized `SimulationContext` (`src/context/SimulationContext.jsx`) backed by `localStorage` persistence for mission preferences and audit logs.
- **Service Interfaces (`src/services/`):** Modular service adapters (`apiClient.js`, `wsClient.js`, `cryptoService.js`, `forecastService.js`) designed as drop-in interfaces for future FastAPI REST endpoints and WebSocket telemetry streams.

## 3. Planned Backend & Research Stack (College PC Phase)

| Layer | Planned Technologies |
| :--- | :--- |
| **API & Streaming** | FastAPI, WebSockets, MQTT (Eclipse Mosquitto) |
| **Databases** | PostgreSQL + PostGIS (spatial/SAR metadata), SQLite (local edge cache) |
| **Cryptography** | Python `cryptography`, Ed25519 signatures, SHA-256, TLS 1.3 |
| **Anomaly Detection** | Scikit-learn, PyOD (Isolation Forest, One-Class SVM) |
| **SAR & Geospatial** | OpenCV, ESA SNAP, Rasterio, GDAL, GeoPandas |
| **Forecasting** | Random Forest, XGBoost, Quantile Regression Forest (no deep learning) |
| **Datasets** | OPS-SAT telemetry, Sentinel-1 GRD/SLC, ERA5 reanalysis, historical flood inventories |

# SAR-Trust

**A Trust-Aware SAR-Based Fallback Framework for Geospatial Forecasting Under Ground-Station Data Disruptions and Adversarial Data Manipulation.**

SAR-Trust is an interactive aerospace mission-control and cybersecurity operations prototype demonstrating how Earth-observation missions and geospatial flood-forecasting pipelines remain resilient when primary ground-station telemetry or optical/ground-sensor feeds suffer disruptions, payload degradation, or adversarial manipulation.

> **Prototype Scope Notice:** All telemetry, cryptographic checks, anomaly detectors, SAR imagery comparisons, flood-risk forecasts, and research benchmarks in this frontend prototype are **simulated** using realistic synthetic data and deterministic state-machine logic. Actual model training, large dataset downloads, SAR processing, and backend integration are planned for the college PC phase.

## Key Capabilities

1. **Mission Control (`/`)**: Interactive 3D Earth (Three.js / React Three Fiber) with LEO satellite tracking, orbital trajectory, dynamic TT&C and payload communication beams, subsystem health, current data source, SAR trust score, flood risk, 17-stage research workflow timeline, and live event stream.
2. **Command & Control (`/command`)**: Ground command generation form, target AOI coordinates and acquisition window, priority selection, live JSON packet preview, WebCrypto SHA-256 hashing, simulated Ed25519 digital signatures, command queue, and onboard execution lifecycle.
3. **Satellite Health (`/health`)**: Real-time subsystem telemetry (Payload, Power, Storage, GNSS, TT&C, Payload Downlink), simulated Isolation Forest and One-Class SVM anomaly scores, degradation trends, and predictive early warnings.
4. **Communication Centre (`/comms`)**: Independent TT&C (S-band) and Payload Downlink (X-band) channels with animated transmission telemetry, latency, throughput, packet loss, security verification status, pending onboard queues, and live communication logs.
5. **SAR Intelligence (`/sar`)**: Archived Sentinel-1 SAR gallery, acquisition metadata and age, interactive Original / Processed / Manipulated image comparison slider, verification checks, weighted trust scoring (authenticity, integrity, provenance, quality, forensic reliability), and Accept / Down-weight / Quarantine decisions.
6. **Cybersecurity Centre (`/security`)**: Threat monitoring, controlled attack simulator (Ground Manipulation, SAR Manipulation, Replay Attack, MitM), authentication, integrity verification, replay protection, simulated TLS 1.3, RBAC matrix, quarantine management, CIA triad gauges, and immutable audit logs.
7. **Geospatial Forecasting (`/forecast`)**: Interactive React Leaflet flood-risk map, rainfall history, SAR backscatter & observed flood extent layers, simulated Random Forest and XGBoost forecasts with Quantile Regression Forest uncertainty intervals, and automatic **GROUND / SAR FALLBACK / ABSTAIN** mode switching.
8. **Research Analytics (`/analytics`)**: Model comparison charts, interactive Plotly.js confusion matrices, accuracy, precision, recall, F1-score, MAE, RMSE, attack detection rate, early-warning lead time, fallback latency, comparison of Ground-Only vs. Unsecured SAR Fallback vs. Trust-Aware SAR Fallback, and CSV export.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture, 17-stage research pipeline, simulation engine, and future FastAPI/MQTT/PostGIS integration interfaces.
- [DESIGN.md](./DESIGN.md) — Aerospace mission-control & SOC visual design system, typography, color tokens, and layout specifications.
- [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md) — Current implementation status of all pages, components, and simulated services.
- [TODO.md](./TODO.md) — Next steps for college PC backend integration, dataset ingestion, and model training.

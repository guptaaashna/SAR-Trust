# SAR-Trust

### A Trust-Aware SAR-Based Fallback Framework for Geospatial Forecasting Under Ground-Station Data Disruptions and Adversarial Data Manipulation

![Python](https://img.shields.io/badge/Python-3.12-blue)
![React](https://img.shields.io/badge/Frontend-React-61DAFB)
![ML](https://img.shields.io/badge/ML-Scikit--learn-orange)
![MQTT](https://img.shields.io/badge/Communication-MQTT-purple)
![Status](https://img.shields.io/badge/Status-Under%20Development-yellow)

## Overview

SAR-Trust is a research-oriented framework that integrates ground-station sensor monitoring, Synthetic Aperture Radar (SAR), machine learning, cybersecurity and geospatial forecasting to improve environmental monitoring reliability.

The project primarily focuses on river water-level monitoring during sensor hardware failures, particularly stuck sensor readings. It assesses the reliability of ground-based measurements and considers satellite-based observations as an alternative source of environmental information when necessary.

## Key Objectives

- Detect abnormal sensor behaviour and hardware failures.
- Assess the reliability of incoming sensor measurements.
- Enable trust-aware SAR fallback decisions.
- Identify water-covered regions using satellite imagery.
- Forecast future river gauge heights.
- Protect telemetry through multi-layer cybersecurity.
- Visualize system operations through an interactive dashboard.

## System Architecture

```mermaid
flowchart TD
    A[Ground Station Sensor] --> B[ESP32 and MQTT]
    B --> C[Cybersecurity Layer]
    C --> D[Python Backend]
    D --> E[Feature Engineering]
    E --> F[Sensor Fault Detection]
    F --> G[Trust Assessment]
    G --> H{Sensor Reliable?}
    H -->|Yes| I[Ground Sensor Data]
    H -->|No| J[SAR Availability Check]
    J --> K[SAR Water Detection]
    I --> L[Geospatial Analysis]
    K --> L
    M[Historical River Data] --> N[Forecasting Model]
    N --> L
    L --> O[SAR-Trust Dashboard]
```

SAR provides spatial water-extent information rather than directly replacing instantaneous river gauge measurements. Fallback decisions depend on observation availability, quality, location and acquisition time.

## Machine Learning Models

| Model | Algorithm | Purpose |
|---|---|---|
| Sensor Fault Detection | Random Forest Classifier | Identify abnormal sensor behaviour |
| SAR Water Detection | Random Forest Classifier | Classify water and non-water pixels |
| River Forecasting | Gradient Boosting Regressor | Predict next-day river gauge height |

The sensor model uses heartbeat, missing-value indicators, water-level changes and rolling standard deviation.

The SAR model uses VV, VH and VV-VH polarization features stored in compressed NPZ files.

The forecasting model uses historical gauge heights, lag features and rolling statistics.

## Hardware Simulation

The ground station is simulated using Wokwi with:

- ESP32 microcontroller
- HC-SR04 ultrasonic sensor
- Push button for stuck sensor fault simulation
- Wi-Fi and MQTT communication
- Heartbeat and telemetry monitoring

[View Wokwi Simulation](https://wokwi.com/projects/484288110581790721)

## Cybersecurity

The proposed multi-layer security architecture focuses on maintaining confidentiality, integrity and availability through:

- TLS and secure MQTT communication
- Device authentication
- Message integrity verification
- Replay protection
- Intrusion Detection and Prevention (IDS/IPS)
- Heartbeat monitoring
- Security logging and trust assessment

Complete security implementation and system-level validation are ongoing.

## Datasets

| Dataset | Application | Status |
|---|---|---|
| Custom Sensor Dataset | Fault detection | Preprocessed |
| Sen1Floods11 | SAR water detection | Preprocessed |
| USGS River Measurements | River forecasting | Preprocessed |
| NOAA Historical Weather | Environmental context | Initial preprocessing |
| Terrain Elevation | Geospatial analysis | Basic preprocessing |
| Sentinel-1 SAR GRD | Additional SAR observations | Metadata processed |
| Sentinel-1/2 Image Pairs | Cross-sensor analysis | Initial preprocessing |
| ESA OPS-SAT | Satellite health research | Initial analysis |
| CIC-IDS 2017 | Cybersecurity research | Initial cleaning |
| USGS Flood Events | Flood validation | Pending acquisition |
| GloFAS Historical | Forecasting validation | Pending acquisition |

### Primary Dataset Statistics

- Custom Sensor Dataset: 30,000 records across 300 simulated episodes.
- Sen1Floods11: 440 valid preprocessed SAR images.
- USGS River Measurements: Historical records from 2017 to 2025.

Large datasets are maintained separately in Google Drive.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite, Tailwind CSS, Plotly |
| Backend | Python |
| Machine Learning | Scikit-learn, Joblib |
| Data Processing | NumPy, Pandas, Rasterio |
| Communication | MQTT, Eclipse Paho |
| Hardware | ESP32, HC-SR04, Wokwi |
| Development | VS Code, Google Colab, GitHub |
| Data Storage | Google Drive |

## Prototype Dashboard

The SAR-Trust website consists of eight modules:

- Mission Control
- Command Control
- Satellite Health
- Communication Centre
- SAR Intelligence
- Cybersecurity Centre
- Geospatial Forecasting
- Research Analytics

The current frontend uses simulated information. Live backend and trained-model integration are under development.

## Repository Structure

```text
SAR-Trust/
├── backend/
├── ml/
│   ├── config/
│   ├── training/
│   ├── evaluation/
│   ├── utils/
│   ├── tests/
│   ├── requirements.txt
│   └── TRAINING_GUIDE.md
├── notebooks/
├── src/
├── ARCHITECTURE.md
├── DESIGN.md
├── IMPLEMENTATION_STATUS.md
├── package.json
└── README.md
```

## Installation

Clone the repository:

```bash
git clone https://github.com/guptaaashna/SAR-Trust.git
cd SAR-Trust
```

Run the frontend:

```bash
npm install
npm run dev
```

Set up the Python environment using Windows PowerShell:

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r ml/requirements.txt
```

Run ML compatibility tests:

```powershell
python ml/tests/smoke_test.py
python ml/tests/test_live_features.py
python ml/tests/test_end_to_end.py
```

Detailed model training instructions:
[Training Guide](ml/TRAINING_GUIDE.md)

## Current Development Status

### Completed

- [x] System architecture and prototype website
- [x] Hardware simulation and MQTT telemetry testing
- [x] Initial fault detection and fallback logic
- [x] Primary dataset collection and preprocessing
- [x] ML training and evaluation scripts
- [x] SAR NPZ compatibility
- [x] Offline and live sensor feature matching
- [x] End-to-end ML testing using dummy datasets

### In Progress

- [ ] Final dataset and feature validation
- [ ] Remaining supporting dataset acquisition
- [ ] Cybersecurity implementation and testing
- [ ] Backend, ML and frontend integration
- [ ] Actual model training and evaluation
- [ ] System-level research validation

## Research Evaluation

The framework will be evaluated using classification accuracy, precision, recall, F1-score, IoU, MAE, RMSE, detection latency and fallback reliability.

The proposed evaluation compares conventional ground-sensor monitoring, conventional SAR fallback and the trust-aware SAR-Trust framework.

## Disclaimer

SAR-Trust is an academic research prototype under active development. Dummy-data testing verifies software functionality and does not establish real-world model performance, forecasting reliability or security guarantees.

---

**SAR-Trust | Trust-Aware Monitoring. Resilient Intelligence.**

K. J. Somaiya College of Engineering  
Somaiya Vidyavihar University, Mumbai, India.
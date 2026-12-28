# SAR-Trust — Model Training Guide

Training Date: 4 January 2027

## 1. Environment Setup

- Install Python 3.12.
- Clone the SAR-Trust GitHub repository.
- Create and activate a virtual environment.
- Install required dependencies.

```powershell
python -m pip install -r ml/requirements.txt
```

## 2. Sensor Fault Detection Model

Algorithm: Random Forest Classifier
Dataset: Custom Sensor Dataset

```powershell
python ml/training/train_sensor.py --data-dir "<SENSOR_DATA_PATH>"
python ml/evaluation/evaluate_sensor.py --data-dir "<SENSOR_DATA_PATH>"
```

## 3. SAR Water Detection Model

Algorithm: Random Forest Classifier
Dataset: Sen1Floods11

```powershell
python ml/training/train_sar.py --data-dir "<SAR_TRAIN_PATH>"
python ml/evaluation/evaluate_sar.py --data-dir "<SAR_VALID_PATH>"
python ml/evaluation/evaluate_sar.py --data-dir "<SAR_TEST_PATH>"
```

## 4. River Forecasting Model

Algorithm: Gradient Boosting Regressor
Dataset: USGS River Measurements

```powershell
python ml/training/train_forecast.py --data-dir "<USGS_DATA_PATH>" --value-column "<SI_VALUE_COLUMN>"
python ml/evaluation/evaluate_forecast.py --data-dir "<USGS_DATA_PATH>" --split valid
python ml/evaluation/evaluate_forecast.py --data-dir "<USGS_DATA_PATH>" --split test
```

## 5. Expected Model Files

- ml/models/sensor_fault_model.joblib
- ml/models/sar_flood_model.joblib
- ml/models/river_forecast_model.joblib

## 6. Post-Training Tasks

- Verify model evaluation results.
- Integrate trained models with the Python backend.
- Connect live Wokwi sensor data to the prediction pipeline.
- Integrate trust assessment and SAR fallback.
- Display model outputs on the SAR-Trust website.
- Perform cybersecurity and system integration testing.

## 7. Pending Verification

- Confirm dataset paths on the college PC.
- Confirm exact USGS SI value column.
- Verify SAR dataset split folders.
- Identify and handle empty CSV files.
- Verify offline and live sensor feature calculations match.
- Complete end-to-end training script testing.
- Attempt pending USGS Flood Events and GloFAS downloads.

## 8. Important Instructions

- Actual model training begins on 4 January 2027.
- Replace placeholder paths with actual dataset locations.
- Keep training, validation and testing datasets separate.
- Do not upload large datasets to GitHub.
- Do not upload trained model files to GitHub.
- Store trained models and evaluation results securely.
- Document all training results for the research paper.
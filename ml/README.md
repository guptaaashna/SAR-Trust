
# SAR-Trust Machine Learning Module

## Objective

Develop a trust-aware system for sensor fault detection,
SAR-based water detection and river-level forecasting.

## Models

| Module | Algorithm | Dataset |
|---|---|---|
| Sensor Fault Detection | Random Forest | Custom Sensor Dataset |
| SAR Water Detection | Random Forest | Sen1Floods11 |
| River Forecasting | Gradient Boosting | USGS River Measurements |

## Environment Setup

Python 3.12

Install dependencies:

    python -m pip install -r ml/requirements.txt

## Training Order

1. Validate preprocessed datasets.
2. Train sensor fault detection model.
3. Evaluate sensor fault detection model.
4. Train SAR water detection model.
5. Evaluate SAR model on validation and test datasets.
6. Train river forecasting model.
7. Evaluate forecasting model against baseline.
8. Save trained models and evaluation results.
9. Integrate verified models with backend.

## Evaluation Metrics

Sensor:
Accuracy, Precision, Recall, F1 Score, Confusion Matrix.

SAR:
Accuracy, Precision, Recall, F1 Score, IoU.

Forecasting:
MAE, RMSE, R2, Baseline MAE.

## Model Outputs

- sensor_fault_model.joblib
- sar_flood_model.joblib
- river_forecast_model.joblib

## Data Storage

Raw and preprocessed datasets: Google Drive.
Source code and notebooks: GitHub.
Trained models: ml/models/
Evaluation results: ml/results/

## Training Date

4 January 2027

## Current Status

Training and evaluation scripts prepared.
Dataset compatibility verification pending.
Actual model training pending.

## Important Considerations

- Prevent training and testing data leakage.
- Match live and training feature calculations.
- Keep validation and testing datasets separate.
- SAR water detection does not directly measure river height.
- Report actual experimental results only.

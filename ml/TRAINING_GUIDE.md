# SAR-Trust — Model Training Guide

## 1. Environment Setup

- Python 3.12
- Git
- VS Code
- Internet access
- Sufficient RAM and disk space

```powershell
git clone https://github.com/guptaaashna/SAR-Trust.git
cd SAR-Trust
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r ml/requirements.txt
```

## 2. Dataset Preparation

Download the following folders from Google Drive under `SAR-Trust/Preprocessed/`:

- Sensor_Aligned
- SAR
- USGS

Place them inside a local Training_Data folder.

```text
Training_Data/
├── Sensor_Aligned/
│   ├── sensor_train.csv
│   └── sensor_test.csv
├── SAR/
│   ├── train/
│   ├── valid/
│   └── test/
└── USGS/
    ├── river_train.csv
    ├── river_valid.csv
    └── river_test.csv
```

Use Sensor_Aligned instead of the original sensor dataset.

Preserve the official SAR image splits and chronological USGS splits.

## 3. Model 1 — Sensor Fault Classification

Algorithm: Random Forest Classifier

Training:

```powershell
python ml/training/train_sensor.py --data-dir "Training_Data/Sensor_Aligned"
```

Evaluation:

```powershell
python ml/evaluation/evaluate_sensor.py --data-dir "Training_Data/Sensor_Aligned"
```

Expected model artifact:

`sensor_fault_model.joblib`

Metrics: Accuracy, precision, recall, F1-score and confusion matrix.

## 4. Model 2 — SAR Flood Detection

Algorithm: Random Forest Classifier

Features: VV, VH and VV minus VH.

Training:

```powershell
python ml/training/train_sar.py --data-dir "Training_Data/SAR/train"
```

Validation:

```powershell
python ml/evaluation/evaluate_sar.py --data-dir "Training_Data/SAR" --split valid
```

Final testing after model selection:

```powershell
python ml/evaluation/evaluate_sar.py --data-dir "Training_Data/SAR" --split test
```

Expected model artifact:

`sar_flood_model.joblib`

Metrics: Accuracy, precision, recall, F1-score and IoU.

## 5. Model 3 — River Level Forecasting

Algorithm: Gradient Boosting Regressor

Forecast horizon: One day.

Training:

```powershell
python ml/training/train_forecast.py --data-dir "Training_Data/USGS" --value-column value_si
```

Validation:

```powershell
python ml/evaluation/evaluate_forecast.py --data-dir "Training_Data/USGS" --split valid
```

Final testing after model selection:

```powershell
python ml/evaluation/evaluate_forecast.py --data-dir "Training_Data/USGS" --split test
```

Expected model artifact:

`river_forecast_model.joblib`

Metrics: MAE, RMSE, R² and persistence baseline comparison.

## 6. Training Schedule

| Date | Task |
|---|---|
| 4 January 2027 | Environment setup and sensor model |
| 5 January 2027 | SAR model training |
| 6 January 2027 | SAR validation and river forecasting |
| 7 January 2027 | Optimization, final evaluation and artifact backup |

Daily working time: 5 hours.

## 7. Output Backup

Save trained models from `ml/models/` to Google Drive under `SAR-Trust/Models/`.

Save evaluation reports from `ml/results/` under `SAR-Trust/Reports/Model_Training/`.

Record training duration, dataset version, model parameters, hardware specifications and evaluation metrics.

Commit updated scripts and notebooks to GitHub. Do not commit large datasets, model binaries or secret keys.

## 8. Research Integrity

- Prevent training and testing data leakage.
- Use validation data for model tuning.
- For sensor model tuning, create an episode-level validation split from training data.
- Do not tune models using the final test set.
- Report actual experimental results.
- Distinguish simulated hardware data from real satellite and river datasets.
- SAR water extent must not be treated directly as river gauge height.

## 9. Post-Training Integration

Load trained models into the backend, validate feature compatibility, connect inference outputs to the dashboard and perform end-to-end experiments.

Actual SAR-to-forecast mitigation requires geographic and temporal alignment and separate validation.
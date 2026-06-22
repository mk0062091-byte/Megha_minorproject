
import os

# Paths
INPUT_DIR = "outputs"
MODEL_DIR = "models"
REPORT_DIR = "reports"

# Ensure directories exist
for d in [INPUT_DIR, MODEL_DIR, REPORT_DIR]:
    if not os.path.exists(d):
        os.makedirs(d)

# Thresholds
HEALTH_THRESHOLDS = {
    'healthy': 0.7,
    'moderate': 0.4,
    'stressed': 0.0
}

RISK_THRESHOLDS = {
    'high': 0.7,
    'moderate': 0.4,
    'low': 0.0
}

# Spectral Bands & Indices
FEATURES = ['B2', 'B3', 'B4', 'B5', 'B8', 'B8A', 'B11', 'NDVI', 'NDRE', 'EVI', 'NDWI', 'SAVI', 'GNDVI']
TARGET = 'Wheat_Class'

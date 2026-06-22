import os
import csv
import numpy as np
import matplotlib.pyplot as plt

OUTPUT_DIR = "outputs"
MODEL_DIR = "models"

SAMPLE_RESULTS = [
    {"Model": "CatBoost Classifier", "Accuracy": 0.92, "F1 Score": 0.90},
    {"Model": "XGBoost Classifier", "Accuracy": 0.90, "F1 Score": 0.89},
    {"Model": "LightGBM Classifier", "Accuracy": 0.88, "F1 Score": 0.87},
]

def ensure_dirs():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    os.makedirs(MODEL_DIR, exist_ok=True)

def write_model_results():
    path = os.path.join(OUTPUT_DIR, "model_results.csv")
    with open(path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["Model", "Accuracy", "F1 Score"])
        writer.writeheader()
        for r in SAMPLE_RESULTS:
            writer.writerow(r)
    print("Wrote", path)

def write_shap_images():
    # SHAP summary (mocked as bar of importances)
    features = ["NDVI", "NDRE", "GNDVI", "SAVI", "EVI"]
    importances = np.array([0.28, 0.22, 0.18, 0.17, 0.15])

    plt.figure(figsize=(6,4))
    y_pos = np.arange(len(features))
    plt.barh(y_pos, importances, color=["#10b981", "#3b82f6", "#a78bfa", "#f59e0b", "#ef4444"])
    plt.yticks(y_pos, features)
    plt.xlabel("Importance")
    plt.title("SHAP Feature Importance (Mock)")
    plt.gca().invert_yaxis()
    out1 = os.path.join(OUTPUT_DIR, "shap_importance.png")
    plt.tight_layout()
    plt.savefig(out1)
    plt.close()
    print("Wrote", out1)

    # SHAP summary scatter mock
    plt.figure(figsize=(6,4))
    x = np.random.normal(loc=0.5, scale=0.15, size=200)
    y = np.random.choice(features, size=200)
    plt.scatter(x, np.random.randn(200), c=np.random.rand(200), cmap="viridis", s=10)
    plt.title("SHAP Summary (Mock)")
    out2 = os.path.join(OUTPUT_DIR, "shap_summary.png")
    plt.tight_layout()
    plt.savefig(out2)
    plt.close()
    print("Wrote", out2)

def write_model_placeholder():
    p = os.path.join(MODEL_DIR, "placeholder.txt")
    with open(p, "w", encoding="utf-8") as f:
        f.write("This directory should contain trained model artifacts.\n")
    print("Wrote", p)

if __name__ == '__main__':
    ensure_dirs()
    write_model_results()
    write_shap_images()
    write_model_placeholder()
    print("Mock ML pipeline completed.")

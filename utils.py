
import os
import numpy as np
import pandas as pd
import rasterio
from typing import Optional

def load_raster(file_path: str) -> Optional[np.ndarray]:
    """Safely loads a GeoTIFF and handles missing files."""
    if not os.path.exists(file_path):
        print(f"Warning: {file_path} not found.")
        return None
    with rasterio.open(file_path) as src:
        return src.read(1)

def get_raster_stats(data: np.ndarray):
    """Calculates basic stats from valid pixels."""
    valid_data = data[data > -9999] # Handle nodata
    return {
        'mean': np.nanmean(valid_data),
        'max': np.nanmax(valid_data),
        'min': np.nanmin(valid_data),
        'std': np.nanstd(valid_data)
    }

def safe_divide(a, b):
    """Safe division handling zero or near-zero."""
    return np.divide(a, b, out=np.zeros_like(a), where=b!=0)

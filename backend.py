from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import ee

EE_SCRIPT_LINK = "https://code.earthengine.google.com/a4a6677ddf90664f8ef8dfce1bc487d1"
DEFAULT_LOCATION = {"latitude": 30.9010, "longitude": 75.8573}
DEFAULT_POINT = None
EE_AUTHENTICATED = False

app = FastAPI(
    title="Crop Monitoring API",
    description="Serves Earth Engine tiles and project analytics for the React frontend.",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SearchRequest(BaseModel):
    latitude: float
    longitude: float

@app.on_event("startup")
def startup_event():
    global DEFAULT_POINT, EE_AUTHENTICATED
    try:
        ee.Initialize()
        DEFAULT_POINT = ee.Geometry.Point([DEFAULT_LOCATION["longitude"], DEFAULT_LOCATION["latitude"]])
        EE_AUTHENTICATED = True
    except Exception:
        EE_AUTHENTICATED = False

@app.get("/api/stats")
def get_stats():
    return {
        "wheat_area": 12450,
        "avg_ndvi": 0.68,
        "avg_ndre": 0.53,
        "health_distribution": {
            "healthy": 65,
            "moderate": 25,
            "stressed": 10
        },
        "risk_distribution": {
            "low": 70,
            "medium": 20,
            "high": 10
        }
    }

@app.get("/api/ml-results")
def get_ml_results():
    return [
        {"Model": "CatBoost Classifier", "Accuracy": 0.92, "F1 Score": 0.90},
        {"Model": "XGBoost Classifier", "Accuracy": 0.90, "F1 Score": 0.89},
        {"Model": "LightGBM Classifier", "Accuracy": 0.88, "F1 Score": 0.87}
    ]

@app.post("/api/search")
def search(request: SearchRequest):
    return {
        "latitude": request.latitude,
        "longitude": request.longitude,
        "local_ndvi": 0.64,
        "local_ndre": 0.50,
        "message": "Search point updated. Use Earth Engine script for live analysis."
    }

def select_image(index: str):
    if not EE_AUTHENTICATED or DEFAULT_POINT is None:
        raise RuntimeError("Earth Engine is not authenticated.")
    collection = (
        ee.ImageCollection("COPERNICUS/S2_SR")
        .filterBounds(DEFAULT_POINT)
        .filterDate("2024-01-01", "2024-03-31")
        .filter(ee.Filter.lt("CLOUDY_PIXEL_PERCENTAGE", 20))
        .sort("CLOUDY_PIXEL_PERCENTAGE")
    )
    image = collection.first()
    if index == "NDVI":
        return image.normalizedDifference(["B8", "B4"]).rename("NDVI")
    if index == "NDRE":
        return image.normalizedDifference(["B8", "B5"]).rename("NDRE")
    if index == "GNDVI":
        return image.normalizedDifference(["B8", "B3"]).rename("GNDVI")
    return image.select("B4").divide(image.select("B3")).rename(index)

@app.get("/api/ee-map")
def get_ee_map(index: str = Query("NDVI")):
    if not EE_AUTHENTICATED:
        return {
            "tileUrl": "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            "scriptLink": EE_SCRIPT_LINK,
            "title": "Fallback OpenStreetMap layer",
            "geeAuthenticated": False,
            "message": "Google Earth Engine is not authenticated. Using fallback map tiles."
        }

    try:
        image = select_image(index)
        vis_params = {
            "min": 0.0,
            "max": 1.0,
            "palette": ["#ff4400", "#ffff00", "#00aa00"]
        }
        map_id = image.getMapId(vis_params)
        tile_url = map_id["tile_fetcher"].url_format
        return {
            "tileUrl": tile_url,
            "scriptLink": EE_SCRIPT_LINK,
            "title": f"Earth Engine {index} tile layer",
            "geeAuthenticated": True,
            "message": "Earth Engine layer is available."
        }
    except Exception as exc:
        return {
            "tileUrl": "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            "scriptLink": EE_SCRIPT_LINK,
            "title": "Fallback OpenStreetMap layer",
            "geeAuthenticated": False,
            "message": f"Error loading Earth Engine data: {str(exc)}"
        }

@app.get("/api/gee-script")
def get_gee_script():
    return {"scriptLink": EE_SCRIPT_LINK}

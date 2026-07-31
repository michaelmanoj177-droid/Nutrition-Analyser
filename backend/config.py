"""
Central configuration for the Nutrition Analyzer backend.

DATABASE NOTE (read this):
This app is written entirely against the standard PyMongo API
(db.collection.insert_one, find_one, update_one, etc). In a real
deployment you point MONGO_URI at a real MongoDB instance (local
Docker `mongo` container or MongoDB Atlas free tier) and everything
here works unchanged.

This sandbox has no internet access to Docker Hub / Atlas and no
`mongod` binary available through apt, so USE_MOCK_DB defaults to
True here and the app instead uses `mongomock`, an in-memory
drop-in that implements the same PyMongo interface. It is NOT a
network service and data does not persist across process restarts.
Swap USE_MOCK_DB to False (or just unset it) and set a real
MONGO_URI once you run this on a machine/container with Mongo
installed or reachable - no other code changes are required.
"""
import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-change-me")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "dev-jwt-secret-change-me")
    JWT_ACCESS_TOKEN_EXPIRES = int(os.getenv("JWT_ACCESS_TOKEN_EXPIRES_MIN", "60")) * 60

    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/nutrition_analyzer")
    USE_MOCK_DB = os.getenv("USE_MOCK_DB", "true").lower() == "true"

    # USDA FoodData Central - get a free key at https://fdc.nal.usda.gov/api-key-signup.html
    USDA_API_KEY = os.getenv("USDA_API_KEY", "DEMO_KEY")
    USDA_BASE_URL = "https://api.nal.usda.gov/fdc/v1"

    # Open Food Facts has no key requirement
    OFF_BASE_URL = "https://world.openfoodfacts.org/api/v2"

    UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), "uploads")
    MAX_CONTENT_LENGTH = 8 * 1024 * 1024  # 8MB upload cap
    ALLOWED_IMAGE_EXT = {"png", "jpg", "jpeg", "webp"}

    ML_MODEL_DIR = os.path.join(os.path.dirname(__file__), "ml")
    FOOD_LABELS_PATH = os.path.join(ML_MODEL_DIR, "labels.json")
    NUTRITION_LOOKUP_PATH = os.path.join(ML_MODEL_DIR, "nutrition_lookup.json")

    CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

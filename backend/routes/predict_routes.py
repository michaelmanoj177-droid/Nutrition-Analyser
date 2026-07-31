import os
import uuid
from datetime import datetime
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity

from config import Config
from utils.validation import allowed_file
from models.db import food_predictions
from ml.predict import predict_food

predict_bp = Blueprint("predict", __name__, url_prefix="/api/predict-food")


@predict_bp.post("")
def predict_no_slash():
    return predict()


@predict_bp.post("/")
@jwt_required()
def predict():
    user_id = get_jwt_identity()

    if "image" not in request.files:
        return jsonify({"error": "No 'image' file part in the request"}), 400
    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "No file selected"}), 400
    if not allowed_file(file.filename, Config.ALLOWED_IMAGE_EXT):
        return jsonify({"error": f"Unsupported file type. Allowed: {Config.ALLOWED_IMAGE_EXT}"}), 400

    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    ext = file.filename.rsplit(".", 1)[1].lower()
    saved_name = f"{uuid.uuid4().hex}.{ext}"
    saved_path = os.path.join(Config.UPLOAD_FOLDER, saved_name)
    file.save(saved_path)

    try:
        result = predict_food(saved_path)
    except Exception as e:
        return jsonify({"error": f"Prediction failed: {e}"}), 500

    prediction_doc = {
        "user_id": user_id,
        "image_path": saved_name,
        "recognized": result["recognized"],
        "label": result["label"],
        "confidence": result["confidence"],
        "nutrition": result["nutrition"],
        "created_at": datetime.utcnow().isoformat(),
    }
    inserted = food_predictions.insert_one(prediction_doc)
    result["prediction_id"] = str(inserted.inserted_id)

    return jsonify(result), 200

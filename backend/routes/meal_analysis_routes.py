import os
import uuid
from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from config import Config
from utils.validation import allowed_file
from models.db import food_predictions
from ml.multi_food_detector import detect_multi_food_objects, calculate_food_nutrition

meal_analysis_bp = Blueprint("meal_analysis", __name__, url_prefix="/api/analyze-meal")


@meal_analysis_bp.post("")
def analyze_meal_no_slash():
    return analyze_meal()


@meal_analysis_bp.post("/")
@jwt_required(optional=True)
def analyze_meal():
    user_id = get_jwt_identity()

    if "image" not in request.files:
        return jsonify({"error": "No 'image' file part in request"}), 400
    
    file = request.files["image"]
    if file.filename == "":
        return jsonify({"error": "No image file selected"}), 400
        
    if not allowed_file(file.filename, Config.ALLOWED_IMAGE_EXT):
        return jsonify({"error": f"Unsupported file type. Allowed: {Config.ALLOWED_IMAGE_EXT}"}), 400

    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
    ext = file.filename.rsplit(".", 1)[1].lower()
    saved_name = f"meal_{uuid.uuid4().hex}.{ext}"
    saved_path = os.path.join(Config.UPLOAD_FOLDER, saved_name)
    file.save(saved_path)

    try:
        result = detect_multi_food_objects(saved_path)
    except Exception as e:
        return jsonify({"error": f"Multi-food analysis failed: {str(e)}"}), 500

    analysis_doc = {
        "user_id": user_id or "anonymous",
        "image_path": saved_name,
        "foods": result["foods"],
        "total": result["total"],
        "created_at": datetime.utcnow().isoformat(),
    }
    
    try:
        inserted = food_predictions.insert_one(analysis_doc)
        result["analysis_id"] = str(inserted.inserted_id)
    except Exception:
        result["analysis_id"] = "saved_demo"

    return jsonify(result), 200


@meal_analysis_bp.post("/recalculate")
def recalculate_food_nutrition():
    """
    Recalculates individual and total meal nutrition when quantity (grams) or food selection is edited by user.
    """
    data = request.get_json(silent=True) or {}
    foods_list = data.get("foods", [])

    if not isinstance(foods_list, list):
        return jsonify({"error": "Invalid foods payload"}), 400

    updated_foods = []
    total_calories = 0.0
    total_protein = 0.0
    total_carbs = 0.0
    total_fat = 0.0
    total_fiber = 0.0

    for item in foods_list:
        food_name = item.get("food_name", "Unknown")
        qty = float(item.get("quantity", 100))
        
        nutr = calculate_food_nutrition(food_name, qty)
        
        updated_item = {
            **item,
            "quantity": qty,
            "calories": nutr["calories"],
            "protein": nutr["protein"],
            "carbohydrates": nutr["carbohydrates"],
            "fat": nutr["fat"],
            "fiber": nutr["fiber"],
            "per_100g": nutr["per_100g"]
        }
        updated_foods.append(updated_item)

        total_calories += nutr["calories"]
        total_protein += nutr["protein"]
        total_carbs += nutr["carbohydrates"]
        total_fat += nutr["fat"]
        total_fiber += nutr["fiber"]

    return jsonify({
        "success": True,
        "foods": updated_foods,
        "total": {
            "calories": round(total_calories, 1),
            "protein": round(total_protein, 1),
            "carbohydrates": round(total_carbs, 1),
            "fat": round(total_fat, 1),
            "fiber": round(total_fiber, 1)
        }
    }), 200

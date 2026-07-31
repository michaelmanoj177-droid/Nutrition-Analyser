from datetime import datetime, date
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from models.db import meal_logs
from utils.validation import require_fields
from services import usda_service

meal_bp = Blueprint("meals", __name__, url_prefix="/api/meals")

VALID_MEAL_TYPES = {"breakfast", "lunch", "snack", "dinner"}


@meal_bp.get("/search")
@jwt_required()
def search_food():
    """Proxies USDA FoodData Central search - GET /api/meals/search?q=chicken breast"""
    query = request.args.get("q", "").strip()
    if not query:
        return jsonify({"error": "Missing query param 'q'"}), 400
    try:
        results = usda_service.search_foods(query)
    except ConnectionError as e:
        return jsonify({
            "error": "Food database temporarily unavailable",
            "detail": str(e),
        }), 502
    return jsonify({"results": results}), 200


@meal_bp.post("")
def log_meal_no_slash():
    return log_meal()


@meal_bp.post("/")
@jwt_required()
def log_meal():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}

    err = require_fields(data, ["meal_type", "food_name", "calories"])
    if err:
        return jsonify({"error": err}), 400
    if data["meal_type"] not in VALID_MEAL_TYPES:
        return jsonify({"error": f"meal_type must be one of {sorted(VALID_MEAL_TYPES)}"}), 400

    entry = {
        "user_id": user_id,
        "date": data.get("date", date.today().isoformat()),
        "meal_type": data["meal_type"],
        "food_name": data["food_name"],
        "calories": float(data.get("calories", 0)),
        "protein_g": float(data.get("protein_g", 0)),
        "carbs_g": float(data.get("carbs_g", 0)),
        "fat_g": float(data.get("fat_g", 0)),
        "fiber_g": float(data.get("fiber_g", 0)),
        "source": data.get("source", "manual"),  # manual | usda | image_prediction | barcode
        "logged_at": datetime.utcnow().isoformat(),
    }
    result = meal_logs.insert_one(entry)
    entry["_id"] = str(result.inserted_id)
    return jsonify(entry), 201


@meal_bp.get("")
def get_meals_no_slash():
    return get_meals()


@meal_bp.get("/")
@jwt_required()
def get_meals():
    user_id = get_jwt_identity()
    query_date = request.args.get("date")  # optional filter, e.g. 2026-07-25
    q = {"user_id": user_id}
    if query_date:
        q["date"] = query_date

    entries = list(meal_logs.find(q).sort("logged_at", -1))
    for e in entries:
        e["_id"] = str(e["_id"])
    return jsonify({"meals": entries}), 200

from datetime import datetime
from bson import ObjectId
from bson.errors import InvalidId
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from models.db import profiles
from utils.validation import require_fields
from services.health_calc import full_profile_metrics

profile_bp = Blueprint("profile", __name__, url_prefix="/api/profile")

REQUIRED_FIELDS = ["age", "gender", "height_cm", "weight_kg", "activity_level", "goal"]
VALID_GENDERS = {"male", "female", "other"}
VALID_ACTIVITY = {"sedentary", "light", "moderate", "active", "very_active"}
VALID_GOALS = {"lose_weight", "maintain", "gain_weight"}
VALID_DIET_PREFS = {"none", "vegetarian", "vegan", "keto", "paleo", "mediterranean"}


def _oid(user_id):
    try:
        return ObjectId(user_id)
    except InvalidId:
        return user_id  # mongomock also accepts plain string ids in this build


@profile_bp.get("")
def get_profile_no_slash():
    return get_profile()


@profile_bp.get("/")
@jwt_required()
def get_profile():
    user_id = get_jwt_identity()
    profile = profiles.find_one({"user_id": user_id})
    if not profile:
        return jsonify({"error": "No profile found - create one with PUT /api/profile"}), 404
    profile["_id"] = str(profile["_id"])
    return jsonify(profile), 200


@profile_bp.put("")
def put_profile_no_slash():
    return put_profile()


@profile_bp.put("/")
@jwt_required()
def put_profile():
    user_id = get_jwt_identity()
    data = request.get_json(silent=True) or {}

    err = require_fields(data, REQUIRED_FIELDS)
    if err:
        return jsonify({"error": err}), 400
    if data["gender"] not in VALID_GENDERS:
        return jsonify({"error": f"gender must be one of {sorted(VALID_GENDERS)}"}), 400
    if data["activity_level"] not in VALID_ACTIVITY:
        return jsonify({"error": f"activity_level must be one of {sorted(VALID_ACTIVITY)}"}), 400
    if data["goal"] not in VALID_GOALS:
        return jsonify({"error": f"goal must be one of {sorted(VALID_GOALS)}"}), 400
    diet_pref = data.get("dietary_preference", "none")
    if diet_pref not in VALID_DIET_PREFS:
        return jsonify({"error": f"dietary_preference must be one of {sorted(VALID_DIET_PREFS)}"}), 400

    try:
        age = int(data["age"])
        height_cm = float(data["height_cm"])
        weight_kg = float(data["weight_kg"])
    except (TypeError, ValueError):
        return jsonify({"error": "age, height_cm, weight_kg must be numeric"}), 400

    metrics = full_profile_metrics(
        weight_kg, height_cm, age, data["gender"], data["activity_level"], data["goal"]
    )

    profile_doc = {
        "user_id": user_id,
        "age": age,
        "gender": data["gender"],
        "height_cm": height_cm,
        "weight_kg": weight_kg,
        "activity_level": data["activity_level"],
        "goal": data["goal"],
        "dietary_preference": diet_pref,
        "updated_at": datetime.utcnow().isoformat(),
        **metrics,
    }

    profiles.update_one({"user_id": user_id}, {"$set": profile_doc}, upsert=True)
    profile_doc["_id"] = "saved"
    return jsonify(profile_doc), 200

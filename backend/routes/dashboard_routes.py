from datetime import date, timedelta
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from models.db import meal_logs, profiles

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


@dashboard_bp.get("")
def dashboard_no_slash():
    return dashboard()


@dashboard_bp.get("/")
@jwt_required()
def dashboard():
    user_id = get_jwt_identity()
    profile = profiles.find_one({"user_id": user_id})
    daily_target = profile["daily_calorie_target"] if profile else None
    macro_targets = profile["macro_targets"] if profile else None

    today = date.today()
    week_ago = today - timedelta(days=6)

    all_recent = list(meal_logs.find({
        "user_id": user_id,
        "date": {"$gte": week_ago.isoformat(), "$lte": today.isoformat()},
    }))

    # today's totals
    today_entries = [m for m in all_recent if m["date"] == today.isoformat()]
    today_totals = {
        "calories": sum(m["calories"] for m in today_entries),
        "protein_g": sum(m["protein_g"] for m in today_entries),
        "carbs_g": sum(m["carbs_g"] for m in today_entries),
        "fat_g": sum(m["fat_g"] for m in today_entries),
    }

    # last 7 days, day-by-day
    weekly = []
    for i in range(6, -1, -1):
        d = (today - timedelta(days=i)).isoformat()
        day_entries = [m for m in all_recent if m["date"] == d]
        weekly.append({
            "date": d,
            "calories": sum(m["calories"] for m in day_entries),
            "protein_g": sum(m["protein_g"] for m in day_entries),
            "carbs_g": sum(m["carbs_g"] for m in day_entries),
            "fat_g": sum(m["fat_g"] for m in day_entries),
        })

    return jsonify({
        "today": today_totals,
        "daily_calorie_target": daily_target,
        "macro_targets": macro_targets,
        "weekly": weekly,
        "profile_complete": profile is not None,
    }), 200

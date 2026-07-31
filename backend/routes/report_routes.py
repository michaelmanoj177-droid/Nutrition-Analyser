import os
import uuid
from datetime import date, timedelta
from flask import Blueprint, jsonify, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity

from config import Config
from models.db import meal_logs, profiles, reports, users
from bson import ObjectId
from services.pdf_report import generate_weekly_report_pdf

report_bp = Blueprint("reports", __name__, url_prefix="/api/reports")


@report_bp.get("/weekly")
def weekly_no_slash():
    return weekly_report()


@report_bp.get("/weekly/")
@jwt_required()
def weekly_report():
    user_id = get_jwt_identity()

    user = users.find_one({"_id": ObjectId(user_id)}) if _looks_like_oid(user_id) else users.find_one({"_id": user_id})
    user_name = user["name"] if user else "User"

    profile = profiles.find_one({"user_id": user_id})
    daily_target = profile["daily_calorie_target"] if profile else 2000
    goal = profile["goal"] if profile else "maintain"

    today = date.today()
    week_start = today - timedelta(days=6)

    entries = list(meal_logs.find({
        "user_id": user_id,
        "date": {"$gte": week_start.isoformat(), "$lte": today.isoformat()},
    }))

    daily_data = []
    for i in range(6, -1, -1):
        d = today - timedelta(days=i)
        day_entries = [m for m in entries if m["date"] == d.isoformat()]
        daily_data.append({
            "date": d.strftime("%a %m/%d"),
            "calories": sum(m["calories"] for m in day_entries),
            "protein_g": sum(m["protein_g"] for m in day_entries),
            "carbs_g": sum(m["carbs_g"] for m in day_entries),
            "fat_g": sum(m["fat_g"] for m in day_entries),
        })

    weight_trend = None
    if profile and profile.get("weight_kg"):
        # This MVP stores only the current weight on the profile (no
        # historical weight-log collection yet) - show the single point
        # we have rather than fabricating a trend.
        weight_trend = [{"date": today.isoformat(), "weight_kg": profile["weight_kg"]}]

    os.makedirs(os.path.join(Config.UPLOAD_FOLDER, "reports"), exist_ok=True)
    filename = f"weekly_report_{uuid.uuid4().hex}.pdf"
    output_path = os.path.join(Config.UPLOAD_FOLDER, "reports", filename)

    generate_weekly_report_pdf(
        output_path=output_path,
        user_name=user_name,
        week_start=week_start.strftime("%b %d"),
        week_end=today.strftime("%b %d, %Y"),
        daily_data=daily_data,
        daily_target=daily_target,
        goal=goal,
        weight_trend=weight_trend,
    )

    reports.insert_one({
        "user_id": user_id,
        "filename": filename,
        "week_start": week_start.isoformat(),
        "week_end": today.isoformat(),
    })

    return send_file(output_path, as_attachment=True,
                      download_name=f"nutrition_report_{today.isoformat()}.pdf",
                      mimetype="application/pdf")


def _looks_like_oid(s):
    return isinstance(s, str) and len(s) == 24

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from services.chatbot_service import generate_ai_response
from models.db import profiles

chatbot_bp = Blueprint("chatbot", __name__, url_prefix="/api/chatbot")

@chatbot_bp.post("/chat")
@jwt_required(optional=True)
def chat():
    data = request.get_json(silent=True) or {}
    user_query = data.get("message", "").strip()

    if not user_query:
        return jsonify({"error": "Message content is required"}), 400

    user_profile = None
    user_id = get_jwt_identity()
    if user_id:
        user_profile = profiles.find_one({"user_id": user_id})

    reply = generate_ai_response(user_query, user_profile)
    return jsonify({"reply": reply}), 200

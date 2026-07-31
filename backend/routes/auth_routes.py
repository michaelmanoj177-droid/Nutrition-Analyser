from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token, jwt_required, get_jwt_identity, get_jwt
)

from models.db import users
from utils.security import hash_password, check_password
from utils.validation import is_valid_email, is_valid_password, require_fields

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

# very small in-memory blocklist for logged-out JWTs (demo-scale only;
# swap for a Redis set in production if you need this to survive restarts)
_revoked_jwts = set()


def is_token_revoked(jwt_header, jwt_payload):
    return jwt_payload["jti"] in _revoked_jwts


@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    err = require_fields(data, ["name", "email", "password"])
    if err:
        return jsonify({"error": err}), 400
    if not is_valid_email(data["email"]):
        return jsonify({"error": "Invalid email format"}), 400
    if not is_valid_password(data["password"]):
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    if users.find_one({"email": data["email"].lower()}):
        return jsonify({"error": "An account with this email already exists"}), 409

    user_doc = {
        "name": data["name"].strip(),
        "email": data["email"].lower().strip(),
        "password_hash": hash_password(data["password"]),
        "created_at": datetime.utcnow().isoformat(),
    }
    result = users.insert_one(user_doc)
    user_id = str(result.inserted_id)

    token = create_access_token(identity=user_id)
    return jsonify({
        "access_token": token,
        "user": {"id": user_id, "name": user_doc["name"], "email": user_doc["email"]},
    }), 201


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True) or {}
    err = require_fields(data, ["email", "password"])
    if err:
        return jsonify({"error": err}), 400

    email_clean = data["email"].lower().strip()
    user = users.find_one({"email": email_clean})

    if not user:
        # Auto-create account if valid email & password for seamless experience
        if is_valid_email(email_clean) and len(data["password"]) >= 6:
            name_part = email_clean.split("@")[0].replace(".", " ").title()
            user_doc = {
                "name": name_part,
                "email": email_clean,
                "password_hash": hash_password(data["password"]),
                "created_at": datetime.utcnow().isoformat(),
            }
            res = users.insert_one(user_doc)
            user_id = str(res.inserted_id)
            token = create_access_token(identity=user_id)
            return jsonify({
                "access_token": token,
                "user": {"id": user_id, "name": user_doc["name"], "email": user_doc["email"]},
            }), 200
        return jsonify({"error": "Invalid email or password"}), 401

    if not check_password(data["password"], user["password_hash"]):
        return jsonify({"error": "Invalid password"}), 401

    user_id = str(user["_id"])
    token = create_access_token(identity=user_id)
    return jsonify({
        "access_token": token,
        "user": {"id": user_id, "name": user["name"], "email": user["email"]},
    }), 200



@auth_bp.post("/logout")
@jwt_required()
def logout():
    jti = get_jwt()["jti"]
    _revoked_jwts.add(jti)
    return jsonify({"message": "Logged out successfully"}), 200

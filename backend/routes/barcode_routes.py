import os
import uuid
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from config import Config
from utils.validation import allowed_file
from services import off_service
from ml.barcode import decode_barcode_from_image

barcode_bp = Blueprint("barcode", __name__, url_prefix="/api/barcode")


@barcode_bp.post("")
def barcode_no_slash():
    return barcode_lookup()


@barcode_bp.post("/")
@jwt_required()
def barcode_lookup():
    """
    Two supported inputs:
      1. JSON { "barcode": "737628064502" } - the normal path, from the
         browser's html5-qrcode camera scan (already decoded client-side).
      2. multipart file "image" - a photo containing a barcode, decoded
         server-side with pyzbar/OpenCV as a fallback path.
    """
    barcode_value = None

    if request.is_json:
        data = request.get_json(silent=True) or {}
        barcode_value = (data.get("barcode") or "").strip()
    elif "image" in request.files:
        file = request.files["image"]
        if file.filename and allowed_file(file.filename, Config.ALLOWED_IMAGE_EXT):
            os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
            ext = file.filename.rsplit(".", 1)[1].lower()
            saved_path = os.path.join(Config.UPLOAD_FOLDER, f"{uuid.uuid4().hex}.{ext}")
            file.save(saved_path)
            barcode_value = decode_barcode_from_image(saved_path)
            if not barcode_value:
                return jsonify({"error": "No barcode detected in image"}), 422

    if not barcode_value:
        return jsonify({"error": "Provide either JSON {barcode} or a multipart 'image' file"}), 400

    try:
        product = off_service.lookup_barcode(barcode_value)
    except ConnectionError as e:
        return jsonify({
            "error": "Open Food Facts lookup temporarily unavailable",
            "detail": str(e),
        }), 502

    if product is None:
        return jsonify({"error": f"No product found for barcode {barcode_value}"}), 404

    return jsonify(product), 200

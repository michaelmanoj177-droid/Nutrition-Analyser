import os
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from routes.auth_routes import auth_bp, is_token_revoked
from routes.profile_routes import profile_bp
from routes.meal_routes import meal_bp
from routes.dashboard_routes import dashboard_bp
from routes.predict_routes import predict_bp
from routes.barcode_routes import barcode_bp
from routes.report_routes import report_bp
from routes.chatbot_routes import chatbot_bp
from routes.meal_analysis_routes import meal_analysis_bp


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    app.config["MAX_CONTENT_LENGTH"] = Config.MAX_CONTENT_LENGTH

    CORS(app, origins=Config.CORS_ORIGINS, supports_credentials=True)

    jwt = JWTManager(app)
    jwt.token_in_blocklist_loader(is_token_revoked)

    os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)

    app.register_blueprint(auth_bp)
    app.register_blueprint(profile_bp)
    app.register_blueprint(meal_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(predict_bp)
    app.register_blueprint(barcode_bp)
    app.register_blueprint(report_bp)
    app.register_blueprint(chatbot_bp)
    app.register_blueprint(meal_analysis_bp)



    @app.get("/")
    def index():
        return jsonify({
            "message": "Nutrition Analyzer API Server is running.",
            "frontend_url": "http://localhost:5173",
            "health_check": "/api/health"
        }), 200

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "db_mode": "mongomock (in-memory)" if Config.USE_MOCK_DB else "mongodb"}), 200


    @app.errorhandler(413)
    def too_large(e):
        return jsonify({"error": "File too large (max 8MB)"}), 413

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "Not found"}), 404

    @app.errorhandler(500)
    def server_error(e):
        return jsonify({"error": "Internal server error"}), 500

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

"""
Single source of truth for the Mongo (or mongomock) client + collections.
Import `db` from here everywhere else - never open a second connection.
"""
from config import Config

if Config.USE_MOCK_DB:
    import mongomock
    _client = mongomock.MongoClient()
else:
    from pymongo import MongoClient
    _client = MongoClient(Config.MONGO_URI)

db = _client.get_database("nutrition_analyzer")

users = db.users
profiles = db.profiles
meal_logs = db.meal_logs
food_predictions = db.food_predictions
reports = db.reports

# Helpful indexes (mongomock supports create_index too)
users.create_index("email", unique=True)
meal_logs.create_index([("user_id", 1), ("date", 1)])

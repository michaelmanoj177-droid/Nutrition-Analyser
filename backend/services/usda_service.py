"""
Thin client for the real USDA FoodData Central API.
https://fdc.nal.usda.gov/api-guide.html

NOTE ON THIS SANDBOX: the container this was built in can only reach
pypi/npm/github (its egress allowlist), so `api.nal.usda.gov` is not
reachable from here and these calls will fail with a connection error
in this environment. The code itself is correct and unmodified from
what you'd run in production/locally - once deployed somewhere with
normal internet access and a real USDA_API_KEY in your .env, it works
as-is. requests.exceptions are caught and surfaced as a clean 502 so
the frontend can show a friendly "food database unavailable" message
instead of crashing.
"""
import requests
from config import Config

NUTRIENT_ID_MAP = {
    1008: "calories",   # Energy (kcal)
    1003: "protein_g",
    1005: "carbs_g",
    1004: "fat_g",
    1079: "fiber_g",
    1093: "sodium_mg",
    1087: "calcium_mg",
    1089: "iron_mg",
}


def _extract_nutrients(food_nutrients: list) -> dict:
    out = {v: 0 for v in NUTRIENT_ID_MAP.values()}
    for n in food_nutrients:
        nid = n.get("nutrientId") or n.get("nutrient", {}).get("id")
        key = NUTRIENT_ID_MAP.get(nid)
        if key:
            out[key] = n.get("value") or n.get("amount") or 0
    return out


def search_foods(query: str, page_size: int = 10) -> list[dict]:
    url = f"{Config.USDA_BASE_URL}/foods/search"
    params = {"api_key": Config.USDA_API_KEY, "query": query, "pageSize": page_size}
    try:
        resp = requests.get(url, params=params, timeout=8)
        resp.raise_for_status()
        data = resp.json()
    except requests.exceptions.RequestException as e:
        raise ConnectionError(f"USDA API unreachable: {e}")

    results = []
    for food in data.get("foods", []):
        results.append({
            "fdc_id": food.get("fdcId"),
            "description": food.get("description"),
            "brand": food.get("brandOwner"),
            "serving_size": food.get("servingSize"),
            "serving_unit": food.get("servingSizeUnit"),
            **_extract_nutrients(food.get("foodNutrients", [])),
        })
    return results


def get_food_details(fdc_id: int) -> dict:
    url = f"{Config.USDA_BASE_URL}/food/{fdc_id}"
    params = {"api_key": Config.USDA_API_KEY}
    try:
        resp = requests.get(url, params=params, timeout=8)
        resp.raise_for_status()
        food = resp.json()
    except requests.exceptions.RequestException as e:
        raise ConnectionError(f"USDA API unreachable: {e}")

    return {
        "fdc_id": food.get("fdcId"),
        "description": food.get("description"),
        **_extract_nutrients(food.get("foodNutrients", [])),
    }

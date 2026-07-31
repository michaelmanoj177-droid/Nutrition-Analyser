"""
BMI / BMR / TDEE / daily calorie target calculations.
Uses the Mifflin-St Jeor equation for BMR (more accurate than Harris-Benedict
for most modern populations).
"""

ACTIVITY_MULTIPLIERS = {
    "sedentary": 1.2,       # little or no exercise
    "light": 1.375,         # light exercise 1-3 days/week
    "moderate": 1.55,       # moderate exercise 3-5 days/week
    "active": 1.725,        # hard exercise 6-7 days/week
    "very_active": 1.9,     # very hard exercise + physical job
}

GOAL_ADJUSTMENTS = {
    "lose_weight": -500,     # ~0.5kg/week deficit
    "maintain": 0,
    "gain_weight": 500,
}


def calculate_bmi(weight_kg: float, height_cm: float) -> float:
    height_m = height_cm / 100
    return round(weight_kg / (height_m ** 2), 1)


def bmi_category(bmi: float) -> str:
    if bmi < 18.5:
        return "underweight"
    if bmi < 25:
        return "normal"
    if bmi < 30:
        return "overweight"
    return "obese"


def calculate_bmr(weight_kg: float, height_cm: float, age: int, gender: str) -> float:
    # Mifflin-St Jeor
    base = (10 * weight_kg) + (6.25 * height_cm) - (5 * age)
    if gender == "male":
        return round(base + 5, 1)
    elif gender == "female":
        return round(base - 161, 1)
    return round(base - 78, 1)  # average offset for "other"/unspecified


def calculate_tdee(bmr: float, activity_level: str) -> float:
    multiplier = ACTIVITY_MULTIPLIERS.get(activity_level, 1.2)
    return round(bmr * multiplier, 1)


def calculate_daily_target(tdee: float, goal: str) -> float:
    adjustment = GOAL_ADJUSTMENTS.get(goal, 0)
    return round(max(tdee + adjustment, 1200), 1)  # never recommend under 1200 kcal


def full_profile_metrics(weight_kg, height_cm, age, gender, activity_level, goal):
    bmi = calculate_bmi(weight_kg, height_cm)
    bmr = calculate_bmr(weight_kg, height_cm, age, gender)
    tdee = calculate_tdee(bmr, activity_level)
    target = calculate_daily_target(tdee, goal)
    return {
        "bmi": bmi,
        "bmi_category": bmi_category(bmi),
        "bmr": bmr,
        "tdee": tdee,
        "daily_calorie_target": target,
        # simple macro split: 30% protein / 40% carbs / 30% fat by calories
        "macro_targets": {
            "protein_g": round((target * 0.30) / 4, 1),
            "carbs_g": round((target * 0.40) / 4, 1),
            "fat_g": round((target * 0.30) / 9, 1),
        },
    }

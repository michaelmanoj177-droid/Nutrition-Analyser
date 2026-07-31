"""
AI Nutrition Assistant Chatbot Service
Provides intelligent, context-aware diet plan suggestions, macro guidance, and health Q&A.
"""

def generate_ai_response(user_query: str, user_profile: dict = None) -> str:
    query_lower = user_query.lower()

    # User Profile Context String if available
    profile_ctx = ""
    if user_profile:
        goal = user_profile.get("goal", "maintain").replace("_", " ")
        target = user_profile.get("daily_calorie_target", 2000)
        diet = user_profile.get("dietary_preference", "none")
        profile_ctx = f" (Tailored for your goal: {goal}, Target: {target} kcal/day, Diet: {diet})"

    # 1. Diet Plan Suggestions
    if "diet plan" in query_lower or "diet suggestion" in query_lower or "meal plan" in query_lower or "what should i eat" in query_lower:
        return f"""### 🥗 Recommended 3D Diet Plan{profile_ctx}

Here is a balanced, nutrient-dense daily meal plan designed for optimal energy and macro distribution:

#### 🌅 Breakfast (High Protein & Fiber)
- **Oatmeal with Whey Protein & Berries** (1 cup oats, 1 scoop protein powder, 1/2 cup blueberries)
- **2 Boiled Eggs** or scrambled egg whites
- **Nutrition**: ~450 kcal | 35g Protein | 48g Carbs | 10g Fat

#### ☀️ Lunch (Lean Muscle Fuel)
- **Grilled Chicken Breast or Tofu Bowl** (180g chicken/tofu, 1 cup quinoa/brown rice, roasted broccoli & bell peppers)
- **Olive Oil Drizzle** (1 tsp)
- **Nutrition**: ~550 kcal | 45g Protein | 50g Carbs | 14g Fat

#### 🌆 Afternoon Snack (Pre-Workout Boost)
- **Greek Yogurt with Honey & Almonds** (200g 0% Greek yogurt, 1 tbsp honey, 15g almonds)
- **1 Medium Banana**
- **Nutrition**: ~300 kcal | 22g Protein | 38g Carbs | 6g Fat

#### 🌙 Dinner (Recovery & Satiety)
- **Baked Salmon or Lentil Curry** (180g salmon or 1.5 cups lentil dahl)
- **Steamed Asparagus or Mixed Salad Greens**
- **Sweet Potato Mash** (150g)
- **Nutrition**: ~520 kcal | 38g Protein | 40g Carbs | 18g Fat

---
💡 **Pro Tip**: Drink 3-4 Liters of water throughout the day and log your meals in the **Meal History** tab to track real-time progress!"""

    # 2. Weight Loss Queries
    if "weight loss" in query_lower or "lose weight" in query_lower or "fat loss" in query_lower or "burn fat" in query_lower:
        return f"""### 🔥 AI Fat Loss Strategy{profile_ctx}

To lose body fat effectively while preserving lean muscle mass, follow these core principles:

1. **Calorie Deficit**: Aim for a **300-500 kcal daily deficit** below your TDEE (Total Daily Energy Expenditure).
2. **High Protein Intake**: Consume **1.8g - 2.2g of protein per kg of body weight** to maintain satiety and preserve muscle.
3. **Prioritize Fiber**: Eat 25g-35g of dietary fiber daily (chia seeds, oats, leafy greens, berries).
4. **Hydration**: Drink 500ml of water 15 minutes before meals to naturally regulate appetite.

#### 🍽️ Quick Fat-Burn Snack Ideas:
- Cottage cheese with sliced cucumber and cracked black pepper
- Hard-boiled eggs with sea salt
- Apple slices with 1 tbsp natural peanut butter"""

    # 3. Muscle Gain & Bulking Queries
    if "muscle" in query_lower or "gain weight" in query_lower or "bulk" in query_lower or "protein" in query_lower:
        return f"""### 💪 Muscle Hypertrophy & Protein Guide{profile_ctx}

For maximum muscle growth and strength recovery:

- **Protein Requirement**: Aim for **2.0g - 2.4g of protein per kg** of body weight daily.
- **Calorie Surplus**: Maintain a slight surplus of **250 - 400 kcal/day** above maintenance.
- **Post-Workout Window**: Consume 30g-40g of fast-digesting protein (whey, egg whites, or soy isolate) with 50g of complex carbs within 60 minutes after training.

#### 🥩 Top High-Protein Foods:
- Chicken Breast (31g protein per 100g)
- Salmon & Tuna (25g protein per 100g)
- Eggs & Egg Whites (6g protein per large egg)
- Greek Yogurt & Cottage Cheese (10-18g per 100g)
- Lentils & Chickpeas (9g protein per 100g cooked)"""

    # 4. Keto / Low-Carb Queries
    if "keto" in query_lower or "low carb" in query_lower:
        return f"""### 🥑 Keto & Low-Carb Matrix Guide{profile_ctx}

Under a ketogenic protocol:
- **Net Carbs**: Under **20g - 30g per day**
- **Fats**: 70-75% of total calories
- **Protein**: 20-25% of total calories

#### 🥓 Ideal Keto Foods:
- Avocados, Extra Virgin Olive Oil, Butter, Macadamia Nuts
- Wild Salmon, Beef Ribeye, Eggs, Bacon
- Spinach, Kale, Zucchini, Cauliflower Rice"""

    # 5. Pre-Workout & Post-Workout Nutrition
    if "workout" in query_lower or "exercise" in query_lower or "gym" in query_lower:
        return f"""### 🏋️ Pre & Post-Workout Nutrition Protocol

#### ⚡ Pre-Workout (60-90 mins before):
- Complex carbs + moderate protein (e.g. Oatmeal with banana & almond butter).
- Provides sustained glycogen release without stomach discomfort.

#### 🔄 Post-Workout (Within 45 mins):
- Fast carbs + lean protein (e.g. Whey protein shake + rice cakes or berries).
- Accelerates muscle protein synthesis and glycogen resynthesis."""

    # 6. Default AI Assistant Answer for General Questions
    return f"""### 🤖 AI Nutrition Assistant{profile_ctx}

Thank you for your question! Here are key recommendations based on your nutrition matrix:

1. **Macro Balance**: Maintain a ratio of **40% Carbs, 30% Protein, and 30% Healthy Fats** for sustained vitality.
2. **Hydration Target**: Ensure at least **3 Liters** of water daily for optimal nutrient transport and metabolic rate.
3. **Micronutrient Density**: Incorporate at least 3 servings of colorful vegetables and 2 servings of whole fruits daily.
4. **Food Scanning**: Use the **Scan Food** or **Barcode** features to log intake and verify calories accurately.

Feel free to ask me about:
- *"Suggest a 2000 kcal high-protein diet plan"*
- *"How to lose weight effectively?"*
- *"Best post-workout meal ideas"*
- *"What are good keto foods?"*"""

"""Plain text content shown on the review / booking pages (no Django imports on purpose)."""
DURATION_MIN = 90
WORKOUT_NAME = "Gym Workout"

INSTRUCTIONS = [
    "Arrive on time and check in before class.",
    "Wear comfortable, breathable clothes and proper shoes (if required).",
    "Follow the instructor’s guidance at all times.",
    "Warm up before and stretch after your session.",
    "Maintain hygiene and keep the area clean.",
    "Listen to your body - stop if you feel discomfort.",
    "Enjoy your workout and stay consistent!",
]

BRING = [  # (label, icon key used by static/core/js/icons.js)
    ("Mobile Phone", "phone"),
    ("Water Bottle", "bottle"),
    ("Shoe", "shoe"),
    ("Towel", "towel"),
    ("Face Mask", "mask"),
]


# ---- Profile page. For now this is one fixed person; once there is a login these come from the user's account.
PROFILE = {
    "name": "Mohit Hasija",
    "fitpass_id": "122917072420",
    "height_cm": 188,
    "weight_kg": 117.5,
    "member_since": "Jul 2024",
    "membership_ends": "11 Mar, 2027",
}


def profile_facts():
    """Height as feet'inches", weight and BMI worked out from the numbers above."""
    cm, kg = PROFILE["height_cm"], PROFILE["weight_kg"]
    feet, inches = divmod(round(cm / 2.54), 12)
    return {"height": f"{feet}'{inches}\"", "weight": f"{kg:g}", "bmi": round(kg / (cm / 100) ** 2, 1)}


PROFILE_MAIN = [  # key, title, subtitle, icon (see static/core/js/profile.js)
    {"key": "bookings", "title": "My Bookings", "sub": "Check your past workout reservations & upcoming workouts", "icon": "calendar"},
    {"key": "hra", "title": "Health Risk Assessment (HRA)", "sub": "Your health, lifestyle, and diet preferences", "icon": "hra"},
    {"key": "fitcash", "title": "FITCASH and Rewards", "sub": "", "balance": "0", "icon": "cash"},
    {"key": "apps", "title": "Third-party app connections", "sub": "Sync your data with other apps to track your workouts and overall health.", "icon": "connect"},
    {"key": "orders", "title": "My Orders", "sub": "Check all your transactions on the FITPASS and web", "icon": "bag"},
    {"key": "addresses", "title": "My Addresses", "sub": "Your delivery addresses for store orders", "icon": "pin"},
    {"key": "tracker", "title": "Health Tracker", "sub": "Track your heart rate, steps, water intake, and weight with ease. Stay consistent and take charge of your health journey!", "icon": "tracker"},
    {"key": "abha", "title": "ABHA Profile", "sub": "Create your ABHA profile and access health services", "icon": "abha"},
    {"key": "payments", "title": "Payment Methods", "sub": "Manage your saved cards, UPI and other payment options", "icon": "payment"},
]
PROFILE_OTHERS = [
    {"key": "settings", "title": "App Settings & Notifications", "sub": "", "icon": "settings"},
    {"key": "help", "title": "Help  & Support", "sub": "", "icon": "help"},
    {"key": "about", "title": "About", "sub": "", "icon": "about"},
    {"key": "terms", "title": "Terms & Conditions", "sub": "", "icon": "terms"},
    {"key": "subterms", "title": "Subscription Terms & Conditions", "sub": "", "icon": "terms"},
    {"key": "privacy", "title": "Privacy Policy", "sub": "", "icon": "abha"},
]

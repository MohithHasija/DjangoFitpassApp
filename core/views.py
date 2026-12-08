from django.shortcuts import render

SERVICES = [
    ("Fitpass", "fitpass"), ("Sports", "sports"),
    ("Fitfeast", "fitfeast"), ("Fitcoach", "fitcoach"),
    ("Store", "store"), ("Fitpass-TV", "fitpass-tv"),
    ("Fitheal", "fitheal"), ("ABHA", "abha"),
]
CATEGORIES = [  # column-major order: two rows scroll sideways
    ("HIIT", "hiit"), ("Cardio", "cardio"), ("Yoga", "yoga"), ("MMA", "mma"),
    ("Gym workouts", "gym"), ("Zumba", "zumba"), ("Swimming", "swimming"),
    ("Dance", "dance"), ("Body tone", "bodytone"), ("Spin n RPM", "spin"),
    ("Pilates", "pilates"), ("Abs", "abs"),
]

def home(request):
    return render(request, "core/home.html", {"services": SERVICES, "categories": CATEGORIES})

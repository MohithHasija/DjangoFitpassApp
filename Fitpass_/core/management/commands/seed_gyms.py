from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand

from core.models import Gym

# (name, area, rating, lat offset, lon offset) - offsets are roughly 0.3 km to 3 km from the point you give.
DEMO = [
    ("Demo Iron Fitness", "Demo area 1", 5.0, 0.003, 0.002),
    ("Demo Titan Zone", "Demo area 2", 4.8, -0.006, 0.004),
    ("Demo Flex Studio", "Demo area 3", 4.6, 0.009, -0.005),
    ("Demo Pulse Gym", "Demo area 4", 4.9, -0.012, -0.008),
    ("Demo Beast Mode", "Demo area 5", 4.3, 0.015, 0.011),
    ("Demo Zen Yoga & Fitness", "Demo area 6", 4.7, -0.018, 0.013),
    ("Demo Power House", "Demo area 7", 4.5, 0.022, -0.016),
    ("Demo Fit Factory", "Demo area 8", 4.4, -0.026, -0.019),
]


class Command(BaseCommand):
    help = "Create (or with --delete remove) demo gyms around a point so the 'Near You' row has data."

    def add_arguments(self, parser):
        parser.add_argument("--lat", type=float)
        parser.add_argument("--lon", type=float)
        parser.add_argument("--delete", action="store_true", help="remove the demo gyms again")

    def handle(self, *args, **opts):
        if opts["delete"]:
            n, _ = Gym.objects.filter(name__startswith="Demo ").delete()
            self.stdout.write(f"Removed {n} demo gym(s).")
            return
        if opts["lat"] is None or opts["lon"] is None:
            self.stderr.write("Give --lat and --lon, e.g. --lat 22.7196 --lon 75.8577")
            return
        img_dir = Path(__file__).resolve().parents[2] / "static" / "core" / "img" / "gyms"
        made = 0
        for i, (name, area, rating, dlat, dlon) in enumerate(DEMO):
            if Gym.objects.filter(name=name).exists():
                continue
            gym = Gym(name=name, area=area, rating=rating,
                      latitude=opts["lat"] + dlat, longitude=opts["lon"] + dlon)
            src = img_dir / ("gym1.jpg" if i % 2 == 0 else "gym2.jpg")
            gym.photo.save(src.name, ContentFile(src.read_bytes()), save=False)
            gym.save()
            made += 1
        self.stdout.write(f"Created {made} demo gym(s).")

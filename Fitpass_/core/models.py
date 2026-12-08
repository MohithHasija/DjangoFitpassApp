from django.core.validators import MaxValueValidator, MinValueValidator
import random
from datetime import timedelta

from django.db import models


class Gym(models.Model):
    """One partner gym. Each field below becomes a column in the database table."""
    name = models.CharField(max_length=120)
    area = models.CharField(max_length=160, blank=True, help_text="Locality / address line")
    photo = models.ImageField(upload_to="gyms/photos/")
    logo = models.ImageField(upload_to="gyms/logos/", blank=True)
    rating = models.DecimalField(
        max_digits=2, decimal_places=1, null=True, blank=True,
        validators=[MinValueValidator(0), MaxValueValidator(5)],
    )
    latitude = models.FloatField(validators=[MinValueValidator(-90), MaxValueValidator(90)])
    longitude = models.FloatField(validators=[MinValueValidator(-180), MaxValueValidator(180)])
    is_active = models.BooleanField(default=True, help_text="Untick to hide the gym from the app")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name

    @property
    def initials(self):
        """'Gold's Gym' -> 'GG'. Shown when a gym has no logo uploaded."""
        return "".join(w[0] for w in self.name.split()[:2]).upper()


class Booking(models.Model):
    """One scheduled session. Until we have user accounts, a booking belongs to the browser session that made it."""
    ONGOING_FOR = timedelta(minutes=5)     # how long "Workout in progress" shows after the QR scan (testing value; the real app uses the 90-minute session)
    HIGHLIGHT_FOR = timedelta(minutes=5)   # how long the "Gym Workout at ... Manage" strip shows on the booking page

    class Status(models.TextChoices):
        SCHEDULED = "scheduled", "Scheduled"
        CHECKED_IN = "checked_in", "Checked in"
        CANCELLED = "cancelled", "Cancelled"      # nothing sets this yet; the My bookings counts already understand it

    number = models.PositiveIntegerField(unique=True, editable=False)
    gym = models.ForeignKey(Gym, on_delete=models.CASCADE, related_name="bookings")
    session_key = models.CharField(max_length=64, db_index=True, blank=True)
    workout = models.CharField(max_length=80, default="Gym Workout")
    date = models.DateField()
    time = models.TimeField()
    duration_min = models.PositiveSmallIntegerField(default=90)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.SCHEDULED)
    created_at = models.DateTimeField(auto_now_add=True)
    checked_in_at = models.DateTimeField(null=True, blank=True)   # set when the gym QR code is scanned
    scanned_code = models.CharField(max_length=500, blank=True)    # what the QR code said (kept for reference)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"#{self.number} {self.gym.name} {self.date} {self.time:%H:%M}"

    def save(self, *args, **kwargs):
        if not self.number:   # an 8-digit booking number, like 21106946
            for _ in range(50):
                n = random.randint(20_000_000, 29_999_999)
                if not Booking.objects.filter(number=n).exists():
                    self.number = n
                    break
        super().save(*args, **kwargs)

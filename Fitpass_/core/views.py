from django.shortcuts import get_object_or_404, render

SERVICES = [  # (label, image slug, url name or "" if the page isn't built yet)
    ("Fitpass", "fitpass", "fitness_centres"), ("Sports", "sports", ""),
    ("Fitfeast", "fitfeast", ""), ("Fitcoach", "fitcoach", ""),
    ("Store", "store", ""), ("Fitpass-TV", "fitpass-tv", ""),
    ("Fitheal", "fitheal", ""), ("ABHA", "abha", ""),
]
CATEGORIES = [  # column-major order: two rows scroll sideways on the home page
    ("HIIT", "hiit"), ("Cardio", "cardio"), ("Yoga", "yoga"), ("MMA", "mma"),
    ("Gym Workouts", "gym"), ("Zumba", "zumba"), ("Swimming", "swimming"),
    ("Dance", "dance"), ("Body Tone", "bodytone"), ("Spin N RPM", "spin"),
    ("Pilates", "pilates"), ("Abs", "abs"),
]

def home(request):
    return render(request, "core/home.html", {"services": SERVICES, "categories": CATEGORIES})


def fitness_centres(request):
    """The page that opens when you tap FITPASS on the home page."""
    return render(request, "core/fitness.html", {"categories": CATEGORIES})


# ---- JSON endpoint used by the "Fitness Centres Near You" section -------------
from django.http import JsonResponse
from django.urls import reverse

import json
from datetime import date, timedelta

from django.db.models import Q
from django.shortcuts import redirect
from django.utils import timezone
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_POST

from . import booking_rules, content
from .models import Booking, Gym


def gyms_api(request):
    """GET /api/gyms/  ->  {"gyms": [every active gym, in the order they were added]}"""
    gyms = []
    for g in Gym.objects.filter(is_active=True).order_by("id"):
        gyms.append({
            "id": g.id,
            "url": reverse("gym_detail", args=[g.id]),
            "name": g.name,
            "area": g.area,
            "rating": float(g.rating) if g.rating is not None else None,
            "photo": g.photo.url if g.photo else None,
            "logo": g.logo.url if g.logo else None,
        })
    return JsonResponse({"gyms": gyms})


def gym_detail(request, pk):
    """The "Book a session" page for one gym: /gym/<id>/"""
    gym = get_object_or_404(Gym, pk=pk, is_active=True)
    return render(request, "core/book.html", {"gym": gym})


def _session_key(request):
    """Who is booking? Until we have logins, the browser session identifies the visitor."""
    if not request.session.session_key:
        request.session.create()
    return request.session.session_key


@ensure_csrf_cookie   # make sure the browser receives the CSRF cookie the swipe needs
def gym_review(request, pk):
    """'Review and confirm' page: /gym/<id>/review/?date=2026-11-26&time=10:00"""
    gym = get_object_or_404(Gym, pk=pk, is_active=True)
    slot = booking_rules.parse_slot(request.GET.get("date"), request.GET.get("time"), date.today())
    if not slot:
        return redirect("gym_detail", pk=gym.pk)
    day, at = slot
    return render(request, "core/review.html", {
        "gym": gym, "date": day.isoformat(), "time": at.strftime("%H:%M"),
        "instructions": content.INSTRUCTIONS, "bring": content.BRING,
        "duration": content.DURATION_MIN, "workout": content.WORKOUT_NAME,
    })


@require_POST
def gym_book(request, pk):
    """POST {"date": "...", "time": "..."} -> creates the booking (the swipe-to-confirm)."""
    gym = get_object_or_404(Gym, pk=pk, is_active=True)
    try:
        body = json.loads(request.body or b"{}")
        slot = booking_rules.parse_slot(body.get("date"), body.get("time"), date.today())
    except (ValueError, AttributeError):
        slot = None
    if not slot:
        return JsonResponse({"error": "invalid slot"}, status=400)
    day, at = slot
    key = _session_key(request)
    # a double swipe must not create two bookings: reuse an identical one made in the last 5 minutes
    recent = timezone.now() - Booking.HIGHLIGHT_FOR
    booking = Booking.objects.filter(session_key=key, gym=gym, date=day, time=at, created_at__gte=recent).first()
    created = booking is None
    if created:
        booking = Booking.objects.create(
            gym=gym, session_key=key, date=day, time=at,
            workout=content.WORKOUT_NAME, duration_min=content.DURATION_MIN)
    return JsonResponse({"number": booking.number, "url": reverse("booking_detail", args=[booking.number])},
                        status=201 if created else 200)


def booking_detail(request, number):
    """The booking page (shown right after confirming)."""
    booking = get_object_or_404(Booking, number=number, session_key=_session_key(request))
    return render(request, "core/booking.html", {
        "booking": booking, "gym": booking.gym,
        "date": booking.date.isoformat(), "time": booking.time.strftime("%H:%M"),
        "instructions": content.INSTRUCTIONS, "bring": content.BRING,
    })


def gym_active_bookings(request, pk):
    """Bookings made in the last 5 minutes at this gym by this visitor (drives the pink strip on the slot list)."""
    rows = []
    key = request.session.session_key
    if key:
        now = timezone.now()
        for b in Booking.objects.filter(gym_id=pk, session_key=key, status=Booking.Status.SCHEDULED,
                                        created_at__gte=now - Booking.HIGHLIGHT_FOR):
            left = int((b.created_at + Booking.HIGHLIGHT_FOR - now).total_seconds())
            if left > 0:
                rows.append({"number": b.number, "date": b.date.isoformat(), "time": b.time.strftime("%H:%M"),
                             "seconds_left": left, "url": reverse("booking_detail", args=[b.number])})
    response = JsonResponse({"bookings": rows})
    response["Cache-Control"] = "no-store"
    return response


def upcoming_bookings(request):
    """Cards for the bottom of the home page, for this visitor:
       - "upcoming": scheduled but not scanned yet  -> "Get Ready" + Scan QR
       - "ongoing":  scanned at the gym recently    -> "Workout in progress" (for Booking.ONGOING_FOR after the scan)
    The page itself decides when an upcoming session is over, using the phone's clock."""
    rows = []
    key = request.session.session_key
    if key:
        now = timezone.now()
        floor = date.today() - timedelta(days=1)
        qs = Booking.objects.filter(session_key=key).filter(
            Q(status=Booking.Status.SCHEDULED, date__gte=floor)
            | Q(status=Booking.Status.CHECKED_IN, checked_in_at__gte=now - Booking.ONGOING_FOR)
        ).select_related("gym").order_by("date", "time")
        for b in qs:
            ongoing = b.status == Booking.Status.CHECKED_IN
            left = int((b.checked_in_at + Booking.ONGOING_FOR - now).total_seconds()) if ongoing else None
            if ongoing and left <= 0:
                continue
            rows.append({
                "state": "ongoing" if ongoing else "upcoming", "seconds_left": left,
                "number": b.number, "date": b.date.isoformat(), "time": b.time.strftime("%H:%M"),
                "duration_min": b.duration_min, "workout": b.workout,
                "gym_name": b.gym.name, "area": b.gym.area, "initials": b.gym.initials,
                "logo": b.gym.logo.url if b.gym.logo else None,
                "url": reverse("booking_detail", args=[b.number]),
                "scan_url": reverse("booking_scan", args=[b.number]),
            })
    response = JsonResponse({"bookings": rows})
    response["Cache-Control"] = "no-store"
    return response


def booking_scan(request, number):
    """Camera page: scan the QR code at the gym."""
    booking = get_object_or_404(Booking, number=number, session_key=_session_key(request))
    if booking.status == Booking.Status.CHECKED_IN:
        return redirect("booking_enjoy", number=booking.number)
    return render(request, "core/scan.html", {"booking": booking, "gym": booking.gym})


@require_POST
def booking_check_in(request, number):
    """POST {"code": "<text of the scanned QR>"}. For now ANY scanned code is accepted."""
    booking = get_object_or_404(Booking, number=number, session_key=_session_key(request))
    try:
        body = json.loads(request.body or b"{}")
    except ValueError:
        body = {}
    if not isinstance(body, dict):
        body = {}
    if booking.status == Booking.Status.SCHEDULED:
        booking.status = Booking.Status.CHECKED_IN
        booking.checked_in_at = timezone.now()
        booking.scanned_code = str(body.get("code", ""))[:500]
        booking.save(update_fields=["status", "checked_in_at", "scanned_code"])
    return JsonResponse({"url": reverse("booking_enjoy", args=[booking.number])})


def booking_enjoy(request, number):
    """'Enjoy your session!' page (only after a successful scan)."""
    booking = get_object_or_404(Booking, number=number, session_key=_session_key(request))
    if booking.status != Booking.Status.CHECKED_IN:
        return redirect("booking_scan", number=booking.number)
    return render(request, "core/enjoy.html", {"booking": booking, "gym": booking.gym})


def profile(request):
    """Profile & settings page (opens from the avatar on the home page)."""
    def with_links(rows):   # only My Bookings leads somewhere so far
        return [dict(r, href=reverse("my_bookings") if r["key"] == "bookings" else "#") for r in rows]
    return render(request, "core/profile.html", {
        "profile": content.PROFILE, "facts": content.profile_facts(),
        "main": with_links(content.PROFILE_MAIN), "others": with_links(content.PROFILE_OTHERS),
    })


def my_bookings(request):
    """My bookings page: the list itself is drawn by my_bookings.js from my_bookings_api."""
    return render(request, "core/my_bookings.html")


def my_bookings_api(request):
    """Every booking of this visitor, newest first, plus the three counts shown at the top."""
    rows = []
    key = request.session.session_key
    if key:
        now = timezone.now()
        for b in Booking.objects.filter(session_key=key).select_related("gym").order_by("-date", "-time"):
            left = None
            if b.status == Booking.Status.CHECKED_IN and b.checked_in_at:
                secs = int((b.checked_in_at + Booking.ONGOING_FOR - now).total_seconds())
                left = secs if secs > 0 else None
            rows.append({
                "number": b.number, "date": b.date.isoformat(), "time": b.time.strftime("%H:%M"),
                "status": b.status, "ongoing_left": left,
                "checked_in_at": b.checked_in_at.replace(microsecond=0).isoformat() if b.checked_in_at else None,
                "duration_min": b.duration_min, "workout": b.workout,
                "gym_name": b.gym.name, "area": b.gym.area, "initials": b.gym.initials,
                "logo": b.gym.logo.url if b.gym.logo else None,
                "url": reverse("booking_detail", args=[b.number]),
            })
    cancelled = sum(1 for r in rows if r["status"] == Booking.Status.CANCELLED)
    response = JsonResponse({"counts": {"total": len(rows), "confirmed": len(rows) - cancelled, "cancelled": cancelled}, "bookings": rows})
    response["Cache-Control"] = "no-store"
    return response

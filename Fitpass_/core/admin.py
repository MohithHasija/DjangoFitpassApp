from django.contrib import admin

from .models import Booking, Gym


@admin.register(Gym)
class GymAdmin(admin.ModelAdmin):
    list_display = ("name", "area", "rating", "is_active", "latitude", "longitude")
    list_editable = ("is_active",)
    list_filter = ("is_active",)
    search_fields = ("name", "area")


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ("number", "gym", "date", "time", "status", "created_at")
    list_filter = ("status", "gym")
    search_fields = ("number", "gym__name")
    readonly_fields = ("number", "created_at", "checked_in_at", "scanned_code")

from django.urls import path
from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("fitpass/", views.fitness_centres, name="fitness_centres"),
    path("gym/<int:pk>/", views.gym_detail, name="gym_detail"),
    path("gym/<int:pk>/review/", views.gym_review, name="gym_review"),
    path("gym/<int:pk>/book/", views.gym_book, name="gym_book"),
    path("booking/<int:number>/", views.booking_detail, name="booking_detail"),
    path("booking/<int:number>/scan/", views.booking_scan, name="booking_scan"),
    path("booking/<int:number>/check-in/", views.booking_check_in, name="booking_check_in"),
    path("booking/<int:number>/enjoy/", views.booking_enjoy, name="booking_enjoy"),
    path("api/bookings/upcoming/", views.upcoming_bookings, name="upcoming_bookings"),
    path("profile/", views.profile, name="profile"),
    path("my-bookings/", views.my_bookings, name="my_bookings"),
    path("api/my-bookings/", views.my_bookings_api, name="my_bookings_api"),
    path("api/gyms/<int:pk>/active-bookings/", views.gym_active_bookings, name="gym_active_bookings"),
    path("api/gyms/", views.gyms_api, name="gyms_api"),
]

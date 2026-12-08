"""Finds gyms near a point using OpenStreetMap's free Overpass API (no API key).
Pure Python on purpose (no Django imports) so it is easy to test."""
import json
import math
import urllib.parse
import urllib.request

ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
]
RADIUS_M = 8000          # search radius around the user
USER_AGENT = "FitpassClone/1.0 (learning project)"


class GymLookupError(Exception):
    pass


def build_query(lat, lon, radius=RADIUS_M):
    return (
        "[out:json][timeout:20];("
        f'nwr["leisure"="fitness_centre"]["name"](around:{radius},{lat},{lon});'
        f'nwr["amenity"="gym"]["name"](around:{radius},{lat},{lon});'
        ");out center 80;"
    )


def fetch_elements(lat, lon):
    """Ask Overpass for gyms around lat/lon. Tries a second server if the first fails."""
    body = urllib.parse.urlencode({"data": build_query(lat, lon)}).encode()
    last_error = None
    for url in ENDPOINTS:
        try:
            req = urllib.request.Request(url, data=body, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=25) as resp:
                return json.load(resp).get("elements", [])
        except Exception as exc:   # network error, timeout, bad JSON, 429...
            last_error = exc
    raise GymLookupError(str(last_error))


def haversine_km(lat1, lon1, lat2, lon2):
    """Straight-line distance between two coordinates, in km."""
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * 6371 * math.asin(math.sqrt(a))


def rank(elements, lat, lon, limit=10):
    """Turn raw Overpass elements into the `limit` nearest, de-duplicated gyms."""
    seen, gyms = set(), []
    for el in elements:
        name = (el.get("tags") or {}).get("name", "").strip()
        point = el if "lat" in el else el.get("center")
        if not name or not point:
            continue
        glat, glon = point["lat"], point["lon"]
        key = (name.lower(), round(glat, 3), round(glon, 3))
        if key in seen:
            continue
        seen.add(key)
        gyms.append({
            "name": name,
            "distance_km": round(haversine_km(lat, lon, glat, glon), 2),
            "lat": glat,
            "lon": glon,
            "rating": None,   # OpenStreetMap has no ratings; a Places API could fill this
        })
    gyms.sort(key=lambda g: g["distance_km"])
    return gyms[:limit]

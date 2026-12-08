// Shared by every page: finds the user's location (browser Geolocation API), names the area
// (OpenStreetMap Nominatim) and, where the page has a weather line, shows the weather (Open-Meteo).
// The result is cached in localStorage for 30 minutes.
(function () {
  var nameEl = document.getElementById("loc-name");
  var wxEl = document.getElementById("loc-weather");   // only the home page has this one
  var KEY = "fitpass_loc_v2", TTL = 30 * 60 * 1000;

  function weatherText(c) {
    if (c === 0) return "Clear";
    if (c <= 2) return "Partly Cloudy";
    if (c === 3) return "Cloudy";
    if (c === 45 || c === 48) return "Foggy";
    if (c >= 51 && c <= 57) return "Drizzle";
    if (c >= 61 && c <= 67) return "Rainy";
    if (c >= 71 && c <= 77) return "Snowy";
    if (c >= 80 && c <= 82) return "Showers";
    if (c >= 95) return "Thunderstorm";
    return "";
  }
  function setWx(t) { if (wxEl) wxEl.textContent = t; }
  function show(d) {
    nameEl.textContent = d.name || "Your location";
    setWx(d.temp != null ? Math.round(d.temp) + "° - " + d.sky : "\u00a0");
  }
  function fail(msg) { nameEl.textContent = msg; setWx("Tap to try again"); }
  function lookup(lat, lon) {
    var geo = fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&lat=" + lat + "&lon=" + lon)
      .then(function (r) { return r.json(); });
    var wx = fetch("https://api.open-meteo.com/v1/forecast?current=temperature_2m,weather_code&latitude=" + lat + "&longitude=" + lon)
      .then(function (r) { return r.json(); });
    Promise.allSettled([geo, wx]).then(function (res) {
      var a = res[0].status === "fulfilled" ? (res[0].value.address || {}) : {};
      var cur = res[1].status === "fulfilled" ? res[1].value.current : null;
      var d = {
        name: a.neighbourhood || a.suburb || a.city_district || a.village || a.town || a.city || a.county,
        temp: cur ? cur.temperature_2m : null,
        sky: cur ? weatherText(cur.weather_code) : "",
        lat: lat, lon: lon, t: Date.now()
      };
      if (!d.name && !cur) return fail("Location unavailable");
      try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
      show(d);
    });
  }
  function locate() {
    if (!navigator.geolocation) return fail("Location not supported");
    nameEl.textContent = "Detecting location…";
    navigator.geolocation.getCurrentPosition(
      function (p) { lookup(p.coords.latitude, p.coords.longitude); },
      function () { fail("Allow location access"); },
      { timeout: 10000, maximumAge: 600000 }
    );
  }

  try {
    var c = JSON.parse(localStorage.getItem(KEY) || "null");
    if (c && c.lat != null && Date.now() - c.t < TTL) { show(c); } else { locate(); }
  } catch (e) { locate(); }
  document.getElementById("loc-btn").addEventListener("click", function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    locate();
  });
})();

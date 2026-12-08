// Review and confirm: drag the red knob to the right to confirm. That sends the booking to Django (POST) and opens the booking page.
(function () {
  var page = document.getElementById("review");
  var track = document.getElementById("swipe");
  var knob = document.getElementById("knob");
  var err = document.getElementById("swipe-err");
  var startX = 0, x = 0, dragging = false, busy = false;

  // Django wants its CSRF token on every POST: read it from the cookie (fall back to the one printed in the page)
  function csrfToken() {
    var m = document.cookie.match(/(?:^|; )csrftoken=([^;]*)/);
    return m ? decodeURIComponent(m[1]) : page.dataset.csrf;
  }
  function maxX() { return track.clientWidth - knob.offsetWidth - 2 * knob.offsetLeft; }
  function setX(v) {
    x = Math.max(0, Math.min(v, maxX()));
    track.style.setProperty("--x", x + "px");
    track.style.setProperty("--fade", String(1 - Math.min(1, x / (maxX() * 0.7))));
  }
  function snapBack() { track.classList.add("snap"); setX(0); setTimeout(function () { track.classList.remove("snap"); }, 250); }

  function confirm() {
    if (busy) return;
    busy = true; err.hidden = true;
    track.classList.add("snap"); setX(maxX()); track.classList.add("loading");
    fetch(page.dataset.bookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken() },
      body: JSON.stringify({ date: page.dataset.date, time: page.dataset.time })
    })
      .then(function (r) { if (!r.ok) { var e = new Error("http"); e.status = r.status; throw e; } return r.json(); })
      .then(function (data) { location.replace(data.url); })   // replace: Back from the booking page won't return here
      .catch(function (e) {
        busy = false; track.classList.remove("loading");
        // the code (400, 403, 500...) tells us exactly what went wrong
        err.textContent = "Couldn't schedule the workout (" + (e && e.status ? "error " + e.status : "no connection") + "). Please try again."; err.hidden = false;
        snapBack();
      });
  }

  knob.addEventListener("pointerdown", function (e) {
    if (busy) return;
    dragging = true; startX = e.clientX - x; knob.setPointerCapture(e.pointerId); track.classList.remove("snap");
  });
  knob.addEventListener("pointermove", function (e) { if (dragging) setX(e.clientX - startX); });
  function release() {
    if (!dragging) return;
    dragging = false;
    if (x >= maxX() * 0.85) confirm(); else snapBack();
  }
  knob.addEventListener("pointerup", release);
  knob.addEventListener("pointercancel", release);
  knob.addEventListener("keydown", function (e) {          // keyboard users: Enter or Space confirms
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (!busy) { dragging = false; confirm(); } }
  });
  document.querySelectorAll("[data-noop]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); }); });
})();

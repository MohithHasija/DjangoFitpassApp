// Home page: the card above the tab bar.
//   - booked, not scanned yet  -> "Get Ready" with a Scan QR button
//   - scanned at the gym       -> "Workout in progress" (shown for a few minutes after the scan)
(function () {
  var box = document.getElementById("getready");
  if (!box) return;
  var track = document.getElementById("gr-track"), dots = document.getElementById("gr-dots"), tag = document.getElementById("gr-tag");
  var all = [];                       // what Django sent
  var shown = [];                     // the cards on screen right now
  var timer = null;

  function startOf(b) {
    var d = b.date.split("-").map(Number), t = b.time.split(":").map(Number);
    return new Date(d[0], d[1] - 1, d[2], t[0], t[1]);
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function whenText(b) {
    var day = FitpassWhen.day(b.date), t = FitpassWhen.short(b.time);
    return day === "Today" ? t : day + ", " + t;
  }
  function currentIndex() { return track.clientWidth ? Math.round(track.scrollLeft / track.clientWidth) : 0; }
  function syncTag() {                // the pink "On Going Workout" label belongs to the card you are looking at
    var b = shown[currentIndex()];
    tag.hidden = !(b && b.state === "ongoing");
    dots.querySelectorAll("i").forEach(function (d, n) { d.classList.toggle("on", n === currentIndex()); });
  }

  function render() {
    var now = Date.now();
    var ongoing = all.filter(function (b) { return b.state === "ongoing" && b.expiresAt > now; });
    var upcoming = all.filter(function (b) { return b.state === "upcoming" && startOf(b).getTime() + b.duration_min * 60000 > now; })
                      .sort(function (a, b) { return startOf(a) - startOf(b); });
    shown = ongoing.concat(upcoming);
    box.hidden = shown.length === 0;
    document.body.classList.toggle("has-getready", shown.length > 0);
    track.textContent = ""; dots.textContent = "";
    shown.forEach(function (b) {
      var card = el("div", "gr-card"); card.dataset.url = b.url;
      var logo = el("span", "gr-logo");
      if (b.logo) { var im = el("img"); im.src = b.logo; im.alt = ""; logo.appendChild(im); } else { logo.textContent = b.initials; }
      var text = el("div", "gr-text");
      if (b.state === "ongoing") {
        text.appendChild(el("h4", null, "Workout in progress"));
        text.appendChild(el("p", "two", "You are attending workout at " + b.gym_name + (b.area ? " " + b.area : "")));
        card.appendChild(logo); card.appendChild(text);
      } else {
        text.appendChild(el("h4", null, "Get Ready"));
        text.appendChild(el("p", null, "Your " + b.workout + " is scheduled for " + whenText(b)));
        var scan = el("a", "gr-scan", "Scan QR"); scan.href = b.scan_url;
        card.appendChild(logo); card.appendChild(text); card.appendChild(scan);
      }
      track.appendChild(card);
    });
    if (shown.length > 1) shown.forEach(function () { dots.appendChild(el("i")); });
    syncTag();
    schedule();
  }

  function schedule() {               // re-draw exactly when a "Workout in progress" card runs out
    clearTimeout(timer);
    var now = Date.now(), next = Infinity;
    all.forEach(function (b) { if (b.state === "ongoing" && b.expiresAt > now) next = Math.min(next, b.expiresAt); });
    if (next !== Infinity) timer = setTimeout(render, next - now + 250);
  }

  function load() {
    fetch(box.dataset.api, { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : { bookings: [] }; })
      .then(function (data) {
        var now = Date.now();           // the server says how long is left; we count down on this phone
        all = data.bookings.map(function (b) { b.expiresAt = b.state === "ongoing" ? now + b.seconds_left * 1000 : 0; return b; });
        render();
      })
      .catch(function () {});
  }

  track.addEventListener("click", function (e) {     // tap the card (not the button) to open the booking
    if (e.target.closest(".gr-scan")) return;
    var card = e.target.closest(".gr-card");
    if (card) location.href = card.dataset.url;
  });
  track.addEventListener("scroll", syncTag);

  load();
  setInterval(render, 30 * 1000);                    // also hides an upcoming card once its session is over
  document.addEventListener("visibilitychange", function () { if (!document.hidden) load(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) load(); });
})();

// Book a session page.
//  - 5-day date picker + 30-minute slots (06:00 am - 09:00 pm); for TODAY only future slots are shown and the list keeps itself current.
//  - Tapping a slot opens "Review and confirm".
//  - A slot booked in the last 5 minutes is greyed out and shows a "Manage" strip; after 5 minutes it goes back to normal.
(function () {
  var DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var FIRST = 6 * 60, LAST = 21 * 60, STEP = 30;          // minutes since midnight: 06:00 ... 21:00
  var daysEl = document.getElementById("days");
  var slotsEl = document.getElementById("slots");
  var label = slotsEl.dataset.label, gymName = slotsEl.dataset.gymName;
  var CHEVRON = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>';
  var DUMBBELL = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/></svg>';
  var selectedDate = null;                                  // "YYYY-MM-DD" of the chosen day
  var active = [];                                          // bookings made in the last 5 minutes: {date, time, expiresAt}
  var expiryTimer = null;

  function pad(n) { return String(n).padStart(2, "0"); }
  function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function span(cls, text) { var s = document.createElement("span"); s.className = cls; s.textContent = text; return s; }
  function timeLabel(h, m) { return pad(h % 12 || 12) + ":" + pad(m) + " " + (h < 12 ? "am" : "pm"); }   // 14:00 -> "02:00 pm"

  /* ---- dates ---- */
  function buildDays() {
    daysEl.textContent = "";
    for (var i = 0; i < 5; i++) {
      var d = new Date(); d.setDate(d.getDate() + i);
      var b = document.createElement("button"); b.type = "button"; b.className = "day"; b.dataset.date = iso(d);
      b.appendChild(span("dl", i === 0 ? "TODAY" : DAYS[d.getDay()]));
      b.appendChild(span("dn", String(d.getDate())));
      b.appendChild(span("dm", MONTHS[d.getMonth()]));
      daysEl.appendChild(b);
    }
  }
  function markSelected() {
    var found = false;
    daysEl.querySelectorAll(".day").forEach(function (d) {
      var on = d.dataset.date === selectedDate;
      found = found || on;
      d.classList.toggle("on", on);
      d.setAttribute("aria-pressed", on ? "true" : "false");
    });
    return found;
  }

  /* ---- time slots ---- */
  function buildSlots() {
    for (var mins = FIRST; mins <= LAST; mins += STEP) {
      var h = Math.floor(mins / 60), m = mins % 60;
      var card = document.createElement("div"); card.className = "slot-card";
      card.dataset.time = pad(h) + ":" + pad(m); card.dataset.mins = String(mins);
      var s = document.createElement("button"); s.type = "button"; s.className = "slot";
      s.appendChild(span("t", timeLabel(h, m)));
      s.appendChild(span("sep", ""));
      s.appendChild(span("n", label));
      s.insertAdjacentHTML("beforeend", CHEVRON);
      card.appendChild(s);
      slotsEl.appendChild(card);
    }
    var empty = document.createElement("p"); empty.className = "slots-empty"; empty.hidden = true;
    empty.textContent = "No more sessions today. Please pick another date.";
    slotsEl.appendChild(empty);
  }

  function bookingFor(time) {   // the still-active booking (if any) for the chosen day + this time
    var now = Date.now();
    for (var i = 0; i < active.length; i++) {
      if (active[i].date === selectedDate && active[i].time === time && active[i].expiresAt > now) return active[i];
    }
    return null;
  }
  function stripFor(time) {
    var wrap = document.createElement("div"); wrap.className = "slot-strip";
    var icon = document.createElement("span"); icon.className = "si"; icon.innerHTML = DUMBBELL;
    var text = document.createElement("span"); text.className = "st";
    var red = document.createElement("span"); red.className = "red"; red.textContent = label;
    var p = time.split(":");
    text.appendChild(red);
    text.appendChild(document.createTextNode(" at "));
    var g = document.createElement("b"); g.textContent = gymName; text.appendChild(g);
    text.appendChild(document.createTextNode(" at " + timeLabel(Number(p[0]), Number(p[1]))));
    var manage = document.createElement("button"); manage.type = "button"; manage.className = "manage"; manage.textContent = "Manage ›";
    wrap.appendChild(icon); wrap.appendChild(text); wrap.appendChild(manage);
    return wrap;
  }

  // Show/hide slots for the chosen day, and decorate the one that was just booked.
  function render() {
    var now = new Date();
    var isToday = selectedDate === iso(now);
    var nowMins = now.getHours() * 60 + now.getMinutes();
    var shown = 0;
    slotsEl.querySelectorAll(".slot-card").forEach(function (card) {
      var past = isToday && Number(card.dataset.mins) <= nowMins;
      card.hidden = past;
      if (!past) shown++;
      var booked = !past && bookingFor(card.dataset.time);
      var strip = card.querySelector(".slot-strip");
      card.classList.toggle("booked", !!booked);
      card.querySelector(".slot").disabled = !!booked;
      if (booked && !strip) card.appendChild(stripFor(card.dataset.time));
      if (!booked && strip) strip.remove();
    });
    slotsEl.querySelector(".slots-empty").hidden = shown > 0;
  }

  // Runs every 30 s (and when you return to the tab): moves "TODAY" after midnight and hides slots that have passed.
  function refresh() {
    var first = daysEl.querySelector(".day");
    if (!first || first.dataset.date !== iso(new Date())) {   // the calendar day changed while the page was open
      buildDays();
      if (!markSelected()) { selectedDate = daysEl.querySelector(".day").dataset.date; markSelected(); }
    }
    render();
  }

  /* ---- bookings made in the last 5 minutes (asked from Django, which keeps the clock) ---- */
  function scheduleExpiry() {
    clearTimeout(expiryTimer);
    var now = Date.now(), next = Infinity;
    active.forEach(function (b) { if (b.expiresAt > now) next = Math.min(next, b.expiresAt); });
    if (next !== Infinity) expiryTimer = setTimeout(function () { render(); scheduleExpiry(); }, next - now + 250);
  }
  function loadActive() {
    fetch(slotsEl.dataset.active, { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : { bookings: [] }; })
      .then(function (data) {
        var now = Date.now();
        active = data.bookings.map(function (b) { return { date: b.date, time: b.time, expiresAt: now + b.seconds_left * 1000 }; });
        render(); scheduleExpiry();
      })
      .catch(function () {});
  }

  /* ---- events ---- */
  daysEl.addEventListener("click", function (e) {
    var btn = e.target.closest(".day");
    if (!btn) return;
    selectedDate = btn.dataset.date;
    markSelected();
    render();
  });
  slotsEl.addEventListener("click", function (e) {
    var card = e.target.closest(".slot-card");
    if (!card || !e.target.closest(".slot") || card.classList.contains("booked")) return;
    location.href = slotsEl.dataset.review + "?date=" + encodeURIComponent(selectedDate) + "&time=" + encodeURIComponent(card.dataset.time);
  });

  buildDays();
  buildSlots();
  selectedDate = daysEl.querySelector(".day").dataset.date;   // today first
  markSelected();
  render();
  loadActive();
  setInterval(refresh, 30 * 1000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { refresh(); loadActive(); } });
  window.addEventListener("focus", refresh);
  window.addEventListener("pageshow", function (e) { if (e.persisted) { refresh(); loadActive(); } });   // coming back with the Back button

  // Back: go to wherever the user came from (home or the list); fall back to the list page.
  document.getElementById("bk-back").addEventListener("click", function (e) {
    try {
      if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) {
        e.preventDefault(); history.back();
      }
    } catch (err) {}
  });
})();

// My bookings: counts at the top, the ongoing/upcoming ticket, and the list of earlier bookings.
(function () {
  var root = document.getElementById("mb");
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var upSec = document.getElementById("mb-upcoming"), upList = document.getElementById("mb-upcoming-list"), list = document.getElementById("mb-list");
  var all = [], timer = null;

  var FPMARK = '<svg viewBox="0 0 28 30"><path d="M2 5h24M5 2v6M23 2v6" stroke="#0d1b2a" stroke-width="2" stroke-linecap="round"/><path d="M3 12l11 16L25 12" fill="none" stroke="#e0484a" stroke-width="5.500" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  var DUMBBELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/></svg>';
  var CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4.500l2.500 1.500M9.500 3h5"/></svg>';
  var RUNNER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="14.500" cy="4.500" r="2" fill="currentColor"/><path d="M4 21l4-6 3 1 2-4-3-2-3 2M13 9l3.500 2.500 3-1M11 16l1 5"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';

  function pad(n) { return String(n).padStart(2, "0"); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function startOf(b) { var d = b.date.split("-").map(Number), t = b.time.split(":").map(Number); return new Date(d[0], d[1] - 1, d[2], t[0], t[1]); }
  function endOf(b) { return startOf(b).getTime() + b.duration_min * 60000; }
  function dateText(b) { var p = b.date.split("-").map(Number); return pad(p[2]) + " " + MONTHS[p[1] - 1] + ", " + FitpassWhen.clock(b.time); }
  function clockLower(d) { var h = d.getHours(); return pad(h % 12 || 12) + ":" + pad(d.getMinutes()) + " " + (h < 12 ? "am" : "pm"); }   // 09:58 am

  function logo(b) {
    var s = el("span", "mi-logo");
    if (b.logo) { var im = el("img"); im.src = b.logo; im.alt = ""; s.appendChild(im); } else { s.textContent = b.initials; }
    var v = el("i", "verified"); v.innerHTML = CHECK; s.appendChild(v);
    return s;
  }
  function isUpcoming(b, now) {   // ongoing (just scanned) or booked and not over yet
    if (b.status === "scheduled") return endOf(b) > now;
    if (b.status === "checked_in") return b.expiresAt > now;
    return false;
  }
  function statusOf(b) {
    if (b.status === "cancelled") return ["Cancelled", "bad"];
    if (b.status === "checked_in") return ["Attended", "ok"];
    return ["Not attended", "warn"];            // booked, the time passed, never scanned
  }

  function ticket(b) {
    var card = el("article", "mb-ticket"); card.dataset.url = b.url;
    var top = el("div", "mt-top");
    var lg = el("div", "fp-logo"); lg.innerHTML = FPMARK; var w = el("span", "fp-word"); w.innerHTML = "<b>FIT</b>PASS<sup>®</sup>"; lg.appendChild(w);
    top.appendChild(lg); top.appendChild(el("hr", "dash"));
    top.appendChild(el("h3", null, b.workout));
    top.appendChild(el("p", "when", FitpassWhen.label(b.date, b.time)));
    var note = el("p", "note");
    if (b.status === "checked_in" && b.checked_in_at) { note.innerHTML = DUMBBELL; note.appendChild(document.createTextNode("Workout attended at " + clockLower(new Date(b.checked_in_at)))); }
    else { note.innerHTML = CLOCK; note.appendChild(document.createTextNode("~" + b.duration_min + " min")); }
    top.appendChild(note);
    var cut = el("div", "mt-cut"); cut.appendChild(el("i", "notch l")); cut.appendChild(el("i", "notch r"));
    var pill = el("span", b.status === "checked_in" ? "pill" : "pill soft");
    pill.innerHTML = b.status === "checked_in" ? RUNNER : CLOCK; pill.appendChild(document.createTextNode(b.status === "checked_in" ? "Ongoing" : "Upcoming"));
    cut.appendChild(pill);
    var gym = el("div", "mt-gym"); gym.appendChild(logo(b));
    var t = el("div"); t.appendChild(el("h4", null, b.gym_name)); if (b.area) t.appendChild(el("p", null, b.area)); gym.appendChild(t);
    card.appendChild(top); card.appendChild(cut); card.appendChild(gym);
    return card;
  }
  function item(b) {
    var li = el("li", "mb-item"); li.dataset.url = b.url;
    li.appendChild(logo(b));
    var body = el("div");
    body.appendChild(el("h3", null, b.workout));
    body.appendChild(el("p", "mi-gym", b.gym_name + (b.area ? ", " + b.area : "")));
    var meta = el("p", "mi-meta"); meta.innerHTML = CLOCK; meta.appendChild(document.createTextNode(dateText(b)));
    meta.appendChild(el("i", "dot")); var st = statusOf(b); meta.appendChild(el("span", "chip " + st[1], st[0]));
    body.appendChild(meta); li.appendChild(body);
    return li;
  }

  function render() {
    var now = Date.now();
    var up = all.filter(function (b) { return isUpcoming(b, now); });
    up.sort(function (a, b) { return (b.status === "checked_in") - (a.status === "checked_in") || startOf(a) - startOf(b); });
    var prev = all.filter(function (b) { return !isUpcoming(b, now); });
    upSec.hidden = up.length === 0; upList.textContent = "";
    up.forEach(function (b) { upList.appendChild(ticket(b)); });
    list.textContent = "";
    if (!prev.length) list.appendChild(el("li", "mb-empty", all.length ? "No earlier bookings yet." : "No bookings yet. Book a session to see it here."));
    prev.forEach(function (b) { list.appendChild(item(b)); });
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    var now = Date.now(), next = Infinity;
    all.forEach(function (b) { if (b.status === "checked_in" && b.expiresAt > now) next = Math.min(next, b.expiresAt); });
    if (next !== Infinity) timer = setTimeout(render, next - now + 250);
  }
  function load() {
    fetch(root.dataset.api, { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        var now = Date.now();
        all = data.bookings.map(function (b) { b.expiresAt = b.ongoing_left ? now + b.ongoing_left * 1000 : 0; return b; });
        document.getElementById("n-total").textContent = data.counts.total;
        document.getElementById("n-confirmed").textContent = data.counts.confirmed;
        document.getElementById("n-cancelled").textContent = data.counts.cancelled;
        render();
      })
      .catch(function () { list.textContent = ""; list.appendChild(el("li", "mb-empty", "Couldn't load your bookings. Please try again.")); });
  }

  document.addEventListener("click", function (e) {
    var go = e.target.closest(".mb-ticket, .mb-item");
    if (go) location.href = go.dataset.url;
  });
  document.getElementById("mb-tabs").addEventListener("click", function (e) {       // tabs: only the highlight moves for now
    var t = e.target.closest(".tab"); if (!t) return;
    document.querySelectorAll("#mb-tabs .tab").forEach(function (x) { x.classList.toggle("on", x === t); });
  });
  document.getElementById("mb-back").addEventListener("click", function (e) {
    try { if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); } } catch (err) {}
  });

  load();
  setInterval(render, 30 * 1000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) load(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) load(); });
})();

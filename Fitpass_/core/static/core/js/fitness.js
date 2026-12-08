// Fitness Centres page: draws the gym list (from /api/gyms/) and handles the category tabs and hearts.
(function () {
  var list = document.getElementById("fc-list");

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function initials(n) {
    return n.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase();
  }
  var HEART = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.6 8.2 3.4 5 6.6 5c2 0 3.5 1.2 5.4 3.2C13.9 6.2 15.400 5 17.400 5c3.200 0 5 3.200 3.900 6.300-1.800 4.600-9.300 9.200-9.300 9.200z" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  var INFO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.800v.2" stroke-linecap="round"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg>';

  function message(text, retry) {
    list.textContent = "";
    var m = el(retry ? "button" : "p", "fc-msg", text);
    if (retry) m.addEventListener("click", retry);
    list.appendChild(m);
  }
  function card(g, i) {
    var a = el("article", "fc-card");
    a.dataset.href = g.url || "";
    var photo = el("div", "fc-photo");
    var img = el("img"); img.alt = ""; img.loading = "lazy";
    img.src = g.photo || (i % 2 ? list.dataset.img2 : list.dataset.img1);
    var heart = el("button", "heart"); heart.type = "button"; heart.setAttribute("aria-label", "Favourite");
    heart.setAttribute("aria-pressed", "false"); heart.innerHTML = HEART;
    photo.appendChild(img); photo.appendChild(heart);

    var info = el("div", "fc-info");
    var logo = el("span", "fc-logo");
    if (g.logo) { var lg = el("img"); lg.src = g.logo; lg.alt = ""; logo.appendChild(lg); }
    else { logo.appendChild(document.createTextNode(initials(g.name))); }
    var badge = el("i", "verified"); badge.innerHTML = CHECK; logo.appendChild(badge);

    var text = el("div", "fc-text");
    var h = el("h2"); var link = el("a", null, g.name); link.href = g.url || "#"; link.title = g.name; h.appendChild(link); text.appendChild(h);
    if (g.area) text.appendChild(el("p", "fc-area", g.area));
    if (g.rating != null) text.appendChild(el("p", "fc-rate", "★ " + Number(g.rating).toFixed(1)));
    var more = el("button", "info"); more.type = "button"; more.setAttribute("aria-label", "Details"); more.innerHTML = INFO;
    info.appendChild(logo); info.appendChild(text); info.appendChild(more);
    a.appendChild(photo); a.appendChild(info);
    return a;
  }
  function load() {   // every active gym from our database
    fetch(list.dataset.api)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        if (!data.gyms.length) return message("No gyms added yet.");
        list.textContent = "";
        data.gyms.forEach(function (g, i) { list.appendChild(card(g, i)); });
      })
      .catch(function () { message("Couldn't load gyms. Tap to retry.", load); });
  }

  list.addEventListener("click", function (e) {      // tap anywhere on a card (except heart / info / link) opens its booking page
    if (e.target.closest(".heart, .info, a")) return;
    var card = e.target.closest(".fc-card");
    if (card && card.dataset.href) location.href = card.dataset.href;
  });
  list.addEventListener("click", function (e) {      // heart toggle (visual only for now)
    var b = e.target.closest(".heart");
    if (!b) return;
    var on = b.classList.toggle("on");
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
  document.querySelector(".cats").addEventListener("click", function (e) {   // category tabs (highlight only for now)
    var t = e.target.closest(".cat");
    if (!t) return;
    document.querySelectorAll(".cat").forEach(function (c) { c.classList.toggle("on", c === t); });
  });
  load();
})();

// Home page: draws the "Fitness Centres Near You" row from our own Django endpoint (/api/gyms/).
(function () {
  var row = document.getElementById("gym-row");
  /* ---------- gyms section ---------- */
  function gymMsg(text, retry) {
    row.textContent = "";
    var el = document.createElement(retry ? "button" : "p");
    el.className = "gym-msg";
    el.textContent = text;
    if (retry) el.addEventListener("click", retry);
    row.appendChild(el);
  }
  function initials(n) {
    return n.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase();
  }
  function gymCard(g, i) {
    var card = document.createElement("article"); card.className = "gym";
    var box = document.createElement("div"); box.className = "gym-img";
    var img = document.createElement("img");
    img.src = g.photo || (i % 2 ? row.dataset.img2 : row.dataset.img1); img.alt = ""; img.loading = "lazy";
    var logo = document.createElement("span"); logo.className = "gym-logo";
    if (g.logo) {
      var lg = document.createElement("img"); lg.src = g.logo; lg.alt = ""; logo.appendChild(lg);
    } else { logo.textContent = initials(g.name); }
    box.appendChild(img); box.appendChild(logo);
    var h = document.createElement("h4"); h.textContent = g.name; h.title = g.name;
    card.appendChild(box); card.appendChild(h);
    if (g.rating != null) {   // only the rating is shown under the name (no distance)
      var meta = document.createElement("p"); meta.className = "gym-meta";
      meta.textContent = "★ " + Number(g.rating).toFixed(1);
      card.appendChild(meta);
    }
    var btn = document.createElement("a"); btn.className = "reserve"; btn.href = g.url || "#"; btn.textContent = "RESERVE";
    card.appendChild(btn);
    return card;
  }
  function renderGyms(list) {
    if (!list.length) return gymMsg("No gyms added yet.");
    row.textContent = "";
    list.forEach(function (g, i) { row.appendChild(gymCard(g, i)); });
  }
  function loadGyms() {   // every active gym from our database; no location needed
    fetch(row.dataset.api)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) { renderGyms(data.gyms); })
      .catch(function () { gymMsg("Couldn't load gyms. Tap to retry.", loadGyms); });
  }

  loadGyms();
})();

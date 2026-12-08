// Profile page: draws the small coloured icons and shows the top bar once you scroll down.
(function () {
  function svg(inner, vb) { return '<svg viewBox="' + (vb || "0 0 24 24") + '">' + inner + "</svg>"; }
  var DOC = '<path d="M6 3h8l5 5v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#e5484d"/>';
  var ICONS = {
    calendar: svg('<rect x="3" y="4.500" width="18" height="16" rx="3" fill="#f58a2c"/><path d="M3 9h18" stroke="#fff" stroke-width="1.400"/><path d="M8 3v3M16 3v3" stroke="#f58a2c" stroke-width="2" stroke-linecap="round"/><g fill="#fff"><circle cx="8" cy="13" r="1.100"/><circle cx="12" cy="13" r="1.100"/><circle cx="16" cy="13" r="1.100"/><circle cx="8" cy="17" r="1.100"/><circle cx="12" cy="17" r="1.100"/></g>'),
    hra: svg(DOC + '<path d="M12 17s-3.500-2.200-3.500-4.600a1.900 1.900 0 0 1 3.500-.8 1.900 1.900 0 0 1 3.500.8C15.500 14.800 12 17 12 17z" fill="#fff"/>'),
    cash: svg('<rect x="2" y="6" width="20" height="12" rx="2.500" fill="#1f9d55"/><circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.600"/><circle cx="5.500" cy="12" r="1" fill="#fff"/><circle cx="18.500" cy="12" r="1" fill="#fff"/>'),
    connect: svg('<rect x="9" y="3" width="12" height="18" rx="2.500" fill="none" stroke="#2b5fd9" stroke-width="2"/><path d="M3 12h10M10 8l4 4-4 4" stroke="#2b5fd9" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
    bag: svg('<path d="M4 8h16l-1.200 12a1.500 1.500 0 0 1-1.500 1.300H6.700A1.500 1.500 0 0 1 5.200 20z" fill="#f7a823"/><path d="M8.500 8V6.500a3.500 3.500 0 0 1 7 0V8" fill="none" stroke="#f7a823" stroke-width="2"/>'),
    pin: svg('<circle cx="12" cy="8" r="5" fill="#2bbf8a"/><path d="M12 12v9" stroke="#2bbf8a" stroke-width="2.200" stroke-linecap="round"/>'),
    tracker: svg('<rect x="6" y="6" width="12" height="12" rx="3.500" fill="none" stroke="#e5484d" stroke-width="1.800"/><path d="M9 3h6M9 21h6" stroke="#e5484d" stroke-width="2" stroke-linecap="round"/><path d="M8.500 12h2l1-2 1.500 4 1-2h1.500" fill="none" stroke="#e5484d" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"/>'),
    abha: svg(DOC + '<path d="M12 10l3 1.200v2.800c0 2-1.500 3.200-3 3.800-1.500-.6-3-1.800-3-3.800v-2.800z" fill="#fff"/>'),
    payment: svg('<rect x="2" y="5" width="18" height="12" rx="2.500" fill="#e5484d"/><path d="M2 9h18" stroke="#fff" stroke-width="1.800"/><circle cx="18.500" cy="17" r="4" fill="#e5484d" stroke="#fff" stroke-width="1.500"/><path d="M16.800 17l1.200 1.200 2-2.200" stroke="#fff" stroke-width="1.400" fill="none" stroke-linecap="round"/>'),
    settings: svg('<g stroke="#e5484d" stroke-width="3" stroke-linecap="round"><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400"/></g><circle cx="12" cy="12" r="7" fill="#e5484d"/><circle cx="12" cy="12" r="2.600" fill="#fff"/>'),
    help: svg('<circle cx="12" cy="12" r="9.500" fill="#e5484d"/><circle cx="12" cy="12" r="3.600" fill="#fff"/><path d="M5.500 5.500l4 4M18.500 5.500l-4 4M5.500 18.500l4-4M18.500 18.500l-4-4" stroke="#fff" stroke-width="2.200"/>'),
    about: svg('<circle cx="12" cy="12" r="9.500" fill="#e5484d"/><path d="M12 11v6" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/><circle cx="12" cy="7.500" r="1.300" fill="#fff"/>'),
    terms: svg('<rect x="3" y="3" width="18" height="18" rx="3" fill="#e5484d"/><g stroke="#fff" stroke-width="1.800" stroke-linecap="round"><path d="M10 8h8M10 12.500h8M10 17h8"/></g><g fill="#fff"><circle cx="6.500" cy="8" r="1"/><circle cx="6.500" cy="12.500" r="1"/><circle cx="6.500" cy="17" r="1"/></g>'),
    logout: svg('<path d="M10 4H5a1.500 1.500 0 0 0-1.500 1.500v13A1.500 1.500 0 0 0 5 20h5" fill="none" stroke="#8a949e" stroke-width="1.800" stroke-linecap="round"/><path d="M9 12h11M16.500 8.500 20 12l-3.500 3.500" fill="none" stroke="#8a949e" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/>'),
    voucher: svg('<rect x="2" y="5" width="20" height="14" rx="2.500" fill="#f7b23b"/><path d="M8 5v14" stroke="#fff" stroke-width="1.400" stroke-dasharray="2 2"/><circle cx="15" cy="12" r="3" fill="none" stroke="#e5484d" stroke-width="1.600"/>'),
    invite: svg('<circle cx="10" cy="7" r="3.500" fill="#1d2a4a"/><path d="M3.500 21a6.500 6.500 0 0 1 13 0z" fill="#2b5fd9"/><circle cx="18" cy="17" r="4" fill="#2bbf4a"/><path d="M18 15v4M16 17h4" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/>'),
    edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z M13.500 6.500l4 4" fill="none" stroke="#0d1b2a" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>'),
    chev: svg('<path d="m9 6 6 6-6 6" fill="none" stroke="#7a8591" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>'),
    clock: svg('<circle cx="12" cy="13" r="8" fill="none" stroke="#0d1b2a" stroke-width="2"/><path d="M12 9v4.500l2.500 1.500M9.500 3h5" fill="none" stroke="#0d1b2a" stroke-width="2" stroke-linecap="round"/>'),
    fpmark: svg('<path d="M2 5h20M5 2v6M19 2v6" stroke="#0d1b2a" stroke-width="2" stroke-linecap="round"/><path d="M3 11l9 12 9-12" fill="none" stroke="#e0484a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>')
  };
  document.querySelectorAll("[data-icon]").forEach(function (el) { if (ICONS[el.dataset.icon]) el.innerHTML = ICONS[el.dataset.icon]; });
  document.querySelectorAll("a[href='#'], [data-noop]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); }); });

  var bar = document.getElementById("pf-bar");           // white title bar, appears after you scroll past the header
  function onScroll() {
    var on = window.scrollY > 4.5 * parseFloat(getComputedStyle(document.documentElement).fontSize) * 5;
    bar.classList.toggle("show", on);
    bar.setAttribute("aria-hidden", on ? "false" : "true");
    bar.querySelectorAll("a,button").forEach(function (b) { b.tabIndex = on ? 0 : -1; });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  document.querySelectorAll(".back").forEach(function (a) {   // Back goes to the page you came from (home)
    a.addEventListener("click", function (e) {
      try {
        if (document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); }
      } catch (err) {}
    });
  });
})();

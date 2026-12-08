// Small line icons for "What To Bring". Put <span data-icon="phone"></span> in the page and this fills it in.
(function () {
  var R = "#e0484a";
  function svg(inner) { return '<svg viewBox="0 0 32 32" fill="none" stroke="#0d1b2a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + inner + "</svg>"; }
  var ICONS = {
    phone: svg('<rect x="9" y="3" width="14" height="26" rx="3"/><path d="M14 25h4" stroke="' + R + '"/>'),
    bottle: svg('<path d="M12 3h8v4h-8z"/><path d="M11 7h10l1.5 4v15a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V11z"/><path d="M11 16c2-1.500 3 1.500 5 0s3 1.500 5 0" stroke="' + R + '"/>'),
    shoe: svg('<path d="M3 25v-3c0-3 1-5 4-6l3-9 4 4 7 2c4 1 8 3 8 8v4z"/><path d="M13 12l-2 3.500M18 14.500l-2 3.500" stroke="' + R + '"/>'),
    towel: svg('<rect x="6" y="5" width="20" height="22" rx="3"/><path d="M6 11h20M6 17h20" stroke="' + R + '"/><path d="M10 22h12"/>'),
    mask: svg('<path d="M5 12c0-3 3-4 5-4h12c2 0 5 1 5 4v6c0 3-3 4-5 4H10c-2 0-5-1-5-4z"/><path d="M5 14c-2 0-3 2-3 2s1 2 3 2M27 14c2 0 3 2 3 2s-1 2-3 2"/><path d="M11 13h10M11 16h10M11 19h10" stroke="' + R + '"/>')
  };
  window.FitpassIcons = ICONS;
  document.querySelectorAll("[data-icon]").forEach(function (el) { if (ICONS[el.dataset.icon]) el.innerHTML = ICONS[el.dataset.icon]; });
})();

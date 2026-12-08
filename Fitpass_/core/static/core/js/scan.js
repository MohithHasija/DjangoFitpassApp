// Scan QR page: opens the camera, looks for a QR code in the picture (or in an uploaded photo) and, for now,
// accepts ANY QR code: Django marks the booking as checked in and we open "Enjoy your session!".
(function () {
  var page = document.getElementById("scan");
  var video = document.getElementById("cam");
  var msg = document.getElementById("cam-msg");
  var torchBtn = document.getElementById("torch");
  var pick = document.getElementById("pick");
  var JSQR_URLS = ["https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js", "https://cdnjs.cloudflare.com/ajax/libs/jsQR/1.4.0/jsQR.min.js"];
  var stream = null, timer = null, busy = false, found = false, detector = null, torchOn = false;
  var canvas = document.createElement("canvas"), ctx = canvas.getContext("2d", { willReadFrequently: true });

  function say(text) { msg.textContent = text || ""; msg.hidden = !text; }
  function csrfToken() {
    var m = document.cookie.match(/(?:^|; )csrftoken=([^;]*)/);
    return m ? decodeURIComponent(m[1]) : page.dataset.csrf;
  }

  /* ---- QR decoding: the browser's own BarcodeDetector if it has one, otherwise the small jsQR library ---- */
  function loadScript(src) {
    return new Promise(function (ok, bad) {
      var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s);
    });
  }
  var jsqrReady = null;
  function ensureJsQR() {
    if (window.jsQR) return Promise.resolve();
    if (!jsqrReady) jsqrReady = loadScript(JSQR_URLS[0]).catch(function () { return loadScript(JSQR_URLS[1]); });
    return jsqrReady;
  }
  function initDetector() {
    if (!("BarcodeDetector" in window)) return Promise.resolve();
    return BarcodeDetector.getSupportedFormats().then(function (f) {
      if (f.indexOf("qr_code") !== -1) detector = new BarcodeDetector({ formats: ["qr_code"] });
    }).catch(function () {});
  }
  // source: <video>, <img> or ImageBitmap with width w and height h  ->  Promise<string|null>
  function decode(source, w, h) {
    if (detector) {
      return detector.detect(source).then(function (r) { return r.length ? r[0].rawValue : null; }).catch(function () { return null; });
    }
    return ensureJsQR().then(function () {
      canvas.width = w; canvas.height = h; ctx.drawImage(source, 0, 0, w, h);
      var img = ctx.getImageData(0, 0, w, h);
      var code = window.jsQR(img.data, w, h, { inversionAttempts: "attemptBoth" });
      return code ? code.data : null;
    }).catch(function () { say("Couldn't load the QR reader. Check your internet connection."); return null; });
  }

  /* ---- approve ---- */
  function approve(text) {
    if (found) return;
    found = true; stopCamera(); say("QR code found. Checking in…");
    fetch(page.dataset.checkin, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken() },
      body: JSON.stringify({ code: text })
    })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { location.replace(d.url); })
      .catch(function () { found = false; say("Couldn't check you in. Tap Scan QR code to try again."); });
  }

  /* ---- camera ---- */
  function stopCamera() {
    clearInterval(timer); timer = null;
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    video.srcObject = null;
  }
  function tick() {
    if (busy || found || !video.videoWidth) return;
    busy = true;
    decode(video, video.videoWidth, video.videoHeight).then(function (text) { busy = false; if (text) approve(text); });
  }
  function startCamera() {
    found = false; stopCamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      say("The camera needs a secure (https) page. Use “Upload from gallery” instead.");
      return;
    }
    say("");
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false })
      .then(function (s) {
        stream = s; video.srcObject = s; video.play().catch(function () {});
        var track = s.getVideoTracks()[0], caps = track.getCapabilities ? track.getCapabilities() : {};
        torchBtn.setAttribute("aria-disabled", caps.torch ? "false" : "true");
        timer = setInterval(tick, 300);
      })
      .catch(function () { say("Camera access was blocked. Allow the camera, or use “Upload from gallery”."); });
  }

  torchBtn.addEventListener("click", function () {      // flash, where the phone allows it
    if (!stream) return;
    var track = stream.getVideoTracks()[0];
    if (!track.getCapabilities || !track.getCapabilities().torch) return;
    torchOn = !torchOn;
    track.applyConstraints({ advanced: [{ torch: torchOn }] }).catch(function () {});
  });

  /* ---- upload from gallery ---- */
  pick.addEventListener("change", function () {
    var file = pick.files && pick.files[0];
    if (!file) return;
    say("Reading the picture…");
    createImageBitmap(file).then(function (bmp) {
      return decode(bmp, bmp.width, bmp.height);
    }).then(function (text) {
      pick.value = "";
      if (text) approve(text); else say("No QR code found in that picture. Try another one.");
    }).catch(function () { say("Couldn't read that picture."); });
  });

  document.getElementById("rescan").addEventListener("click", startCamera);
  document.querySelectorAll("[data-noop]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); }); });
  window.addEventListener("pagehide", stopCamera);

  initDetector().then(startCamera);
})();

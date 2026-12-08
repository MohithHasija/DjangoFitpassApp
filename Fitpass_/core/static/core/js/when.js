// Turns ("2026-11-26", "10:00") into "Today, 10:00 AM" / "Tomorrow, 10:00 AM" / "Fri, 27 Nov, 10:00 AM" using the device's date.
window.FitpassWhen = (function () {
  var D = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function pad(n) { return String(n).padStart(2, "0"); }
  function clock(time) {
    var p = time.split(":"), h = Number(p[0]), m = Number(p[1]);
    return pad(h % 12 || 12) + ":" + pad(m) + " " + (h < 12 ? "AM" : "PM");
  }
  function day(date) {
    var p = date.split("-").map(Number);
    var d = new Date(p[0], p[1] - 1, p[2]), now = new Date();
    var diff = Math.round((d - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
    if (diff === 0) return "Today";
    if (diff === 1) return "Tomorrow";
    return D[d.getDay()] + ", " + d.getDate() + " " + M[d.getMonth()];
  }
  function short(time) {   // "10:00" -> "10 AM", "14:30" -> "2:30 PM"
    var p = time.split(":"), h = Number(p[0]), m = Number(p[1]);
    return (h % 12 || 12) + (m ? ":" + pad(m) : "") + " " + (h < 12 ? "AM" : "PM");
  }
  function label(date, time) { return day(date) + ", " + clock(time); }
  function fill() {
    document.querySelectorAll("[data-when]").forEach(function (el) { el.textContent = label(el.dataset.date, el.dataset.time); });
  }
  fill();
  return { label: label, clock: clock, day: day, short: short };
})();

(function () {
  var PHONE = "254794325425";
  var RATE = 5500;

  document.getElementById("yr").textContent = new Date().getFullYear();

  function track(event, data) {
    if (typeof window.fbq === "function") window.fbq("track", event, data || {});
  }

  // Every WhatsApp / booking link counts as a Contact for the Meta Pixel
  document.querySelectorAll('a[href^="https://wa.me"]').forEach(function (a) {
    a.addEventListener("click", function () { track("Contact"); });
  });

  var form = document.getElementById("bookForm");
  var note = document.getElementById("nightsNote");
  var inEl = form.elements.checkin, outEl = form.elements.checkout;

  var today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  var iso = today.toISOString().slice(0, 10);
  inEl.min = iso; outEl.min = iso;

  function nights() {
    if (!inEl.value || !outEl.value) return 0;
    return Math.round((new Date(outEl.value) - new Date(inEl.value)) / 86400000);
  }
  function fmt(d) {
    return new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function update() {
    if (inEl.value) outEl.min = inEl.value;
    var n = nights();
    note.textContent = n > 0
      ? n + " night" + (n > 1 ? "s" : "") + " · about KSh " + (n * RATE).toLocaleString("en-KE") + " at the standard rate"
      : (inEl.value && outEl.value ? "Check-out must be after check-in." : "");
  }
  inEl.addEventListener("change", update);
  outEl.addEventListener("change", update);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var n = nights();
    if (n <= 0) { update(); outEl.focus(); return; }
    var f = form.elements;
    var msg = "Hi Tenet Square! I'd like to book.\n" +
      "Name: " + f.name.value.trim() + "\n" +
      "Check-in: " + fmt(f.checkin.value) + "\n" +
      "Check-out: " + fmt(f.checkout.value) + " (" + n + " night" + (n > 1 ? "s" : "") + ")\n" +
      "Guests: " + f.guests.value;
    track("Lead", { value: n * RATE, currency: "KES" });
    window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });
})();

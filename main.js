/* Estimated payout range: reproduces the estimator published on nyne.ai/data-partnerships
   (public page bundle), using the midpoint (0.125) of the random 0.10-0.15 price factor that page applies on each load. Indicative only. */
(function () {
  "use strict";
  var PRICE_FACTOR = 0.125;
  var CURRENT_YEAR = 2026;

  function bucket(n) {
    if (!Number.isInteger(n) || n < 1 || n > 10000) return "";
    if (n <= 10) return "1-10";
    if (n <= 19) return "11-19";
    if (n <= 49) return "20-49";
    if (n <= 99) return "50-99";
    return "100+";
  }

  // Returns {low, high, suffix, upTo} or null
  function estimate(emp, years, country) {
    var e = bucket(emp);
    if (["20-49", "50-99", "100+"].indexOf(e) === -1) return null;
    var l = emp;
    var founded = String(CURRENT_YEAR - years);
    var c = CURRENT_YEAR - Number(founded);
    var a = Math.max(3, Math.min(20, c));
    var u = country.trim().toLowerCase().replace(/\./g, "");
    var us = ["united states", "united states of america", "us", "usa"].indexOf(u) !== -1;
    var peer = ["canada", "ca", "united kingdom", "uk", "great britain", "england", "scotland", "wales", "northern ireland", "ireland", "austria", "belgium", "bulgaria", "croatia", "cyprus", "czechia", "czech republic", "denmark", "estonia", "finland", "france", "germany", "greece", "hungary", "italy", "latvia", "lithuania", "luxembourg", "malta", "netherlands", "poland", "portugal", "romania", "slovakia", "slovenia", "spain", "sweden", "norway", "switzerland", "iceland", "liechtenstein", "europe"].indexOf(u) !== -1;
    var v = l * a;
    var k = Math.max(0.1, v / 1e3);
    var y = Math.max(0.2, v * 14 / 1e3);
    var f = us ? 1 : peer ? 0.75 : 0.3;
    var T = 14e4 + 2333 * l + 11667 * a;
    var O = Math.round(0.75 * (T + k * 1e3 * 15.75) * f);
    var z = Math.round(1.25 * (T + y * 1e3 * 15.75) * f);
    var up = function (E) { return Math.max(E + 1, Math.ceil(E * 1.01)); };
    var x = Math.round(up(O) - 69102 * f * Math.max(0, (50 - l) / 30));
    var U = up(z);
    var fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
    var m = function (n) { return fmt.format(Math.round(n * PRICE_FACTOR)); };
    if (x < 1e5) return { upTo: m(1e5) };
    return { low: m(x), high: m(U), suffix: l === 300 && a === 20 ? "+" : "" };
  }
  window.nyneEstimate = estimate;

  var emp = document.getElementById("calc-emp");
  var yrs = document.getElementById("calc-years");
  if (!emp || !yrs) return;
  var empVal = document.getElementById("calc-emp-val");
  var yrsVal = document.getElementById("calc-years-val");
  var low = document.getElementById("calc-low");
  var high = document.getElementById("calc-high");
  var out = document.getElementById("calc-out");
  var heroLow = document.getElementById("hero-low");
  var heroHigh = document.getElementById("hero-high");
  var heroFor = document.getElementById("hero-for");
  var estField = document.getElementById("f-estimate");
  var dash = '<span class="dash">&ndash;</span>';

  function country() {
    var c = document.querySelector('input[name="calc-country"]:checked');
    return c ? c.value : "United States";
  }
  function countryLabel(v) { return v === "United States" ? "USA" : v; }
  function progress(el) {
    var p = (Number(el.value) - Number(el.min)) / (Number(el.max) - Number(el.min)) * 100;
    el.style.setProperty("--p", p + "%");
  }

  function update(syncHero) {
    var n = Number(emp.value), y = Number(yrs.value), c = country();
    empVal.textContent = n.toLocaleString("en-US") + (n === 300 ? "+" : "");
    yrsVal.textContent = y + (y === 20 ? "+" : "") + " years";
    progress(emp); progress(yrs);
    emp.setAttribute("aria-valuetext", n + (n === 300 ? " or more" : "") + " employees");
    yrs.setAttribute("aria-valuetext", y + (y === 20 ? " or more" : "") + " years");
    var r = estimate(n, y, c);
    var text;
    if (!r) {
      out.innerHTML = "Let&rsquo;s keep in touch";
      text = "not available";
    } else if (r.upTo) {
      out.textContent = "Up to " + r.upTo;
      text = "Up to " + r.upTo;
    } else {
      out.innerHTML = "<span>" + r.low + "</span> " + dash + " <span>" + r.high + r.suffix + "</span>";
      text = r.low + " - " + r.high + r.suffix;
    }
    if (syncHero && heroLow) {
      if (r && !r.upTo) {
        heroLow.textContent = r.low;
        heroHigh.textContent = r.high + r.suffix;
        heroLow.parentElement.querySelector(".dash").style.display = "";
      } else if (r) {
        heroLow.textContent = "Up to " + r.upTo;
        heroHigh.textContent = "";
        heroLow.parentElement.querySelector(".dash").style.display = "none";
      }
      heroFor.textContent = n + (n === 300 ? "+" : "") + " employees \u00b7 " + y + (y === 20 ? "+" : "") + " years \u00b7 " + countryLabel(c);
    }
    if (estField) estField.value = text + " (" + n + " employees, " + y + " years, " + countryLabel(c) + ")";
  }

  emp.addEventListener("input", function () { update(true); });
  yrs.addEventListener("input", function () { update(true); });
  Array.prototype.forEach.call(document.querySelectorAll('input[name="calc-country"]'), function (r) {
    r.addEventListener("change", function () { update(true); });
  });
  update(false);
})();

/* Intro request form -> Web3Forms (same pattern as other Exclusive Website Online sites) */
(function () {
  "use strict";
  var form = document.getElementById("intro-form");
  if (!form) return;
  var status = document.getElementById("f-status");
  var btn = document.getElementById("f-submit");
  var thanks = document.getElementById("f-thanks");

  function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    status.hidden = true;
    var required = ["f-name", "f-email", "f-company", "f-role", "f-emp", "f-years"];
    var firstBad = null;
    required.forEach(function (id) {
      var el = document.getElementById(id);
      var bad = !el.value.trim() || (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.classList.toggle("invalid", bad);
      if (bad && !firstBad) firstBad = el;
    });
    var consent = document.getElementById("f-consent");
    if (!consent.checked && !firstBad) firstBad = consent;
    if (firstBad) {
      status.textContent = firstBad === consent ? "Please confirm you are authorized to speak for the company." : "Please fill in all required fields with a valid work email.";
      status.hidden = false;
      firstBad.focus();
      return;
    }
    var systems = Array.prototype.map.call(form.querySelectorAll('input[name="systems"]:checked'), function (c) { return c.value; }).join("; ");
    var company = val("f-company");
    var payload = {
      access_key: form.elements.access_key.value,
      subject: "[Nyne referral intro request] " + company,
      from_name: form.elements.from_name.value,
      replyto: val("f-email"),
      request_type: "nyne_referral_intro",
      name: val("f-name"),
      email: val("f-email"),
      company: company,
      role: val("f-role"),
      us_w2_employees: val("f-emp"),
      years_of_history: val("f-years"),
      primary_systems: systems || "(none selected)",
      phone: val("f-phone") || "(not provided)",
      company_location: val("f-country"),
      notes: val("f-notes") || "(none)",
      estimated_range: val("f-estimate"),
      intro_consent: "yes",
      submitted_at_utc: new Date().toISOString(),
      page: location.href,
      botcheck: document.getElementById("f-bot").checked
    };
    btn.disabled = true;
    btn.textContent = "Sending\u2026";
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.success) throw new Error((j && j.message) || "failed");
      form.hidden = true;
      var first = payload.name.split(/\s+/)[0] || "";
      document.getElementById("f-thanks-name").textContent = first ? ", " + first : "";
      thanks.hidden = false;
      thanks.focus();
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = "Request my introduction";
      status.innerHTML = 'Sorry, that didn&rsquo;t go through. Please try again, or email <a href="mailto:danny@exclusivewebsite.online?subject=Data%20licensing%20referral">danny@exclusivewebsite.online</a>.';
      status.hidden = false;
    });
  });
})();

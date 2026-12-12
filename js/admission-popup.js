(function () {
  "use strict";
  var box = null, card = null, form = null, steps = [];
  var timer = null, step = 0, sent = false, built = false;
  var previousBodyOverflow = "";

  function show() {
    if (!built && !build()) return false;
    if (!box || !card || !form) {
      console.error("Admission popup: #admissionBox was not found.");
      return false;
    }
    window.clearTimeout(timer);
    box.style.setProperty("display", "flex", "important");
    box.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    return true;
  }

  function schedule() {
    window.clearTimeout(timer);
    if (!sent) timer = window.setTimeout(show, 15000);
  }

  function hide() {
    if (!box) return;
    box.style.setProperty("display", "none", "important");
    box.setAttribute("aria-hidden", "true");
    document.body.style.overflow = previousBodyOverflow;
    schedule();
  }

  function field(name) {
    var item = form && form.elements.namedItem(name);
    return item ? String(item.value || "").trim() : "";
  }

  function makeReview() {
    var target = form.querySelector("#admissionReview");
    target.textContent = "";
    var title = document.createElement("strong");
    title.textContent = "Review your details";
    target.appendChild(title);
    ["Student Name","Country","Phone Number","Course","Preferred Tutor","Preferred Days","Preferred Time"].forEach(function (name) {
      var val = field(name);
      if (!val) return;
      var p = document.createElement("p");
      p.textContent = name + ": " + val;
      target.appendChild(p);
    });
    var note = document.createElement("small");
    note.textContent = "Your details will open in WhatsApp. Press Send there to submit.";
    target.appendChild(note);
  }

  function renderStep(next) {
    step = Math.max(0, Math.min(3, next));
    steps.forEach(function (section, index) { section.hidden = index !== step; });
    form.querySelector("#admissionBack").hidden = step === 0;
    form.querySelector("#admissionNext").hidden = step === 3;
    form.querySelector("#admissionSubmit").hidden = step !== 3;
    card.querySelector("#admissionStepLabel").textContent = "Step " + (step + 1) + " of 4";
    card.querySelector("#admissionStepName").textContent = ["Student details","Contact details","Course selection","Schedule & review"][step];
    card.querySelector("#admissionProgressFill").style.width = ((step + 1) * 25) + "%";
    if (step === 3) makeReview();
    card.scrollTop = 0;
  }

  function validateStep() {
    var controls = steps[step].querySelectorAll("input,select,textarea");
    for (var i = 0; i < controls.length; i++) {
      if (!controls[i].checkValidity()) {
        controls[i].reportValidity();
        return false;
      }
    }
    return true;
  }

  function build() {
    if (built) return true;
    box = document.getElementById("admissionBox");
    if (!box) {
      box = document.createElement("div");
      box.id = "admissionBox";
      box.setAttribute("aria-hidden", "true");
      box.innerHTML = '<div class="form-card"></div>';
      document.body.appendChild(box);
    }
    card = box.querySelector(".form-card");
    if (!card) {
      console.error("Admission popup: .form-card is missing.");
      return false;
    }

    box.style.cssText = "display:none;position:fixed;inset:0;z-index:2147483000;align-items:center;justify-content:center;overflow-y:auto;padding:12px;box-sizing:border-box;background:rgba(5,24,43,.62);backdrop-filter:blur(5px)";
    box.setAttribute("aria-hidden", "true");
    card.style.cssText = "position:relative;width:100%;max-width:620px;max-height:calc(100dvh - 24px);overflow-y:auto;margin:auto;background:#fff;border-radius:20px;padding:24px 20px;box-shadow:0 20px 70px rgba(0,0,0,.3);box-sizing:border-box;text-align:left;color:#183650";
    card.innerHTML =
      '<button type="button" id="admissionClose" aria-label="Close" style="position:absolute;right:12px;top:12px;width:38px;height:38px;border:0;border-radius:50%;background:#eaf3fa;color:#163b58;font-size:25px">×</button>' +
      '<div style="display:flex;align-items:center;gap:10px;margin:0 44px 18px 0"><img src="https://haroonibnrasheedonlinequranacadmey.github.io/Haroon-Ibn--Rasheed-Online-Quran-Acadmey/assets/hr-logo-round.png" alt="Academy logo" style="width:48px;height:48px;object-fit:contain"><div><b>Haroon Ibn Rasheed</b><div style="font-size:10px;letter-spacing:1.5px;color:#2789bd">ONLINE QURAN ACADEMY</div></div></div>' +
      '<div style="font-size:10px;letter-spacing:1.5px;color:#1688c8;font-weight:800">START YOUR QURAN JOURNEY</div><h2 style="font-size:25px;margin:5px 0;color:#123653">Free Trial & Admission</h2><p style="font-size:13px;color:#64798c;margin:0 0 18px">Complete these details and send your enquiry through WhatsApp.</p>' +
      '<div style="height:6px;background:#e8f0f6;border-radius:9px;overflow:hidden"><div id="admissionProgressFill" style="height:100%;width:25%;background:#168bd0"></div></div><div style="display:flex;justify-content:space-between;font-size:11px;color:#60788e;margin:7px 0 20px"><span id="admissionStepLabel">Step 1 of 4</span><span id="admissionStepName">Student details</span></div>' +
      '<form id="admissionForm" novalidate style="display:block">' +
      '<section class="admission-step"><h3>Student information</h3><div class="admission-grid"><label>Student full name<input name="Student Name" required autocomplete="name" placeholder="Full name"></label><label>Father / Guardian name<input name="Father Name" required placeholder="Parent or guardian"></label><label>Age<input name="Age" type="number" min="3" max="99" required placeholder="Age"></label><label>Gender<select name="Gender" required><option value="">Select gender</option><option>Male</option><option>Female</option></select></label><label>Country<input name="Country" required autocomplete="country-name" placeholder="Country"></label><label>City<input name="City" placeholder="City"></label></div></section>' +
      '<section class="admission-step" hidden><h3>Contact information</h3><div class="admission-grid"><label class="wide">WhatsApp number with country code<input name="Phone Number" type="tel" required autocomplete="tel" placeholder="+44 7xxx xxxxxx"></label><label class="wide">Email address (optional)<input name="Email" type="email" autocomplete="email" placeholder="you@example.com"></label></div></section>' +
      '<section class="admission-step" hidden><h3>Choose your Quran course</h3><div class="admission-grid"><label class="wide">Course<select name="Course" required><option value="">Choose a course</option><option>Basic Qaida for Kids</option><option>Quran Nazra</option><option>Quran with Tajweed</option><option>Hifz Quran</option><option>Qirat Course</option><option>Quran Translation</option><option>Tafseer</option><option>Islamic Studies</option><option>40 Hadith</option></select></label><label>Current Quran level<select name="Quran Level"><option>Beginner</option><option>Can read a little</option><option>Can read Quran</option><option>Want to improve Tajweed</option><option>Not sure</option></select></label><label>Preferred teacher<select name="Preferred Tutor"><option>No preference</option><option>Male Teacher</option><option>Female Teacher</option></select></label><label class="wide">Teaching language<input name="Teaching Language" placeholder="English, Urdu, Arabic"></label></div></section>' +
      '<section class="admission-step" hidden><h3>Class schedule</h3><div class="admission-grid"><label>Preferred days<select name="Preferred Days"><option>Flexible / Any day</option><option>Monday to Friday</option><option>Saturday and Sunday</option><option>Monday, Wednesday and Friday</option><option>Tuesday, Thursday and Saturday</option></select></label><label>Classes per week<select name="Classes Per Week"><option>2 classes</option><option>3 classes</option><option>4 classes</option><option>5 classes</option><option>6 classes</option><option>Daily</option></select></label><label class="wide">Preferred class time and time zone<input name="Preferred Time" required placeholder="e.g. 6:00 PM UK time / GMT"></label><label class="wide">Additional message (optional)<textarea name="Message" rows="3" placeholder="Learning goals or questions"></textarea></label></div><label style="display:flex;gap:9px;align-items:flex-start;margin:15px 0;font-size:12px"><input type="checkbox" name="Consent" required style="width:auto;margin-top:2px">I agree that the academy may contact me about this enquiry.</label><div id="admissionReview" style="padding:12px;background:#eff8fe;border-radius:10px;font-size:12px"></div></section>' +
      '<div id="formStatus" aria-live="polite" style="font-size:12px;color:#a33;margin-top:10px"></div><div style="display:flex;gap:10px;align-items:center;margin-top:18px"><button id="admissionBack" type="button" hidden style="padding:12px 17px;border:0;border-radius:9px;background:#eaf1f7;color:#23445f">Back</button><span style="flex:1"></span><button id="admissionNext" type="button" style="padding:12px 18px;border:0;border-radius:9px;background:#137fbd;color:#fff;font-weight:700">Continue →</button><button id="admissionSubmit" type="submit" hidden style="padding:12px 18px;border:0;border-radius:9px;background:#137fbd;color:#fff;font-weight:700">Continue to WhatsApp ↗</button></div></form>' +
      '<p style="text-align:center;color:#8293a2;font-size:10px;margin:16px 0 0">Your details are used only to respond to your academy enquiry.</p>';

    var style = document.createElement("style");
    style.textContent = "#admissionBox .admission-step h3{margin:0 0 12px;color:#173b5b;font-size:18px}#admissionBox .admission-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}#admissionBox .admission-grid label{display:block;font-size:12px;font-weight:700;color:#29445d}#admissionBox .admission-grid input,#admissionBox .admission-grid select,#admissionBox .admission-grid textarea{display:block;width:100%;box-sizing:border-box;margin-top:6px;min-height:44px;padding:10px;border:1px solid #d5e1eb;border-radius:9px;background:#fbfdff;color:#18334d;font:inherit;font-size:14px}#admissionBox .admission-grid .wide{grid-column:1/-1}@media(max-width:520px){#admissionBox .form-card{padding:20px 15px!important}#admissionBox .admission-grid{grid-template-columns:1fr}#admissionBox .admission-grid .wide{grid-column:auto}}";
    document.head.appendChild(style);

    form = card.querySelector("#admissionForm");
    steps = Array.prototype.slice.call(form.querySelectorAll(".admission-step"));
    card.querySelector("#admissionClose").addEventListener("click", hide);
    box.addEventListener("click", function (event) { if (event.target === box) hide(); });
    form.querySelector("#admissionNext").addEventListener("click", function () { if (validateStep()) renderStep(step + 1); });
    form.querySelector("#admissionBack").addEventListener("click", function () { renderStep(step - 1); });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!validateStep()) return;
      var fd = new FormData(form);
      if (!fd.get("Consent")) {
        form.querySelector("#formStatus").textContent = "Please tick the consent box.";
        return;
      }
      var keys = ["Student Name","Father Name","Age","Gender","Country","City","Phone Number","Email","Course","Quran Level","Preferred Tutor","Teaching Language","Preferred Days","Classes Per Week","Preferred Time","Message"];
      var message = "Assalamu Alaikum! I want to enquire about admission at Haroon Ibn Rasheed Online Quran Academy.\n\n";
      keys.forEach(function (key) {
        var val = fd.get(key);
        if (val && String(val).trim()) message += key + ": " + String(val).trim() + "\n";
      });
      sent = true;
      window.clearTimeout(timer);
      window.location.href = "https://wa.me/923189842581?text=" + encodeURIComponent(message);
    });

    previousBodyOverflow = document.body.style.overflow;
    renderStep(0);
    built = true;
    schedule();
    console.info("Admission popup initialized successfully.");
    return true;
  }

  window.openForm = function () {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { if (build()) show(); }, { once: true });
      return true;
    }
    if (!built && !build()) return false;
    return show();
  };
  window.closeAdmissionForm = hide;
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && box && box.style.display !== "none") hide();
  });

  function handleAdmissionTrigger(event) {
    var target = event.target;
    if (target && target.nodeType !== 1) target = target.parentElement;
    var trigger = target && target.closest ? target.closest('[onclick*="openForm"],[data-open-admission],.trial-action') : null;
    if (!trigger) return;
    event.preventDefault();
    event.stopPropagation();
    if (!window.openForm || window.openForm() === false) {
      if (build()) show();
    }
  }

  function start() {
    build();
    // Bind directly as well as delegating, so links and buttons work even if
    // another page script changes their inline click handlers.
    document.querySelectorAll('[onclick*="openForm"],[data-open-admission],.trial-action').forEach(function (element) {
      if (element.getAttribute("data-admission-bound") === "1") return;
      element.setAttribute("data-admission-bound", "1");
      element.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        show();
      });
    });
  }

  document.addEventListener("click", handleAdmissionTrigger, true);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
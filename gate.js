/* بوابة المفتاح: مفتاح فريد لكل طالب، يُربط بأول جهاز يستخدمه */
(function () {
  "use strict";

  var EP = "https://script.google.com/macros/s/AKfycbySRUgldp-aeTURxBygN2EvJCSlowx5CRDkd0mbOlf6IF74QmS22hYrgBtFjhr6bT5Z/exec";
  var K_DEV = "tali_device";
  var K_UNLOCK = "tali_unlock";
  var WA = "https://wa.me/970567738021?text=" + encodeURIComponent("مرحباً أستاذ علي، بخصوص مفتاح المراجعة");

  var unlocked = false;
  var currentKey = "";
  var listeners = [];
  var seq = 0;

  window.TALI_GATE = {
    ready: null,
    isUnlocked: function () { return unlocked; },
    key: function () { return currentKey; },
    onChange: function (fn) { listeners.push(fn); if (unlocked) fn(currentKey); }
  };

  function ls(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lss(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsd(k) { try { localStorage.removeItem(k); } catch (e) {} }

  function device() {
    var d = ls(K_DEV);
    if (!d) {
      d = "dev-" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      lss(K_DEV, d);
    }
    return d;
  }

  function jsonp(params) {
    return new Promise(function (resolve, reject) {
      var name = "taliCb" + (++seq) + Math.floor(Math.random() * 900);
      var script = document.createElement("script");
      var done = false;
      var timer = setTimeout(function () { finish(); reject(new Error("timeout")); }, 15000);
      function finish() {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try { delete window[name]; } catch (e) { window[name] = undefined; }
        if (script.parentNode) script.parentNode.removeChild(script);
      }
      window[name] = function (data) { finish(); resolve(data); };
      var q = [];
      for (var k in params) {
        if (Object.prototype.hasOwnProperty.call(params, k)) {
          q.push(encodeURIComponent(k) + "=" + encodeURIComponent(params[k]));
        }
      }
      script.src = EP + "?" + q.join("&") + "&callback=" + name;
      script.onerror = function () { finish(); reject(new Error("network")); };
      document.head.appendChild(script);
    });
  }

  var CSS = "" +
    ".tali-gate{position:fixed;inset:0;z-index:9999;background:linear-gradient(160deg,#5e0f24,#8b1635 55%,#a8304f);display:flex;align-items:center;justify-content:center;padding:20px;font-family:'IBM Plex Sans Arabic',system-ui,sans-serif;direction:rtl}" +
    ".tali-card{background:#fff;border-radius:20px;padding:26px 24px;width:100%;max-width:420px;box-shadow:0 24px 60px rgba(0,0,0,.3);text-align:right}" +
    ".tali-card .brand{font-size:12.5px;color:#8b1635;font-weight:700;margin-bottom:6px}" +
    ".tali-card h2{font-family:Cairo,system-ui,sans-serif;margin:0 0 6px;font-size:21px;color:#2a1a1f}" +
    ".tali-card p{margin:0 0 14px;font-size:14px;color:#7b6a70;line-height:1.7}" +
    ".tali-input{width:100%;box-sizing:border-box;font-family:inherit;font-size:18px;letter-spacing:1.5px;text-align:center;padding:12px;border:1px solid #e7dcd6;border-radius:12px;background:#fff;color:#2a1a1f;text-transform:uppercase}" +
    ".tali-input:focus{outline:2px solid #e9c9d2;border-color:#d9b3bf}" +
    ".tali-btn{width:100%;margin-top:10px;border:0;border-radius:12px;padding:12px 16px;font-family:inherit;font-size:15px;font-weight:700;background:#8b1635;color:#fff;cursor:pointer}" +
    ".tali-btn:disabled{opacity:.6;cursor:default}" +
    ".tali-msg{display:none;margin-top:10px;font-size:13px;border-radius:10px;padding:9px 12px}" +
    ".tali-msg.err{display:block;background:#fdecef;color:#8b1635;border:1px solid #f3ccd6}" +
    ".tali-msg.ok{display:block;background:#eaf7f3;color:#0b6355;border:1px solid #c6e8df}" +
    ".tali-fine{font-size:12px;color:#7b6a70;margin-top:12px;line-height:1.7}" +
    ".tali-wa{display:inline-block;margin-top:10px;font-size:12.5px;color:#0e7c6b;text-decoration:none;font-weight:700}" +
    ".tali-chip{position:fixed;bottom:14px;left:14px;z-index:9998;background:#fff;border:1px solid #e7dcd6;border-radius:99px;padding:7px 12px;font-family:'IBM Plex Sans Arabic',system-ui,sans-serif;font-size:12px;color:#5c4a50;box-shadow:0 6px 18px rgba(0,0,0,.1);direction:rtl;display:flex;gap:8px;align-items:center}" +
    ".tali-chip b{color:#8b1635;letter-spacing:.5px}" +
    ".tali-chip a{color:#7b6a70;text-decoration:underline;cursor:pointer}";

  function injectStyle() {
    var s = document.createElement("style");
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function setUnlocked(key, student) {
    unlocked = true;
    currentKey = key;
    lss(K_UNLOCK, key);
    var gate = document.querySelector(".tali-gate");
    if (gate && gate.parentNode) gate.parentNode.removeChild(gate);
    showChip(key, student);
    listeners.forEach(function (fn) { fn(key); });
  }

  function showChip(key, student) {
    if (document.querySelector(".tali-chip")) return;
    var chip = document.createElement("div");
    chip.className = "tali-chip";
    chip.innerHTML = 'مفتاح هذا الجهاز: <b>' + key + "</b>" + (student ? " · " + student : "") + ' <a href="#" class="tali-change">تغيير</a>';
    chip.querySelector(".tali-change").addEventListener("click", function (e) {
      e.preventDefault();
      if (!confirm("إزالة المفتاح من هذا الجهاز؟ ستحتاج إدخاله مرة أخرى لفتح المراجعة.")) return;
      lsd(K_UNLOCK);
      location.reload();
    });
    document.body.appendChild(chip);
  }

  function reasonText(r) {
    if (r === "used") return "هذا المفتاح مستخدم على جهاز آخر بالفعل. تواصل مع أستاذ علي.";
    if (r === "not_found") return "المفتاح غير صحيح. تحقق من الحروف والأرقام.";
    if (r === "disabled") return "هذا المفتاح موقوف. تواصل مع أستاذ علي.";
    if (r === "empty") return "اكتب المفتاح أولاً.";
    return "تعذّر التحقق الآن. تأكد من الاتصال وحاول مرة أخرى.";
  }

  function showKeyScreen(notice) {
    injectStyle();
    if (document.querySelector(".tali-gate")) return;
    var wrap = document.createElement("div");
    wrap.className = "tali-gate";
    wrap.innerHTML =
      '<div class="tali-card">' +
        '<div class="brand">مركز الأستاذ علي للتعليم</div>' +
        "<h2>مفتاح الطالب</h2>" +
        "<p>اكتب المفتاح الذي أرسله لك أستاذ علي. المفتاح يعمل على جهاز واحد فقط.</p>" +
        '<input class="tali-input" id="taliKey" placeholder="ALI-XXXX-XXXX" autocomplete="off" spellcheck="false">' +
        '<button class="tali-btn" id="taliGo">فتح المراجعة</button>' +
        '<div class="tali-msg" id="taliMsg"></div>' +
        '<p class="tali-fine">يُربط المفتاح بهذا الجهاز عند أول استخدام ويبقى فاتحاً عليه. لو غيّرت الجهاز أو مسحت بيانات المتصفح، تواصل مع أستاذ علي ليعيد تفعيل مفتاحك.</p>' +
        '<a class="tali-wa" href="' + WA + '" target="_blank" rel="noopener">تواصل مع أستاذ علي على واتساب</a>' +
      "</div>";
    document.body.appendChild(wrap);

    var input = document.getElementById("taliKey");
    var btn = document.getElementById("taliGo");
    var msg = document.getElementById("taliMsg");
    if (notice) { msg.className = "tali-msg err"; msg.textContent = reasonText(notice); }

    function submit() {
      var key = (input.value || "").trim().toUpperCase();
      if (!key) { msg.className = "tali-msg err"; msg.textContent = reasonText("empty"); return; }
      btn.disabled = true;
      msg.className = "tali-msg ok";
      msg.textContent = "جارٍ التحقق…";
      jsonp({ action: "claim", key: key, device: device() })
        .then(function (r) {
          btn.disabled = false;
          if (r && r.ok) {
            msg.className = "tali-msg ok";
            msg.textContent = "تم فتح المراجعة على هذا الجهاز.";
            setUnlocked(key, r.student || "");
            return;
          }
          msg.className = "tali-msg err";
          msg.textContent = reasonText(r && r.reason);
        })
        .catch(function () {
          btn.disabled = false;
          msg.className = "tali-msg err";
          msg.textContent = reasonText("network");
        });
    }

    btn.addEventListener("click", submit);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
    setTimeout(function () { try { input.focus(); } catch (e) {} }, 200);
  }

  function chapterNo() {
    var m = /[?&]ch=(\d+)/.exec(location.search || "");
    return m ? parseInt(m[1], 10) : 0;
  }

  function start() {
    var ch = chapterNo();
    var saved = ls(K_UNLOCK);
    var cfg = jsonp({ action: "config" }).catch(function () { return { free: [1] }; });
    window.TALI_GATE.ready = cfg.then(function (c) {
      var free = (c && c.free && c.free.length) ? c.free : [1];
      if (!ch) return true;                                  /* الصفحة الرئيسية مفتوحة */
      if (free.indexOf(ch) >= 0) return true;                /* كويز مجاني */
      if (!saved) { showKeyScreen(null); return false; }
      return jsonp({ action: "check", key: saved, device: device() })
        .then(function (r) {
          if (r && r.ok) { setUnlocked(saved, r.student || ""); return true; }
          lsd(K_UNLOCK);
          showKeyScreen(r && r.reason);
          return false;
        })
        .catch(function () {
          setUnlocked(saved, "");
          return true;
        });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();

/* =====================================================================
   seal.zip — behaviour. No libraries, no backend.
   Sections: helpers · config · sfx · loader · nav · welcome · eggs ·
             counter
   ===================================================================== */
(function () {
  "use strict";

  var CFG = window.SEALZIP || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia && matchMedia("(hover: hover)").matches;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var sstore = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };
  var isUrl = function (u) { return typeof u === "string" && /^https?:\/\/\S+$/i.test(u.trim()); };
  var links = CFG.links || {};

  /* ---------- toast ---------- */
  var toastEl = $("#toast"), toastT;
  function toast(msg, ms) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, ms || 3200);
  }

  /* ---------- config → page ---------- */
  function applyLinks() {
    // the real URLs are already in the HTML; config.js can override them
    var map = { spotify: /open\.spotify\.com/, youtube: /youtube\.com/ };
    $$("a[href]").forEach(function (a) {
      Object.keys(map).forEach(function (k) {
        if (isUrl(links[k]) && map[k].test(a.getAttribute("href"))) a.href = links[k].trim();
      });
    });
  }

  /* artist information (js/artist-info.js): name, description, legal name, email */
  var ARTIST = window.SEALZIP_ARTIST;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function clean(v) { return typeof v === "string" ? v.trim() : ""; }
  function applyArtist() {
    if (!ARTIST) {
      if (window.console) console.warn("seal.zip: js/artist-info.js did not load (missing file or a typo such as a missing quote or comma).");
      return;
    }
    var vals = { name: clean(ARTIST.name), description: clean(ARTIST.description), legalName: clean(ARTIST.legalName), email: clean(ARTIST.email) };
    $$("[data-artist]").forEach(function (el) {
      var k = el.getAttribute("data-artist"), v = vals[k];
      if (!v) return; // empty value: keep the page's default (name/description) or the empty field box
      el.textContent = v;
      if (k === "legalName" || k === "email") el.classList.add("is-set");
      if (k === "email") {
        if (EMAIL_RE.test(v)) el.href = "mailto:" + v;
        else if (window.console) console.warn("seal.zip: the email in js/artist-info.js does not look like an email address, so it is shown as text only.");
      }
    });
  }

  /* OBSESSION: out on YouTube (no link, by request). Spotify button goes live when a link is set in js/config.js */
  function applyObsession() {
    var url = (CFG.obsession || {}).spotify;
    $$("[data-obs-link]").forEach(function (a) {
      if (!isUrl(url)) return; // no link yet: stays in its "soon" state
      a.href = url.trim(); a.target = "_blank"; a.rel = "noopener noreferrer";
      a.classList.remove("is-soon"); a.removeAttribute("aria-disabled"); a.removeAttribute("role");
      var s = $(".obs-s-soon", a), o = $(".obs-s-out", a);
      if (s) s.hidden = true; if (o) o.hidden = false;
    });
  }

  function applyMeta() {
    var yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();
    var same = [];
    ["spotify", "youtube"].forEach(function (k) { if (isUrl(links[k])) same.push(links[k]); });
    var ld = {
      "@context": "https://schema.org", "@type": "MusicGroup", name: "seal.zip",
      description: "Independent experimental electronic music inspired by nostalgic digital worlds.",
      genre: "Experimental electronic",
      album: {
        "@type": "MusicAlbum", name: "VIRTUAL ANEMOIA",
        byArtist: { "@type": "MusicGroup", name: "seal.zip" }
      }
    };
    if (ARTIST && EMAIL_RE.test(clean(ARTIST.email))) ld.email = clean(ARTIST.email);
    if (isUrl(CFG.siteUrl)) ld.url = CFG.siteUrl;
    if (same.length) ld.sameAs = same;
    var s = document.createElement("script");
    s.type = "application/ld+json"; s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  }

  /* ---------- SFX (WebAudio blips, OFF by default, only after a click) ---------- */
  var sfx = (function () {
    var ctx = null, on = store.get("sealzip.sfx") === "1", btn = $("#sfx"), label = $("#sfxState");
    function ensure() {
      if (!ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }
    function tone(f, d, type, vol, delay, to) {
      var c = ensure(); if (!c) return;
      var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
      o.type = type || "square"; o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(vol || 0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d + 0.02);
    }
    function paint() { if (btn) { btn.setAttribute("aria-pressed", on ? "true" : "false"); label.textContent = on ? "ON" : "OFF"; } }
    var api = {
      hover: function () { if (on) tone(1300, 0.035, "square", 0.018); },
      click: function () { if (on) { tone(660, 0.06, "square", 0.04); tone(990, 0.09, "square", 0.04, 0.06); } },
      found: function () { if (on) [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.12, "triangle", 0.06, i * 0.09); }); },
      boot: function () { tone(440, 0.1, "triangle", 0.06); tone(660, 0.1, "triangle", 0.06, 0.1); tone(880, 0.2, "triangle", 0.06, 0.2); },
      error: function () { if (on) tone(300, 0.25, "sawtooth", 0.05, 0, 120); }
    };
    if (btn) {
      paint();
      btn.addEventListener("click", function () {
        on = !on; store.set("sealzip.sfx", on ? "1" : "0"); paint();
        if (on) api.boot();
      });
    }
    // menu/link sounds only: the player has its own controls and must stay quiet
    function isMenu(el) { return el && !el.closest("#player"); }
    if (canHover) document.addEventListener("mouseover", function (e) {
      var el = e.target.closest && e.target.closest("a, button");
      if (isMenu(el) && !el.contains(e.relatedTarget)) api.hover();
    });
    document.addEventListener("click", function (e) {
      var el = e.target.closest && e.target.closest("a, button");
      if (isMenu(el) && el.id !== "sfx") api.click();
    });
    return api;
  })();

  /* ---------- loader ---------- */
  (function () {
    var l = $("#loader"), bar = $("#loaderBar");
    if (!l) return;
    function done() { l.classList.add("is-done"); }
    if (reduce || sstore.get("sealzip.seen")) { done(); return; }
    sstore.set("sealzip.seen", "1");
    var t0 = performance.now(), dur = 1500;
    (function step(now) {
      var p = Math.min(1, ((now || performance.now()) - t0) / dur);
      bar.style.width = Math.round(p * 100 / 6) * 6 + "%";
      if (p < 1) requestAnimationFrame(step); else { bar.style.width = "100%"; setTimeout(done, 220); }
    })();
    l.addEventListener("click", done);
  })();

  /* ---------- nav highlight ---------- */
  (function () {
    var navLinks = $$(".nav a"), ids = ["home", "obsession", "music", "about", "contact"];
    var secs = ids.map(function (i) { return document.getElementById(i); });
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.innerHeight * 0.35, cur = "home";
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= y) cur = ids[i]; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = "contact";
      navLinks.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("data-nav") === cur); });
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  })();

  /* ---------- welcome messages ---------- */
  (function () {
    var el = $("#welcome");
    if (!el || reduce) return;
    var msgs = ["Welcome to seal.zip!", "Thanks for stopping by!", "You have successfully connected to seal.zip."], i = 0;
    setInterval(function () {
      el.classList.add("is-out");
      setTimeout(function () { i = (i + 1) % msgs.length; el.textContent = msgs[i]; el.classList.remove("is-out"); }, 260);
    }, 4800);
  })();

  /* ---------- hidden stuff ---------- */
  var EGGS = ["sleepy", "zip", "konami", "anemoia", "floppy"];
  var found = (store.get("sealzip.eggs") || "").split(",").filter(Boolean);
  function paintEggs() { var c = $("#secretCount"); if (c) c.textContent = found.filter(function (f) { return EGGS.indexOf(f) > -1; }).length; }
  function egg(id, msg) {
    var isNew = found.indexOf(id) < 0;
    if (isNew) { found.push(id); store.set("sealzip.eggs", found.join(",")); paintEggs(); sfx.found(); }
    toast((isNew ? "Secret found! " : "") + msg, 3800);
  }
  paintEggs();

  var dlg = $("#dialog");
  function dialog(o) {
    if (!dlg) return;
    dlg.innerHTML =
      '<div class="win__bar"><span class="win__title" id="dlgTitle"></span><span class="win__btns" aria-hidden="true"><b>×</b></span></div>' +
      '<div class="win__body"><div class="dialog__icon" aria-hidden="true"></div><div class="dialog__text"></div></div>';
    $(".win__title", dlg).textContent = o.title;
    $(".dialog__icon", dlg).textContent = o.icon || "!";
    var txt = $(".dialog__text", dlg);
    (o.lines || []).forEach(function (l) { var p = document.createElement("p"); p.textContent = l; txt.appendChild(p); });
    var ok = document.createElement("button");
    ok.className = "dialog__ok"; ok.type = "button"; ok.textContent = "OK";
    function close() { dlg.hidden = true; document.removeEventListener("keydown", esc); }
    function esc(e) { if (e.key === "Escape") close(); }
    ok.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    dlg.hidden = false;
    if (o.progress) {
      var bar = document.createElement("div"); bar.className = "bar"; bar.innerHTML = "<i></i>";
      var pct = document.createElement("p"); pct.textContent = "0%";
      txt.appendChild(bar); txt.appendChild(pct);
      var t0 = performance.now(), dur = reduce ? 1 : 1800;
      (function s(now) {
        var p = Math.min(1, (now - t0) / dur);
        $("i", bar).style.width = Math.round(p * 100 / 6) * 6 + "%"; pct.textContent = Math.round(p * 100) + "%";
        if (p < 1) requestAnimationFrame(s);
        else { pct.textContent = o.after; txt.appendChild(ok); ok.focus(); if (o.done) o.done(); }
      })(t0);
    } else { txt.appendChild(ok); ok.focus(); }
  }

  var mii = $("#heroMii"), taps = 0, tapT;
  function excite(ms) {
    if (!mii) return;
    mii.classList.add("is-excited");
    setTimeout(function () { mii.classList.remove("is-excited"); }, ms || 1300);
  }
  if (mii) mii.addEventListener("click", function () {
    excite(1300); taps++;
    clearTimeout(tapT); tapT = setTimeout(function () { taps = 0; }, 2500);
    if (taps === 3) toast("he is trying to nap...");
    if (taps >= 5) { taps = 0; egg("sleepy", "You woke the sleepy seal."); }
  });

  var zip = $("#zipLogo");
  if (zip) zip.addEventListener("click", function () {
    dialog({
      title: "Extracting...", icon: "zip", progress: true, lines: ["Extracting seal.zip"],
      after: "Done. 0 real places found. Everything extracted is virtual.",
      done: function () { egg("zip", "seal.zip has been extracted."); }
    });
  });

  var floppy = $("#floppy"), runner = $("#runner");
  if (floppy) floppy.addEventListener("click", function () {
    egg("floppy", "Insert disk... he's running!");
    if (reduce || !runner) return;
    runner.hidden = true; void runner.offsetWidth; runner.hidden = false;
    setTimeout(function () { runner.hidden = true; }, 3300);
  });
  var footMii = $("#footMii");
  if (footMii) footMii.addEventListener("click", function () { toast("Thanks for stopping by!"); });

  function rain() {
    var syms = ["px-star", "px-heart", "px-note", "px-spark"], n = reduce ? 0 : 36;
    for (var i = 0; i < n; i++) {
      var d = document.createElement("div"), s = 14 + Math.random() * 26;
      d.className = "rain";
      d.style.left = Math.random() * 100 + "vw";
      d.style.setProperty("--t", 2.4 + Math.random() * 2.6 + "s");
      d.style.setProperty("--z", s + "px");
      d.style.setProperty("--rot", (Math.random() * 360 - 180) + "deg");
      d.style.animationDelay = Math.random() * 1.4 + "s";
      d.style.color = ["#ff2f9b", "#ffffff", "#ff63b5", "#1c1a1f"][i % 4];
      d.innerHTML = '<svg class="px" aria-hidden="true"><use href="#' + syms[i % 4] + '"/></svg>';
      document.body.appendChild(d);
      (function (x) { setTimeout(function () { x.remove(); }, 7000); })(d);
    }
    document.body.classList.add("overdrive");
    setTimeout(function () { document.body.classList.remove("overdrive"); }, 6000);
  }

  var KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"], kpos = 0, typed = "";
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") return;
    var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    kpos = (k === KONAMI[kpos]) ? kpos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (kpos === KONAMI.length) { kpos = 0; egg("konami", "PINK OVERDRIVE ENGAGED."); rain(); }
    if (e.key.length === 1) {
      typed = (typed + k).slice(-10);
      if (/anemoia$/.test(typed)) {
        typed = ""; sfx.error();
        egg("anemoia", "You remembered somewhere you've never been.");
        dialog({ title: "VIRTUAL_ANEMOIA.exe", icon: "!", lines: ["VIRTUAL_ANEMOIA.exe has encountered a problem and needs to feel nostalgic.", "Error 1998: memory not found (but you miss it anyway)."] });
      }
      if (/seal$/.test(typed)) { excite(1800); }
    }
  });

  /* ---------- visitor counter (this browser only: there is no server) ---------- */
  (function () {
    var odo = $("#odo"); if (!odo) return;
    var n = parseInt(store.get("sealzip.visits") || "0", 10) || 0;
    if (!sstore.get("sealzip.counted")) { n += 1; store.set("sealzip.visits", String(n)); sstore.set("sealzip.counted", "1"); }
    n = Math.max(1, n);
    var s = ("000000" + n).slice(-6), cells = $$("i", odo);
    cells.forEach(function (c, i) { c.textContent = s.charAt(i); });
    odo.setAttribute("aria-label", "Visits from this browser: " + n);
  })();

  /* ---------- boot ---------- */
  applyLinks(); applyArtist(); applyObsession(); applyMeta();
})();

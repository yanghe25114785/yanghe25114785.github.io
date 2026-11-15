/* Digital Portfolio — small progressive enhancements. No dependencies. */
(function () {
  "use strict";

  /* ---- Mobile menu ---- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("siteNav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---- Header shadow on scroll ---- */
  var header = document.getElementById("siteHeader");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---- Reveal elements as they enter the viewport ---- */
  var reveals = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---- Cover carousel: manual controls + 5s autoplay ---- */
  document.querySelectorAll("[data-carousel]").forEach(function (root) {
    var slides = root.querySelectorAll(".cs-slide");
    if (slides.length < 2) return;

    var dots    = root.querySelectorAll(".cs-dot");
    var current = root.querySelector(".cs-current");
    var caption = root.querySelector(".cs-caption");
    var playBtn = root.querySelector('[data-cs="toggle"]');
    var delay   = parseInt(root.getAttribute("data-interval"), 10) || 5000;
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var index = 0, timer = null, playing = !reduced;

    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle("is-active", i === index); });
      dots.forEach(function (d, i) {
        d.classList.toggle("is-active", i === index);
        d.setAttribute("aria-selected", i === index ? "true" : "false");
      });
      if (current) current.textContent = index + 1;
      if (caption) caption.textContent = slides[index].getAttribute("alt") || "";
    }
    function start() { stop(); if (playing) timer = setInterval(function () { show(index + 1); }, delay); }
    function stop()  { if (timer) { clearInterval(timer); timer = null; } }
    function setPlaying(on) {
      playing = on;
      if (playBtn) {
        playBtn.innerHTML = on ? "&#10073;&#10073;" : "&#9654;";
        playBtn.setAttribute("aria-pressed", on ? "true" : "false");
        playBtn.setAttribute("aria-label", on ? "暂停自动播放" : "开始自动播放");
      }
      on ? start() : stop();
    }

    root.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-cs]");
      if (!btn) return;
      var act = btn.getAttribute("data-cs");
      if (act === "prev")      { show(index - 1); if (playing) start(); }
      else if (act === "next") { show(index + 1); if (playing) start(); }
      else if (act === "go")   { show(parseInt(btn.getAttribute("data-index"), 10)); if (playing) start(); }
      else if (act === "toggle") setPlaying(!playing);
    });

    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft")  { e.preventDefault(); show(index - 1); if (playing) start(); }
      if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); if (playing) start(); }
    });

    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", function () { if (playing) start(); });
    root.addEventListener("focusin",  stop);
    root.addEventListener("focusout", function () { if (playing) start(); });

    var sx = 0;
    root.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; stop(); }, { passive: true });
    root.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
      if (playing) start();
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      document.hidden ? stop() : (playing && start());
    });

    setPlaying(playing);
    show(0);
  });

  /* =========================================================
     Interaction effects — deliberately restrained
     ========================================================= */
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;

  /* ---- 1. Scroll progress line ---- */
  if (!reduced) {
    var bar = document.createElement("div");
    bar.id = "fxProgress";
    document.body.appendChild(bar);
    var tick = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
    };
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    tick();
  }

  /* ---- 2. Click ripple, tuned per element type ---- */
  var RIPPLE = [
    { sel: ".project-card, .project-row, .pager-item", ink: "rgba(15,37,71,.13)" },
    { sel: ".linkcard, .contact-card",                 ink: "rgba(47,125,219,.20)" },
    { sel: ".btn, .pill",                              ink: "rgba(255,255,255,.34)" },
    { sel: ".case-block",                              ink: "rgba(47,125,219,.09)" }
  ];
  if (!reduced) {
    document.addEventListener("pointerdown", function (e) {
      for (var i = 0; i < RIPPLE.length; i++) {
        var host = e.target.closest(RIPPLE[i].sel);
        if (!host) continue;
        host.classList.add("fx-host");
        var r = host.getBoundingClientRect();
        var size = Math.max(r.width, r.height) * 2;
        var s = document.createElement("span");
        s.className = "fx-ripple";
        s.style.cssText = "--fx-ink:" + RIPPLE[i].ink +
          ";width:" + size + "px;height:" + size + "px;left:" +
          (e.clientX - r.left) + "px;top:" + (e.clientY - r.top) + "px";
        host.appendChild(s);
        setTimeout(function () { s.remove(); }, 700);
        break;
      }
      var chip = e.target.closest(".chip");
      if (chip) { chip.classList.add("fx-pop"); setTimeout(function () { chip.classList.remove("fx-pop"); }, 220); }
      var li = e.target.closest(".outcome-list li");
      if (li) { li.classList.add("fx-tick"); setTimeout(function () { li.classList.remove("fx-tick"); }, 380); }
    }, { passive: true });
  }

  /* ---- 3. Subtle tilt toward the cursor ---- */
  if (!reduced && fine) {
    var tiltables = document.querySelectorAll(".project-card, .linkcard, .contact-card, .pager-item");
    tiltables.forEach(function (el) {
      el.classList.add("fx-tilt");
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ry", (px * 5).toFixed(2) + "deg");
        el.style.setProperty("--rx", (-py * 5).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", function () {
        el.style.setProperty("--ry", "0deg");
        el.style.setProperty("--rx", "0deg");
      });
    });
  }

  /* ---- 4. Snow that drifts from the cursor while dragging ---- */
  if (!reduced && fine) {
    var cv = document.createElement("canvas");
    cv.id = "fxCanvas";
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var flakes = [], raf = null, dragging = false, lastSpawn = 0;

    function resize() {
      cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
      cv.style.width = innerWidth + "px"; cv.style.height = innerHeight + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    function spawn(x, y) {
      if (flakes.length > 120) return;
      flakes.push({
        x: x + (Math.random() - .5) * 22,
        y: y + (Math.random() - .5) * 22,
        r: 1.4 + Math.random() * 2.6,
        vx: (Math.random() - .5) * .5,
        vy: .35 + Math.random() * .85,
        sway: Math.random() * Math.PI * 2,
        life: 1
      });
    }
    function loop() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (var i = flakes.length - 1; i >= 0; i--) {
        var f = flakes[i];
        f.sway += 0.045;
        f.x += f.vx + Math.sin(f.sway) * 0.45;
        f.y += f.vy;
        f.life -= 0.0075;
        if (f.life <= 0 || f.y > innerHeight + 12) { flakes.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(47,125,219," + (f.life * 0.5).toFixed(3) + ")";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255," + (f.life * 0.75).toFixed(3) + ")";
        ctx.fill();
      }
      raf = flakes.length ? requestAnimationFrame(loop) : (ctx.clearRect(0, 0, innerWidth, innerHeight), null);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }

    document.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      dragging = true; spawn(e.clientX, e.clientY); kick();
    });
    document.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var now = performance.now();
      if (now - lastSpawn < 22) return;
      lastSpawn = now;
      spawn(e.clientX, e.clientY); spawn(e.clientX, e.clientY);
      kick();
    });
    ["pointerup", "pointercancel", "blur"].forEach(function (ev) {
      window.addEventListener(ev, function () { dragging = false; });
    });
    document.addEventListener("visibilitychange", function () { if (document.hidden) dragging = false; });
  }

  /* ---- 5. Lightbox: open gallery images full size, zoom to read fine detail ---- */
  var zoomables = Array.prototype.slice.call(document.querySelectorAll("[data-zoom]"));
  if (zoomables.length) {
    var lb = document.createElement("div");
    lb.id = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML =
      '<figure id="lbFig">' +
        '<div id="lbImgWrap"><img id="lbImg" alt=""></div>' +
        '<figcaption id="lbCap"></figcaption>' +
      '</figure>' +
      '<button class="lb-btn" id="lbPrev" aria-label="上一张">&#8249;</button>' +
      '<button class="lb-btn" id="lbNext" aria-label="下一张">&#8250;</button>' +
      '<button class="lb-btn" id="lbClose" aria-label="关闭">&#10005;</button>' +
      '<div id="lbCount"></div>' +
      '<div id="lbHint">点击图片可再放大 · 方向键切换 · Esc 关闭</div>';
    document.body.appendChild(lb);

    var lbImg = lb.querySelector("#lbImg");
    var lbCap = lb.querySelector("#lbCap");
    var lbCount = lb.querySelector("#lbCount");
    var lbWrap = lb.querySelector("#lbImgWrap");
    var at = 0, opener = null;

    function unzoom() {
      lbImg.classList.remove("zoomed");
      lbImg.style.transformOrigin = "center";
    }
    function render(i) {
      at = (i + zoomables.length) % zoomables.length;
      var el = zoomables[at];
      unzoom();
      lbImg.src = el.getAttribute("data-zoom");
      lbImg.alt = el.getAttribute("data-cap") || "";
      lbCap.textContent = el.getAttribute("data-cap") || "";
      lbCount.textContent = (at + 1) + " / " + zoomables.length;
    }
    function open(i, from) {
      opener = from || null;
      render(i);
      lb.classList.add("open");
      document.body.classList.add("lb-locked");
      lb.querySelector("#lbClose").focus();
    }
    function close() {
      lb.classList.remove("open");
      document.body.classList.remove("lb-locked");
      unzoom();
      if (opener) opener.focus();
    }

    zoomables.forEach(function (el, i) {
      el.addEventListener("click", function () { open(i, el); });
    });

    lb.addEventListener("click", function (e) {
      if (e.target.closest("#lbClose")) return close();
      if (e.target.closest("#lbPrev"))  return render(at - 1);
      if (e.target.closest("#lbNext"))  return render(at + 1);
      if (e.target === lbImg) {
        lbImg.classList.toggle("zoomed");
        return;
      }
      if (!e.target.closest("#lbFig")) close();
    });

    // Zooming follows the cursor so you can read any corner of a screenshot
    lbWrap.addEventListener("pointermove", function (e) {
      if (!lbImg.classList.contains("zoomed")) return;
      var r = lbImg.getBoundingClientRect();
      var x = ((e.clientX - r.left) / r.width) * 100;
      var y = ((e.clientY - r.top) / r.height) * 100;
      lbImg.style.transformOrigin =
        Math.max(0, Math.min(100, x)) + "% " + Math.max(0, Math.min(100, y)) + "%";
    });

    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape")     { e.preventDefault(); close(); }
      if (e.key === "ArrowLeft")  { e.preventDefault(); render(at - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); render(at + 1); }
    });
  }

  /* ---- Highlight the current section in the case-study contents ---- */
  var tocLinks = document.querySelectorAll(".case-toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var map = {};
    tocLinks.forEach(function (a) {
      var target = document.querySelector(a.getAttribute("href"));
      if (target) map[target.id] = a;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          tocLinks.forEach(function (a) { a.classList.remove("active"); });
          if (map[entry.target.id]) map[entry.target.id].classList.add("active");
        }
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    Object.keys(map).forEach(function (id) {
      spy.observe(document.getElementById(id));
    });
  }
})();

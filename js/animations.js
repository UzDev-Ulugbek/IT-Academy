/* ============================================================
   CodeTime IT Academy - animations.js
   Scroll reveal, counters, typing effect, skill bars, particles
   ============================================================ */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     1. SCROLL REVEAL (Intersection Observer)
     Reveals .reveal, .reveal-left, .reveal-right, .reveal-scale,
     and .stagger containers when they enter the viewport.
  --------------------------------------------------------- */
  function initScrollReveal() {
    var targets = document.querySelectorAll(
      ".reveal, .reveal-left, .reveal-right, .reveal-scale, .stagger"
    );
    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("visible"); });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    targets.forEach(function (el) { observer.observe(el); });
  }

  /* ---------------------------------------------------------
     2. COUNTER ANIMATION
     Elements with [data-count] count up when in viewport (once).
  --------------------------------------------------------- */
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var prefix = el.getAttribute("data-prefix") || "";
    var noFormat = el.hasAttribute("data-noformat");
    var duration = 1800;
    var start = 0;
    var startTime = null;

    function easeOutQuad(t) { return t * (2 - t); }

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = easeOutQuad(progress);
      var current = start + (target - start) * eased;
      var isFloat = target % 1 !== 0;
      var display;
      if (isFloat) {
        display = current.toFixed(1);
      } else if (noFormat) {
        display = String(Math.floor(current));
      } else {
        display = Math.floor(current).toLocaleString();
      }
      el.textContent = prefix + display + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        var finalVal;
        if (isFloat) {
          finalVal = target.toFixed(1);
        } else if (noFormat) {
          finalVal = String(target);
        } else {
          finalVal = target.toLocaleString();
        }
        el.textContent = prefix + finalVal + suffix;
      }
    }
    requestAnimationFrame(step);
  }

  function initCounters() {
    var counters = document.querySelectorAll("[data-count]");
    if (!counters.length) return;
    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCounter);
      return;
    }
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach(function (el) { observer.observe(el); });
  }

  /* ---------------------------------------------------------
     3. SKILL PROGRESS BARS
     Fill .skill-fill to its data-percent when visible.
  --------------------------------------------------------- */
  function initSkillBars() {
    var bars = document.querySelectorAll(".skill-fill");
    if (!bars.length) return;
    if (!("IntersectionObserver" in window)) {
      bars.forEach(function (b) { b.style.width = b.getAttribute("data-percent") + "%"; });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var bar = entry.target;
            bar.style.width = bar.getAttribute("data-percent") + "%";
            obs.unobserve(bar);
          }
        });
      },
      { threshold: 0.4 }
    );
    bars.forEach(function (b) { observer.observe(b); });
  }

  /* ---------------------------------------------------------
     4. TYPING EFFECT (hero subtitle)
     Cycles through words inside [data-typing] (JSON array).
  --------------------------------------------------------- */
  function initTyping() {
    var el = document.querySelector("[data-typing]");
    if (!el) return;
    var words;
    try {
      words = JSON.parse(el.getAttribute("data-typing"));
    } catch (e) {
      words = ["Web Development", "Data Science", "Cybersecurity"];
    }
    var textEl = el.querySelector(".typed-text");
    if (!textEl) return;

    var wordIndex = 0;
    var charIndex = 0;
    var deleting = false;

    function tick() {
      var current = words[wordIndex];
      if (!deleting) {
        textEl.textContent = current.substring(0, charIndex + 1);
        charIndex++;
        if (charIndex === current.length) {
          deleting = true;
          return setTimeout(tick, 1600);
        }
      } else {
        textEl.textContent = current.substring(0, charIndex - 1);
        charIndex--;
        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % words.length;
        }
      }
      setTimeout(tick, deleting ? 55 : 110);
    }
    tick();
  }

  /* ---------------------------------------------------------
     5. ANIMATED CODE TYPING (hero code card)
     Types lines into the code card body sequentially.
  --------------------------------------------------------- */
  function initCodeTyping() {
    var body = document.querySelector("[data-code-typing]");
    if (!body) return;
    var lines = [
      { html: '<span class="code-com"># Welcome to CodeTime</span>' },
      { html: '<span class="code-kw">def</span> <span class="code-fn">learn</span>(skill):' },
      { html: '    mastery = build(skill)' },
      { html: '    <span class="code-kw">return</span> <span class="code-str">"success"</span>' },
      { html: '' },
      { html: 'future = <span class="code-fn">learn</span>(<span class="code-str">"coding"</span>)' },
      { html: '<span class="code-fn">print</span>(future)  <span class="code-com"># success</span>' }
    ];
    var i = 0;
    body.innerHTML = "";

    function addLine() {
      if (i >= lines.length) {
        // restart loop after a pause
        setTimeout(function () {
          body.innerHTML = "";
          i = 0;
          addLine();
        }, 3500);
        return;
      }
      var div = document.createElement("div");
      div.className = "line";
      div.innerHTML = lines[i].html || "&nbsp;";
      body.appendChild(div);
      i++;
      setTimeout(addLine, 550);
    }
    addLine();
  }

  /* ---------------------------------------------------------
     6. PARTICLE BACKGROUND (canvas, hero section)
     Lightweight tech-themed floating particles + connections.
  --------------------------------------------------------- */
  function initParticles() {
    var container = document.getElementById("particles");
    if (!container) return;

    var canvas = document.createElement("canvas");
    var ctx = canvas.getContext("2d");
    container.appendChild(canvas);

    var particles = [];
    var width, height;
    var count = 0;

    function resize() {
      width = canvas.width = container.offsetWidth;
      height = canvas.height = container.offsetHeight;
      count = Math.min(70, Math.floor(width / 18));
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          r: Math.random() * 2 + 1
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(6, 182, 212, 0.7)";
        ctx.fill();

        for (var j = i + 1; j < particles.length; j++) {
          var q = particles[j];
          var dx = p.x - q.x;
          var dy = p.y - q.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = "rgba(37, 99, 235, " + (0.12 * (1 - dist / 120)) + ")";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }

    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 200);
    });
    resize();
    draw();
  }

  /* ---------------------------------------------------------
     Initialize on DOM ready
  --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initScrollReveal();
    initCounters();
    initSkillBars();
    initTyping();
    initCodeTyping();
    initParticles();
  });
})();

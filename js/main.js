/* ============================================================
   CodeTime IT Academy - main.js
   Core UI: loader, navbar, mobile menu, back-to-top,
   course filter/search, testimonial slider, form validation,
   FAQ accordion, newsletter, wishlist
   ============================================================ */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     1. LOADING SCREEN - fade out after load
  --------------------------------------------------------- */
  function initLoader() {
    var loader = document.getElementById("loader");
    if (!loader) return;
    window.addEventListener("load", function () {
      setTimeout(function () {
        loader.classList.add("hidden");
      }, 1200);
    });
    // Fallback in case 'load' already fired
    setTimeout(function () { loader.classList.add("hidden"); }, 2500);
  }

  /* ---------------------------------------------------------
     2. NAVBAR scroll effect + back-to-top visibility
  --------------------------------------------------------- */
  function initNavbarScroll() {
    var navbar = document.getElementById("navbar");
    var backToTop = document.getElementById("backToTop");
    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (navbar) navbar.classList.toggle("scrolled", y > 50);
      if (backToTop) backToTop.classList.toggle("show", y > 400);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------
     3. MOBILE MENU toggle (hamburger -> X)
  --------------------------------------------------------- */
  function initMobileMenu() {
    var toggle = document.getElementById("navToggle");
    var menu = document.getElementById("navMenu");
    if (!toggle || !menu) return;
    toggle.addEventListener("click", function () {
      toggle.classList.toggle("active");
      menu.classList.toggle("open");
    });
    // Close on link click
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.classList.remove("active");
        menu.classList.remove("open");
      });
    });
  }

  /* ---------------------------------------------------------
     4. BACK TO TOP button
  --------------------------------------------------------- */
  function initBackToTop() {
    var btn = document.getElementById("backToTop");
    if (!btn) return;
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------------------------------------------------------
     5. COURSE FILTER + SEARCH + SORT (courses page)
  --------------------------------------------------------- */
  function initCourseFilter() {
    var grid = document.getElementById("coursesGrid");
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".course-card"));
    var filterBtns = document.querySelectorAll(".filter-btn");
    var searchInput = document.getElementById("courseSearch");
    var sortSelect = document.getElementById("sortSelect");
    var noResults = document.getElementById("noResults");
    var activeCategory = "all";

    function apply() {
      var term = searchInput ? searchInput.value.trim().toLowerCase() : "";
      var visibleCount = 0;
      cards.forEach(function (card) {
        var cat = card.getAttribute("data-category");
        var title = (card.getAttribute("data-title") || "").toLowerCase();
        var matchCat = activeCategory === "all" || cat === activeCategory;
        var matchSearch = !term || title.indexOf(term) !== -1;
        if (matchCat && matchSearch) {
          card.style.display = "";
          card.classList.remove("hide");
          visibleCount++;
        } else {
          card.style.display = "none";
        }
      });
      if (noResults) noResults.style.display = visibleCount === 0 ? "block" : "none";
    }

    function sortCards(type) {
      var sorted = cards.slice();
      sorted.sort(function (a, b) {
        if (type === "price-low") {
          return parseFloat(a.getAttribute("data-price")) - parseFloat(b.getAttribute("data-price"));
        } else if (type === "price-high") {
          return parseFloat(b.getAttribute("data-price")) - parseFloat(a.getAttribute("data-price"));
        } else if (type === "rating") {
          return parseFloat(b.getAttribute("data-rating")) - parseFloat(a.getAttribute("data-rating"));
        }
        // popular = by students desc
        return parseFloat(b.getAttribute("data-students")) - parseFloat(a.getAttribute("data-students"));
      });
      sorted.forEach(function (card) { grid.appendChild(card); });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterBtns.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        activeCategory = btn.getAttribute("data-filter");
        apply();
      });
    });

    if (searchInput) searchInput.addEventListener("input", apply);
    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        sortCards(sortSelect.value);
      });
    }
  }

  /* ---------------------------------------------------------
     6. WISHLIST heart toggle
  --------------------------------------------------------- */
  function initWishlist() {
    document.querySelectorAll(".wishlist").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        btn.classList.toggle("active");
        btn.textContent = btn.classList.contains("active") ? "\u2665" : "\u2661";
      });
    });
  }

  /* ---------------------------------------------------------
     7. TESTIMONIAL SLIDER (auto + dots + swipe)
  --------------------------------------------------------- */
  function initTestimonialSlider() {
    var track = document.getElementById("testimonialTrack");
    var dotsWrap = document.getElementById("sliderDots");
    if (!track) return;
    var slides = track.querySelectorAll(".testimonial-card");
    var total = slides.length;
    if (!total) return;
    var index = 0;
    var timer;

    // build dots
    for (var i = 0; i < total; i++) {
      var dot = document.createElement("span");
      dot.className = "dot" + (i === 0 ? " active" : "");
      dot.setAttribute("data-index", i);
      dotsWrap.appendChild(dot);
    }
    var dots = dotsWrap.querySelectorAll(".dot");

    function goTo(n) {
      index = (n + total) % total;
      track.style.transform = "translateX(-" + index * 100 + "%)";
      dots.forEach(function (d, di) { d.classList.toggle("active", di === index); });
    }
    function next() { goTo(index + 1); }

    function startAuto() { timer = setInterval(next, 4000); }
    function stopAuto() { clearInterval(timer); }

    dots.forEach(function (d) {
      d.addEventListener("click", function () {
        goTo(parseInt(d.getAttribute("data-index"), 10));
        stopAuto(); startAuto();
      });
    });

    // swipe support
    var startX = 0;
    track.addEventListener("touchstart", function (e) {
      startX = e.touches[0].clientX; stopAuto();
    }, { passive: true });
    track.addEventListener("touchend", function (e) {
      var diff = e.changedTouches[0].clientX - startX;
      if (diff > 50) goTo(index - 1);
      else if (diff < -50) goTo(index + 1);
      startAuto();
    });

    var slider = track.closest(".testimonial-slider");
    if (slider) {
      slider.addEventListener("mouseenter", stopAuto);
      slider.addEventListener("mouseleave", startAuto);
    }
    startAuto();
  }

  /* ---------------------------------------------------------
     8. FAQ ACCORDION (one open at a time)
  --------------------------------------------------------- */
  function initFaq() {
    var items = document.querySelectorAll(".faq-item");
    items.forEach(function (item) {
      var q = item.querySelector(".faq-question");
      if (!q) return;
      q.addEventListener("click", function () {
        var isActive = item.classList.contains("active");
        items.forEach(function (it) { it.classList.remove("active"); });
        if (!isActive) item.classList.add("active");
      });
    });
  }

  /* ---------------------------------------------------------
     9. CONTACT FORM VALIDATION
  --------------------------------------------------------- */
  function initContactForm() {
    var form = document.getElementById("contactForm");
    if (!form) return;
    var success = document.getElementById("formSuccess");

    function setError(group, hasError) {
      group.classList.toggle("invalid", hasError);
    }
    function validateField(field) {
      var group = field.closest(".form-group");
      if (!group) return true;
      var value = field.value.trim();
      var valid = true;
      if (field.hasAttribute("required") && !value) valid = false;
      if (valid && field.type === "email" && value) {
        valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      }
      if (valid && field.type === "tel" && value) {
        valid = /^[+\d][\d\s()-]{6,}$/.test(value);
      }
      setError(group, !valid);
      return valid;
    }

    var fields = form.querySelectorAll("input, select, textarea");
    fields.forEach(function (f) {
      f.addEventListener("blur", function () { validateField(f); });
      f.addEventListener("input", function () {
        if (f.closest(".form-group").classList.contains("invalid")) validateField(f);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var allValid = true;
      fields.forEach(function (f) {
        if (!validateField(f)) allValid = false;
      });
      if (allValid) {
        if (success) {
          success.classList.add("show");
          success.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        form.reset();
        setTimeout(function () {
          if (success) success.classList.remove("show");
        }, 5000);
      }
    });
  }

  /* ---------------------------------------------------------
     10. NEWSLETTER form (simple success feedback)
  --------------------------------------------------------- */
  function initNewsletter() {
    var forms = document.querySelectorAll(".newsletter-form");
    forms.forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var input = form.querySelector("input");
        var btn = form.querySelector("button");
        if (input && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) {
          if (btn) { btn.textContent = "Subscribed! \u2713"; }
          input.value = "";
          setTimeout(function () { if (btn) btn.textContent = "Get Started Free"; }, 3000);
        } else if (input) {
          input.focus();
          input.style.outline = "2px solid #ef4444";
          setTimeout(function () { input.style.outline = ""; }, 1500);
        }
      });
    });
  }

  /* ---------------------------------------------------------
     Init all
  --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initLoader();
    initNavbarScroll();
    initMobileMenu();
    initBackToTop();
    initCourseFilter();
    initWishlist();
    initTestimonialSlider();
    initFaq();
    initContactForm();
    initNewsletter();
  });
})();

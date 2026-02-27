(function () {
  "use strict";

  var header = document.getElementById("header");
  var navMenu = document.getElementById("nav-menu");
  var navToggle = document.querySelector(".nav__toggle");
  var navLinks = document.querySelectorAll(".nav__link");
  var sections = document.querySelectorAll(".section");
  var revealElements = document.querySelectorAll("[data-reveal]");
  var opening = document.getElementById("opening");
  var openingOverlay = opening ? opening.querySelector(".opening__overlay") : null;

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ----- Opening animation: intro then curtain up, then allow scroll -----
  function initOpening() {
    if (!opening) {
      document.body.classList.remove("opening-active");
      return;
    }
    if (!openingOverlay || reducedMotion) {
      opening.classList.add("opening--done");
      document.body.classList.remove("opening-active");
      return;
    }
    window.setTimeout(function () {
      opening.classList.add("opening--exit");
      openingOverlay.addEventListener("animationend", function onExitEnd() {
        opening.classList.add("opening--done");
        document.body.classList.remove("opening-active");
      }, { once: true });
    }, 2500);
  }
  initOpening();

  // ----- Section in-view: add .section--in-view for section transitions -----
  function initSectionObserver() {
    if (!sections.length) return;
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("section--in-view");
          }
        });
      },
      {
        root: null,
        rootMargin: "0px 0px -12% 0px",
        threshold: 0
      }
    );
    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  // ----- Process steps: each step gets .is-in-view when it scrolls into view (staggered scroll effect) -----
  function initProcessStepObserver() {
    var processSteps = document.querySelectorAll(".process .process-step");
    if (!processSteps.length || reducedMotion) {
      processSteps.forEach(function (step) {
        step.classList.add("is-in-view");
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in-view");
          }
        });
      },
      { root: null, rootMargin: "0px 0px -15% 0px", threshold: 0 }
    );
    processSteps.forEach(function (step) {
      observer.observe(step);
    });
  }

  // ----- Reveal elements (e.g. timeline items): add .is-visible with stagger -----
  function initRevealObserver() {
    if (!revealElements.length || reducedMotion) {
      revealElements.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var index = Array.prototype.indexOf.call(el.parentElement.children, el);
            var delay = index * 120;
            setTimeout(function () {
              el.classList.add("is-visible");
            }, delay);
            observer.unobserve(el);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0 }
    );
    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  // ----- Header background on scroll -----
  function initHeaderScroll() {
    if (!header) return;
    function updateHeader() {
      if (window.scrollY > 60) {
        header.classList.add("is-scrolled");
      } else {
        header.classList.remove("is-scrolled");
      }
    }
    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();
  }

  // ----- Active nav link and section-nav dots based on scroll position -----
  function initNavActive() {
    var sectionNavDots = document.querySelectorAll(".section-nav__dot");
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.getAttribute("id");
          if (!id) return;
          if (navLinks.length) {
            navLinks.forEach(function (link) {
              var href = link.getAttribute("href") || "";
              if (href === "#" + id) {
                link.classList.add("is-active");
              } else {
                link.classList.remove("is-active");
              }
            });
          }
          sectionNavDots.forEach(function (dot) {
            if (dot.getAttribute("data-section") === id) {
              dot.classList.add("is-active");
            } else {
              dot.classList.remove("is-active");
            }
          });
        });
      },
      { root: null, rootMargin: "-30% 0px -60% 0px", threshold: 0 }
    );
    sections.forEach(function (section) {
      observer.observe(section);
    });
    var hero = document.getElementById("hero");
    if (hero) {
      observer.observe(hero);
    }
  }

  // ----- Smooth scroll for anchor links -----
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener("click", function (e) {
        var href = this.getAttribute("href");
        if (href === "#") return;
        var target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
        if (navMenu && navMenu.classList.contains("is-open")) {
          navToggle.setAttribute("aria-expanded", "false");
          navMenu.classList.remove("is-open");
        }
      });
    });
  }

  // ----- Mobile nav toggle -----
  function initNavToggle() {
    if (!navToggle || !navMenu) return;
    navToggle.addEventListener("click", function () {
      var open = navMenu.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // ----- Project card expand / collapse -----
  function initProjectExpand() {
    document.querySelectorAll(".project-card__expand").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var controls = this.getAttribute("aria-controls");
        var detail = controls ? document.getElementById(controls) : null;
        if (!detail) return;
        var expanded = this.getAttribute("aria-expanded") === "true";
        this.setAttribute("aria-expanded", !expanded);
        detail.hidden = expanded;
      });
    });
  }

  // ----- Hero photo: try several filenames so it works when the file is in assets -----
  function initHeroPhoto() {
    var img = document.querySelector(".hero__photo");
    var fallback = img ? img.nextElementSibling : null;
    if (!img || !fallback) return;
    img.style.display = "none";
    fallback.style.display = "flex";
    var base = "assets/";
    var candidates = [
      "meenakshi-photo.jpg",
      "meenakshi-photo.jpeg",
      "meenakshi-photo.png",
      "meenakshi-photo.JPG",
      "meenakshi-photo.JPEG",
      "meenakshi-photo.PNG"
    ];
    var index = 0;
    function tryNext() {
      if (index >= candidates.length) return;
      var testSrc = base + candidates[index];
      index += 1;
      var testImg = new Image();
      testImg.onload = function () {
        img.src = testSrc;
        img.style.display = "";
        fallback.style.display = "none";
      };
      testImg.onerror = tryNext;
      testImg.src = testSrc;
    }
    tryNext();
  }

  // ----- Sticky CTA: show after scroll, hide when contact is in view -----
  function initStickyCta() {
    var stickyCta = document.getElementById("sticky-cta");
    var contactSection = document.getElementById("contact");
    if (!stickyCta || !contactSection) return;
    function updateStickyCta() {
      var scrollY = window.scrollY;
      var contactTop = contactSection.getBoundingClientRect().top + scrollY;
      var contactInView = contactSection.getBoundingClientRect().top < window.innerHeight * 0.5;
      if (scrollY > 400 && !contactInView) {
        stickyCta.classList.add("is-visible");
      } else {
        stickyCta.classList.remove("is-visible");
      }
    }
    window.addEventListener("scroll", updateStickyCta, { passive: true });
  }

  // Run all
  initSectionObserver();
  initRevealObserver();
  initHeaderScroll();
  initNavActive();
  initSmoothScroll();
  initNavToggle();
  initHeroPhoto();
  initProjectExpand();
  initStickyCta();
})();

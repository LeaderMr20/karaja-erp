(function () {
  "use strict";

  const config = window.KARAJA_CONFIG || {};
  const I18N = window.KARAJA_I18N || { en: {}, ar: {} };
  const demoUrl = (config.demoUrl || "#contact").trim();
  const whatsappNumber = (config.whatsappNumber || "").replace(/\D/g, "");
  const companyName = config.companyName || "التقنية المرنة لنظم المعلومات";

  /* ---------------- Language (Arabic / English) ---------------- */
  const LANG_KEY = "karajaLang";
  let lang = "ar";
  try { lang = localStorage.getItem(LANG_KEY) === "en" ? "en" : "ar"; } catch (e) {}
  // A link like ?lang=en or ?lang=ar overrides the saved choice.
  const urlLang = new URLSearchParams(location.search).get("lang");
  if (urlLang === "en" || urlLang === "ar") lang = urlLang;

  const t = (key, ...args) => {
    const v = (I18N[lang] && I18N[lang][key]) ?? (I18N.ar && I18N.ar[key]);
    return typeof v === "function" ? v(...args) : v;
  };

  // Remember the original Arabic so we can switch back.
  const arTitle = document.title;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.dataset.ar = el.innerHTML; });
  document.querySelectorAll("[data-i18n-alt]").forEach((el) => { el.dataset.arAlt = el.alt; });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.dataset.arAria = el.getAttribute("aria-label"); });

  const langListeners = [];

  const applyLang = () => {
    const en = lang === "en";
    document.documentElement.lang = lang;
    document.documentElement.dir = en ? "ltr" : "rtl";
    document.title = en ? I18N.en.pageTitle : arTitle;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = en ? I18N.en[el.dataset.i18n] : el.dataset.ar;
      if (typeof val === "string") el.innerHTML = val;
    });
    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      el.alt = en ? (I18N.en[el.dataset.i18nAlt] || el.dataset.arAlt) : el.dataset.arAlt;
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      el.setAttribute("aria-label", en ? (I18N.en[el.dataset.i18nAria] || el.dataset.arAria) : el.dataset.arAria);
    });

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.textContent = t("langBtn");
      langBtn.setAttribute("aria-label", t("langBtnAria"));
      langBtn.lang = en ? "ar" : "en";
    }
    langListeners.forEach((fn) => fn());
  };

  const langToggle = document.getElementById("langToggle");
  if (langToggle) {
    langToggle.addEventListener("click", () => {
      lang = lang === "en" ? "ar" : "en";
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
      applyLang();
    });
  }

  /* ---------------- Links & basic content ---------------- */
  document.querySelectorAll("[data-demo-link]").forEach((link) => {
    link.href = demoUrl;
    if (demoUrl === "#contact") {
      link.removeAttribute("target");
      link.removeAttribute("rel");
    }
  });

  document.querySelectorAll("[data-company-name]").forEach((node) => {
    node.textContent = companyName;
  });

  const updateWhatsapp = () => {
    document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
      if (whatsappNumber && !whatsappNumber.endsWith("000000000")) {
        link.href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(t("waMessage"))}`;
      } else {
        link.href = "#contact";
      }
    });
  };
  langListeners.push(updateWhatsapp);

  /* ---------------- Live counters ---------------- */
  // Shown value = 1000 + real count stored on abacus.jasoncameron.dev
  const COUNTER_API = "https://abacus.jasoncameron.dev";
  const COUNTER_NS = "k7f9e0ecaf291";
  const COUNTER_BASE = 1000;

  const counterCall = (action, key) =>
    fetch(`${COUNTER_API}/${action}/${COUNTER_NS}/${key}`, { keepalive: true })
      .then((res) => res.json())
      .then((data) => (typeof data.value === "number" ? data.value : 0))
      .catch(() => null);

  const counterValues = {};
  const showCount = (key, value) => {
    if (typeof value !== "number") return;
    counterValues[key] = value;
    document.querySelectorAll(`[data-counter="${key}"]`).forEach((node) => {
      node.textContent = (COUNTER_BASE + value).toLocaleString("en-US");
    });
  };
  langListeners.push(() => Object.keys(counterValues).forEach((k) => showCount(k, counterValues[k])));

  // Count a visit once per browser session so refreshing doesn't inflate it.
  let visitAction = "get";
  try {
    if (!sessionStorage.getItem("karajaVisited")) {
      sessionStorage.setItem("karajaVisited", "1");
      visitAction = "hit";
    }
  } catch (e) { visitAction = "hit"; }
  counterCall(visitAction, "visits").then((v) => showCount("visits", v));
  counterCall("get", "downloads").then((v) => showCount("downloads", v));

  // Every download (single or network edition) adds to the total; the network edition is also counted on its own.
  document.querySelectorAll("[data-demo-link], [data-net-link], [data-pos-link]").forEach((link) => {
    link.addEventListener("click", () => {
      counterCall("hit", "downloads").then((v) => showCount("downloads", v));
      if (link.hasAttribute("data-net-link")) counterCall("hit", "downloads_net");
      if (link.hasAttribute("data-pos-link")) counterCall("hit", "downloads_pos");
    });
  });

  /* ---------------- 5-star rating ---------------- */
  // Each star level has its own counter (rate1..rate5); the average is computed from them.
  const RATED_KEY = "karajaRated";
  const stars = Array.from(document.querySelectorAll(".rating-stars .star"));
  const avgEl = document.querySelector("[data-rating-avg]");
  const avgStarsEl = document.querySelector("[data-rating-avg-stars]");
  const countEl = document.querySelector("[data-rating-count]");
  const msgEl = document.querySelector("[data-rating-msg]");
  let ratingCounts = null;
  let myRating = 0;
  let msgKey = "";
  try { myRating = parseInt(localStorage.getItem(RATED_KEY), 10) || 0; } catch (e) {}

  const paintStars = (n) => {
    stars.forEach((s) => s.classList.toggle("on", Number(s.dataset.star) <= n));
  };

  const renderRating = () => {
    if (ratingCounts) {
      const total = ratingCounts.reduce((a, b) => a + b, 0);
      const sum = ratingCounts.reduce((a, c, i) => a + c * (i + 1), 0);
      avgEl.hidden = total === 0;
      avgStarsEl.parentElement.hidden = total === 0;
      if (total > 0) {
        const avg = sum / total;
        avgEl.textContent = avg.toFixed(1);
        avgStarsEl.style.width = `${(avg / 5) * 100}%`;
        countEl.textContent = `${t("rOf5")} · ${t("rCount", total)}`;
      } else {
        avgEl.textContent = "—";
        avgStarsEl.style.width = "0%";
        countEl.textContent = t("rNone");
      }
    }
    stars.forEach((s) => {
      const v = Number(s.dataset.star);
      s.setAttribute("aria-checked", String(v === myRating));
      s.disabled = myRating > 0;
    });
    paintStars(myRating);
    if (msgKey) msgEl.textContent = msgKey === "rAlready" ? t("rAlready", myRating) : t(msgKey);
  };
  langListeners.push(renderRating);

  if (stars.length) {
    if (myRating) msgKey = "rAlready";
    Promise.all([1, 2, 3, 4, 5].map((n) => counterCall("get", `rate${n}`))).then((vals) => {
      ratingCounts = vals.map((v) => v || 0);
      renderRating();
    });

    stars.forEach((star) => {
      const v = Number(star.dataset.star);
      star.addEventListener("mouseenter", () => { if (!myRating) paintStars(v); });
      star.addEventListener("focus", () => { if (!myRating) paintStars(v); });
      star.addEventListener("mouseleave", () => paintStars(myRating));
      star.addEventListener("blur", () => paintStars(myRating));
      star.addEventListener("click", () => {
        if (myRating) return;
        stars.forEach((s) => { s.disabled = true; });
        counterCall("hit", `rate${v}`).then((newVal) => {
          if (newVal === null) {
            stars.forEach((s) => { s.disabled = false; });
            msgKey = "rError";
            renderRating();
            return;
          }
          myRating = v;
          try { localStorage.setItem(RATED_KEY, String(v)); } catch (e) {}
          if (ratingCounts) ratingCounts[v - 1] = newVal;
          msgKey = "rThanks";
          renderRating();
        });
      });
    });
  }

  /* ---------------- Screenshot gallery + lightbox ---------------- */
  const lightbox = document.getElementById("lightbox");
  const shotBtns = Array.from(document.querySelectorAll(".shot-btn"));
  if (lightbox && shotBtns.length && typeof lightbox.showModal === "function") {
    const lbImg = lightbox.querySelector(".lb-img");
    const lbCap = lightbox.querySelector(".lb-cap");
    let current = 0;

    const show = (i) => {
      current = (i + shotBtns.length) % shotBtns.length;
      const img = shotBtns[current].querySelector("img");
      const cap = shotBtns[current].parentElement.querySelector("figcaption");
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = cap ? cap.textContent : "";
    };

    shotBtns.forEach((btn, i) => btn.addEventListener("click", () => { show(i); lightbox.showModal(); }));

    // In RTL the "next" arrow sits on the left, so map buttons/keys by visual direction.
    const step = (visualDir) => show(current + (document.documentElement.dir === "rtl" ? -visualDir : visualDir));
    lightbox.addEventListener("click", (e) => {
      const action = e.target.closest("[data-lb]")?.dataset.lb;
      if (action === "close" || e.target === lightbox) lightbox.close();
      else if (action === "next") show(current + 1);
      else if (action === "prev") show(current - 1);
    });
    lightbox.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    });

    // Swipe on touch screens.
    let touchX = null;
    lightbox.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener("touchend", (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
      touchX = null;
    });
  }

  /* ---------------- "Try it free" bubble ---------------- */
  // Shows after the hero, hides near the network section / footer, can be dismissed for the session.
  const bubble = document.getElementById("tryBubble");
  if (bubble) {
    const KEY = "karajaTryClosed";
    let closed = false;
    try { closed = sessionStorage.getItem(KEY) === "1"; } catch (e) {}
    const hero = document.querySelector(".hero");
    const avoid = [document.getElementById("network"), document.querySelector(".site-footer")].filter(Boolean);
    const inView = new Set();
    let pastHero = false;

    const update = () => {
      const show = !closed && pastHero && inView.size === 0;
      if (show && bubble.hidden) { bubble.hidden = false; requestAnimationFrame(() => bubble.classList.add("show")); }
      else if (!show && !bubble.hidden) {
        bubble.classList.remove("show");
        setTimeout(() => { if (!bubble.classList.contains("show")) bubble.hidden = true; }, 350);
      }
    };

    if ("IntersectionObserver" in window) {
      if (hero) new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; update(); }).observe(hero);
      else pastHero = true;
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
        update();
      }, { threshold: 0.05 });
      avoid.forEach((el) => io.observe(el));
    }

    document.getElementById("tryBubbleClose")?.addEventListener("click", () => {
      closed = true;
      try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
      update();
    });

    // A small attention nudge every few seconds while visible.
    setInterval(() => {
      if (bubble.hidden) return;
      bubble.classList.remove("nudge"); void bubble.offsetWidth; bubble.classList.add("nudge");
    }, 7000);
  }

  /* ---------------- Misc ---------------- */
  const year = document.getElementById("currentYear");
  if (year) year.textContent = new Date().getFullYear();

  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {
    const setMenuLabel = () => {
      const isOpen = mainNav.classList.contains("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? t("menuClose") : t("menuOpen"));
    };
    langListeners.push(setMenuLabel);

    menuToggle.addEventListener("click", () => {
      mainNav.classList.toggle("open");
      setMenuLabel();
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        setMenuLabel();
      });
    });
  }

  // Keep only one FAQ item open at a time.
  document.querySelectorAll(".faq-list details").forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        document.querySelectorAll(".faq-list details").forEach((other) => {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  applyLang();
})();

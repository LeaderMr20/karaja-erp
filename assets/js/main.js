(function () {
  "use strict";

  const config = window.KARAJA_CONFIG || {};
  const demoUrl = (config.demoUrl || "#contact").trim();
  const whatsappNumber = (config.whatsappNumber || "").replace(/\D/g, "");
  const companyName = config.companyName || "التقنية المرنة لنظم المعلومات";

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

  document.querySelectorAll("[data-whatsapp-link]").forEach((link) => {
    if (whatsappNumber && !whatsappNumber.endsWith("000000000")) {
      const message = encodeURIComponent("مرحباً، أرغب في التواصل ومعرفة تفاصيل نظام KARAJA ERP وتجربة البرنامج.");
      link.href = `https://wa.me/${whatsappNumber}?text=${message}`;
    } else {
      link.href = "#contact";
      link.addEventListener("click", (event) => {
        event.preventDefault();
        alert("أضف رقم واتساب الصحيح في الملف assets/js/config.js أولاً.");
      });
    }
  });

  // Live counters: shown value = 1000 + real count stored on abacus.jasoncameron.dev
  const COUNTER_API = "https://abacus.jasoncameron.dev";
  const COUNTER_NS = "k7f9e0ecaf291";
  const COUNTER_BASE = 1000;

  const showCount = (key, value) => {
    if (typeof value !== "number") return;
    document.querySelectorAll(`[data-counter="${key}"]`).forEach((node) => {
      node.textContent = (COUNTER_BASE + value).toLocaleString("en-US");
    });
  };

  const counterCall = (action, key) =>
    fetch(`${COUNTER_API}/${action}/${COUNTER_NS}/${key}`, { keepalive: true })
      .then((res) => res.json())
      .then((data) => (typeof data.value === "number" ? data.value : 0))
      .catch(() => null);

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

  document.querySelectorAll("[data-demo-link]").forEach((link) => {
    link.addEventListener("click", () => {
      counterCall("hit", "downloads").then((v) => showCount("downloads", v));
    });
  });

  const year = document.getElementById("currentYear");
  if (year) year.textContent = new Date().getFullYear();

  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "إغلاق القائمة" : "فتح القائمة");
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "فتح القائمة");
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
})();

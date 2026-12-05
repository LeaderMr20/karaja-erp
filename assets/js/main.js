(function () {
  "use strict";

  const config = window.KARAJA_CONFIG || {};
  const demoUrl = (config.demoUrl || "#contact").trim();
  const whatsappNumber = (config.whatsappNumber || "").replace(/\D/g, "");
  const email = (config.email || "").trim();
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

  document.querySelectorAll("[data-email-link]").forEach((link) => {
    if (email && !email.includes("example.com")) {
      link.href = `mailto:${email}?subject=${encodeURIComponent("استفسار عن KARAJA ERP")}`;
      link.textContent = `راسلنا بالبريد: ${email}`;
    } else {
      link.href = "#contact";
      link.addEventListener("click", (event) => {
        event.preventDefault();
        alert("أضف بريد التواصل الصحيح في الملف assets/js/config.js أولاً.");
      });
    }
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

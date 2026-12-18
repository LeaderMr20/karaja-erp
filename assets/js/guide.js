(function () {
  "use strict";
  const config = window.KARAJA_CONFIG || {};

  // WhatsApp links
  const wa = (config.whatsappNumber || "").replace(/\D/g, "");
  if (wa) {
    const msg = encodeURIComponent("مرحباً، لدي سؤال عن استخدام برنامج KARAJA ERP.");
    document.querySelectorAll("[data-whatsapp-link]").forEach((a) => { a.href = `https://wa.me/${wa}?text=${msg}`; });
  }

  const year = document.getElementById("currentYear");
  if (year) year.textContent = new Date().getFullYear();

  // Mobile table of contents
  const toc = document.getElementById("guideToc");
  const tocToggle = document.getElementById("tocToggle");
  if (toc && tocToggle) {
    tocToggle.addEventListener("click", () => {
      const open = toc.classList.toggle("open");
      tocToggle.setAttribute("aria-expanded", String(open));
    });
    toc.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
      toc.classList.remove("open");
      tocToggle.setAttribute("aria-expanded", "false");
    }));
  }

  // Highlight the section being read
  const links = Array.from(document.querySelectorAll(".toc-link"));
  const byId = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.classList.remove("active"));
        const l = byId.get(e.target.id);
        if (l) {
          l.classList.add("active");
          if (window.innerWidth > 900) l.scrollIntoView({ block: "nearest" });
        }
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    document.querySelectorAll(".g-section").forEach((s) => io.observe(s));
  }

  // Search: filter sections and table of contents
  const search = document.getElementById("guideSearch");
  const sections = Array.from(document.querySelectorAll(".g-section"));
  const norm = (s) => s.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  if (search) {
    search.addEventListener("input", () => {
      const q = norm(search.value.trim());
      sections.forEach((s) => {
        const hit = !q || norm(s.textContent).includes(q);
        s.classList.toggle("hidden", !hit);
        const l = byId.get(s.id);
        if (l) l.classList.toggle("hidden", !hit);
      });
      document.querySelectorAll(".g-part").forEach((p) => {
        p.style.display = p.querySelector(".g-section:not(.hidden)") ? "" : "none";
      });
      document.querySelectorAll(".toc-group").forEach((g) => {
        g.classList.toggle("hidden", !g.querySelector(".toc-link:not(.hidden)"));
      });
    });
  }

  // Lightbox for screenshots
  const lb = document.getElementById("lightbox");
  const btns = Array.from(document.querySelectorAll(".g-shot-btn"));
  if (lb && btns.length && typeof lb.showModal === "function") {
    const lbImg = lb.querySelector(".lb-img");
    const lbCap = lb.querySelector(".lb-cap");
    let cur = 0;
    const visible = () => btns.filter((b) => !b.closest(".g-section.hidden"));
    const show = (btn) => {
      const list = visible();
      cur = list.indexOf(btn);
      const img = btn.querySelector("img");
      lbImg.src = img.src; lbImg.alt = img.alt;
      lbCap.textContent = btn.parentElement.querySelector("figcaption")?.textContent || "";
    };
    const step = (d) => { const list = visible(); show(list[(cur + d + list.length) % list.length]); };
    btns.forEach((b) => b.addEventListener("click", () => { show(b); lb.showModal(); }));
    lb.addEventListener("click", (e) => {
      const a = e.target.closest("[data-lb]")?.dataset.lb;
      if (a === "close" || e.target === lb) lb.close();
      else if (a === "next") step(1);
      else if (a === "prev") step(-1);
    });
    // RTL: the left arrow key goes to the next image
    lb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") step(1);
      else if (e.key === "ArrowRight") step(-1);
    });
    let tx = null;
    lb.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (tx === null) return;
      const dx = e.changedTouches[0].clientX - tx;
      if (Math.abs(dx) > 40) step(dx > 0 ? 1 : -1);
      tx = null;
    });
  }
})();

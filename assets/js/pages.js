(function () {
  "use strict";
  const config = window.KARAJA_CONFIG || {};

  // WhatsApp links
  const wa = (config.whatsappNumber || "").replace(/\D/g, "");
  if (wa) {
    const msg = encodeURIComponent("مرحباً، أرغب في معرفة تفاصيل نظام KARAJA ERP لنشاطي.");
    document.querySelectorAll("[data-whatsapp-link]").forEach((a) => { a.href = `https://wa.me/${wa}?text=${msg}`; });
  }

  const year = document.getElementById("currentYear");
  if (year) year.textContent = new Date().getFullYear();

  // Same counters as the home page (abacus.jasoncameron.dev): visits once per session, download clicks.
  const API = "https://abacus.jasoncameron.dev";
  const NS = "k7f9e0ecaf291";
  const hit = (key) => fetch(`${API}/hit/${NS}/${key}`, { keepalive: true }).catch(() => {});
  try {
    if (!sessionStorage.getItem("karajaVisited")) { sessionStorage.setItem("karajaVisited", "1"); hit("visits"); }
  } catch (e) {}
  // "Try it free" bubble: only on sector pages (they have .p-hero); shows after the hero,
  // hides near the closing CTA and footer, can be dismissed for the session.
  const bubble = document.getElementById("tryBubble");
  const hero = document.querySelector(".p-hero");
  if (bubble && hero && "IntersectionObserver" in window) {
    const KEY = "karajaTryClosed";
    let closed = false;
    try { closed = sessionStorage.getItem(KEY) === "1"; } catch (e) {}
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
    new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; update(); }).observe(hero);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? inView.add(e.target) : inView.delete(e.target)));
      update();
    }, { threshold: 0.05 });
    [document.querySelector(".cta-section"), document.querySelector(".site-footer")].filter(Boolean).forEach((el) => io.observe(el));
    document.getElementById("tryBubbleClose")?.addEventListener("click", () => {
      closed = true;
      try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
      update();
    });
    setInterval(() => {
      if (bubble.hidden) return;
      bubble.classList.remove("nudge"); void bubble.offsetWidth; bubble.classList.add("nudge");
    }, 7000);
  }

  document.querySelectorAll("[data-demo-link], [data-net-link], [data-pos-link]").forEach((a) => {
    a.addEventListener("click", () => { hit("downloads"); if (a.hasAttribute("data-net-link")) hit("downloads_net"); if (a.hasAttribute("data-pos-link")) hit("downloads_pos"); });
  });
})();

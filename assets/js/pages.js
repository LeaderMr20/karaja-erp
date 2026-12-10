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
  document.querySelectorAll("[data-demo-link], [data-net-link]").forEach((a) => {
    a.addEventListener("click", () => { hit("downloads"); if (a.hasAttribute("data-net-link")) hit("downloads_net"); });
  });
})();

/*
  Google Analytics loader. Does nothing until a measurement ID is set in assets/js/config.js:
    analyticsId: "G-XXXXXXXXXX"
*/
(function () {
  "use strict";
  const id = ((window.KARAJA_CONFIG || {}).analyticsId || "").trim();
  if (!/^G-[A-Z0-9]+$/i.test(id)) return;
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", id, { anonymize_ip: true });
})();

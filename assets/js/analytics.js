/*
  Google Analytics / Google tag loader for every page.
  Set the ID in assets/js/config.js as analyticsId:
    "GTM-XXXXXXX"  → Google tag (container), as shown by Google Analytics setup
    "G-XXXXXXXXXX" → GA4 measurement ID
  Leave it empty to turn measurement off.
*/
(function () {
  "use strict";
  const id = ((window.KARAJA_CONFIG || {}).analyticsId || "").trim();
  if (!/^(GTM|G)-[A-Z0-9]+$/i.test(id)) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };

  const s = document.createElement("script");
  s.async = true;
  if (/^GTM-/i.test(id)) {
    // Google tag snippet from Google Analytics ("Install manually")
    s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);
    window.gtag("js", new Date());
  } else {
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);
    window.gtag("js", new Date());
    window.gtag("config", id);
  }
})();

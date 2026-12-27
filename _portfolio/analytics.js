"use strict";

(() => {
  // La maquette, les sous-projets GitHub Pages et les intégrations restent sans suivi.
  if (
    location.origin !== "https://antonin-lfv.github.io" ||
    window.top !== window.self ||
    !/^\/(?:(?:(?:projects|publications|contact)\/)?(?:index\.html)?|publications\/(?:ecg|vibrations|simulation|qmeans|ia-sante|tinyml)\/(?:(?:index|en)\.html)?)$/.test(
      location.pathname
    )
  )
    return;

  const measurement = "G-VNYYYW87VH";
  const disabled = "ga-disable-" + measurement;
  const preference = "antonin-analytics-v1";
  const lifetime = 180 * 24 * 60 * 60;
  const settings = document.getElementById("privacy");
  const panel = document.getElementById("consent");
  const accept = document.getElementById("accept");
  const decline = document.getElementById("decline");
  let loaded = false;
  let fromFooter = false;

  function readChoice() {
    try {
      const choice = JSON.parse(localStorage.getItem(preference));
      if (choice?.until > Date.now() && typeof choice.allowed === "boolean") return choice.allowed;
    } catch {
      /* L'absence de stockage ne vaut pas accord. */
    }
    return null;
  }

  function enable() {
    if (loaded) return;
    loaded = true;
    window[disabled] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.gtag("consent", "update", { analytics_storage: "granted" });
    window.gtag("js", new Date());
    window.gtag("set", {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_domain: location.hostname,
      cookie_expires: lifetime,
      cookie_update: false,
    });
    // Le seul appel config produit la vue de page, y compris au premier accord.
    window.gtag("config", measurement, {
      page_location: location.origin + location.pathname.replace(/index\.html$/, ""),
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurement;
    document.head.append(script);
  }

  function showPanel(open, allowed) {
    panel.hidden = !open;
    settings.setAttribute("aria-expanded", String(open));
    accept.setAttribute("aria-pressed", String(allowed === true));
    decline.setAttribute("aria-pressed", String(allowed === false));
  }

  function applyChoice(allowed) {
    showPanel(allowed === null, allowed);
    if (allowed) {
      enable();
    } else {
      window[disabled] = true;
      if (allowed === false || loaded) {
        for (const name of ["_ga", "_ga_" + measurement.slice(2)]) {
          document.cookie = name + "=; Max-Age=0; Path=/; Secure; Domain=" + location.hostname;
          document.cookie = name + "=; Max-Age=0; Path=/; Secure";
        }
      }
      // Au retrait, décharger aussi le script déjà présent dans ce document.
      if (loaded) location.reload();
    }
  }

  function choose(allowed) {
    try {
      localStorage.setItem(preference, JSON.stringify({ allowed, until: Date.now() + lifetime * 1000 }));
    } catch {
      // Si le navigateur refuse l'écriture, ne pas activer la collecte.
      try {
        localStorage.removeItem(preference);
      } catch {
        /* Stockage inaccessible. */
      }
      allowed = false;
    }
    applyChoice(allowed);
    if (fromFooter) settings.focus({ preventScroll: true });
    fromFooter = false;
  }

  new ResizeObserver(() => {
    document.documentElement.style.setProperty("--consent-height", panel.offsetHeight + "px");
  }).observe(panel);
  settings.hidden = false;
  settings.addEventListener("click", () => {
    fromFooter = true;
    showPanel(true, readChoice());
    decline.focus({ preventScroll: true });
  });
  accept.addEventListener("click", () => choose(true));
  decline.addEventListener("click", () => choose(false));
  panel.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (fromFooter) {
      applyChoice(readChoice());
      settings.focus({ preventScroll: true });
      fromFooter = false;
    } else {
      choose(false);
    }
  });
  window.addEventListener("storage", (event) => {
    if (event.key === preference || event.key === null) applyChoice(readChoice());
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) applyChoice(readChoice());
  });
  applyChoice(readChoice());
})();

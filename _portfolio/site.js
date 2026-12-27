"use strict";

const header = document.querySelector("header");
const menu = document.getElementById("menu-button");
const nav = document.getElementById("nav");
const language = document.getElementById("language");
const readerLink = language.matches("a");
const filters = document.getElementById("filters");
const projects = [...document.querySelectorAll(".projects .work a")];
const count = document.getElementById("result-count");
const copy = document.getElementById("copy-button");
const feedback = document.getElementById("feedback");
const isFrench = () => document.documentElement.lang === "fr";

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.querySelector("use").setAttribute("href", open ? "#close" : "#menu");
  header.classList.toggle("open", open);
}

function positionUnderline() {
  if (!filters) return;
  const active = filters.querySelector("[aria-pressed=true]");
  filters.style.setProperty("--x", active.offsetLeft + "px");
  filters.style.setProperty("--y", active.offsetTop + active.offsetHeight - 5 + "px");
  filters.style.setProperty("--w", active.offsetWidth + "px");
}

function setLanguage(lang) {
  document.documentElement.lang = lang;
  document.title = document.querySelector("title").dataset[lang];
  language.setAttribute("aria-label", isFrench() ? "Read in English" : "Lire en français");
  if (feedback) feedback.textContent = "";
  if (count) count.textContent = "";
  for (const link of document.querySelectorAll("a[data-reader]")) {
    const url = new URL(link.href);
    url.pathname = url.pathname.replace(/(index|en)\.html$/, isFrench() ? "index.html" : "en.html");
    link.hreflang = lang;
    link.href = url.href;
  }
  if (location.protocol === "file:" || !storageAvailable || location.search.includes("lang=")) {
    for (const link of document.querySelectorAll('a[href*="index.html"]:not([data-reader]):not(#language)')) {
      const url = new URL(link.href);
      url.searchParams.set("lang", lang);
      link.href = url.href;
    }
  }
  positionUnderline();
}

menu.hidden = language.hidden = false;
if (filters) filters.hidden = false;
if (copy) copy.hidden = false;
header.classList.add("enhanced");
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) setMenu(false);
});
header.addEventListener("focusout", (event) => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
const mobile = window.matchMedia("(max-width: 760px)");
function positionNav() {
  setMenu(false);
  if (mobile.matches) menu.after(nav);
  else language.before(nav);
}
mobile.addEventListener("change", positionNav);
positionNav();

let storageAvailable = true;
try {
  localStorage.getItem("antonin-lang");
} catch {
  storageAvailable = false;
}
function rememberLanguage(lang) {
  try {
    localStorage.setItem("antonin-lang", lang);
  } catch {
    storageAvailable = false;
  }
}
if (readerLink) {
  // Les deux éditions partagent leurs ancres, y compris les figures et les références.
  rememberLanguage(document.documentElement.lang);
  const syncAnchor = () => {
    language.hash = location.hash;
  };
  syncAnchor();
  window.addEventListener("hashchange", syncAnchor);
}
setLanguage(document.documentElement.lang);
language.addEventListener("click", () => {
  if (readerLink) return;
  const lang = isFrench() ? "en" : "fr";
  rememberLanguage(lang);
  setLanguage(lang);
  if (location.search.includes("lang=")) {
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    try {
      history.replaceState(null, "", url.href);
    } catch {
      /* Local file. */
    }
  }
});

if (filters) {
  new ResizeObserver(positionUnderline).observe(filters);
  document.fonts.ready.then(positionUnderline);
  filters.addEventListener("click", (event) => {
    const choice = event.target.closest("button");
    if (!choice || choice.getAttribute("aria-pressed") === "true") return;
    for (const button of filters.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button === choice));
    }
    positionUnderline();
    const filter = choice.dataset.filter;
    let visible = 0;
    for (const item of projects) {
      item.hidden = filter !== "all" && !item.dataset.category.split(" ").includes(filter);
      if (!item.hidden) visible++;
    }
    count.textContent = isFrench() ? visible + " projets" : visible + " projects";
  });
}

if (copy) {
  let copyTimeout;
  copy.addEventListener("click", async () => {
    const address = document.querySelector(".email a");
    const icon = copy.querySelector("use");
    clearTimeout(copyTimeout);
    try {
      await navigator.clipboard.writeText(address.textContent);
      icon.setAttribute("href", "#check");
      copy.classList.add("copied");
      feedback.textContent = isFrench() ? "Adresse copiée" : "Email copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = isFrench() ? "Adresse sélectionnée, prête à copier" : "Email selected, ready to copy";
    }
    copyTimeout = setTimeout(() => {
      feedback.textContent = "";
      icon.setAttribute("href", "#copy");
      copy.classList.remove("copied");
    }, 2400);
  });
}

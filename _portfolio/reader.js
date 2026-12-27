"use strict";

(() => {
  const guide = document.querySelector(".guide");
  const english = document.documentElement.lang === "en";
  const toggle = document.getElementById("contents-toggle");
  const links = [...document.querySelectorAll("#sections a")];
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)));
  const compact = matchMedia("(max-width: 960px)");
  function collapse() {
    toggle.setAttribute("aria-expanded", "false");
  }
  guide.classList.add("ready");
  toggle.hidden = false;
  toggle.addEventListener("click", () => toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true")));
  document.addEventListener("click", (event) => {
    if (!toggle.contains(event.target)) collapse();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      collapse();
      toggle.focus();
    }
  });
  guide.addEventListener("focusout", (event) => {
    if (!guide.contains(event.relatedTarget)) collapse();
  });
  compact.addEventListener("change", collapse);
  // Lien actif au fil de la lecture, sans ajouter d’entrées à l’historique.
  let active, frame;
  function refresh() {
    frame = 0;
    const edge = compact.matches ? 110 : 68;
    const idx = sections.reduce((selected, section, i) => (section.getBoundingClientRect().top <= edge ? i : selected), 0);
    if (active === idx) return;
    links[active]?.removeAttribute("aria-current");
    links[idx].setAttribute("aria-current", "location");
    active = idx;
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(refresh);
  }
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  refresh();

  const viewer = document.getElementById("viewer");
  if (typeof viewer.showModal !== "function") return;
  const label = document.getElementById("viewer-label");
  const content = viewer.querySelector(".viewer-content");
  const pdf = document.getElementById("read-pdf");
  const download = viewer.querySelector("a");
  function show(node, title, isPdf) {
    label.textContent = title;
    download.hidden = controls.hidden = !isPdf;
    content.classList.remove("expanded");
    zoom.setAttribute("aria-pressed", "false");
    viewer.classList.toggle("show-pages", isPdf);
    content.replaceChildren(node);
    viewer.showModal();
    content.scrollTo(Math.max(0, (content.scrollWidth - content.clientWidth) / 2), 0);
  }
  viewer.querySelector("#dismiss").addEventListener("click", () => viewer.close());
  viewer.addEventListener("close", () => content.replaceChildren());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  // L’aperçu reprend les pages du PDF, même dans un navigateur sans lecteur intégré.
  const controls = viewer.querySelector(".page-controls");
  const count = document.getElementById("page-counter");
  const zoom = document.getElementById("zoom-page");
  const prev = document.getElementById("prev-page");
  const next = document.getElementById("next-page");
  let pages = [],
    current = 0;
  function pageNumber() {
    if (controls.hidden || !viewer.open) return;
    const edge = content.getBoundingClientRect().top + content.clientHeight / 2;
    current = pages.reduce((n, page, index) => (page.getBoundingClientRect().top <= edge ? index : n), 0);
    const text = current + 1 + " / " + pages.length;
    if (count.textContent !== text) count.textContent = text;
    prev.disabled = current === 0;
    next.disabled = current === pages.length - 1;
  }
  function turn(delta) {
    const page = pages[current + delta];
    if (page) content.scrollTo((content.scrollWidth - content.clientWidth) / 2, page.offsetTop - content.offsetTop);
    pageNumber();
  }
  prev.addEventListener("click", () => turn(-1));
  next.addEventListener("click", () => turn(1));
  content.addEventListener("scroll", pageNumber, { passive: true });
  addEventListener("resize", pageNumber);
  viewer.addEventListener("keydown", (event) => {
    if (controls.hidden) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      turn(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  zoom.addEventListener("click", () => {
    const center = (content.scrollTop + content.clientHeight / 2) / content.scrollHeight;
    zoom.setAttribute("aria-pressed", String(content.classList.toggle("expanded")));
    content.scrollTo((content.scrollWidth - content.clientWidth) / 2, center * content.scrollHeight - content.clientHeight / 2);
    pageNumber();
  });
  pdf.setAttribute("aria-haspopup", "dialog");
  pdf.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const images = document.getElementById("pdf-pages").content.cloneNode(true);
    pages = Array.from(images.querySelectorAll("img"));
    show(images, pdf.dataset.label + (english ? " · PDF (FR)" : " · PDF"), true);
    pageNumber();
    content.focus({ preventScroll: true });
  });
  for (const img of document.querySelectorAll(".paper figure > img")) {
    const button = document.createElement("button");
    button.className = "zoom";
    const number = img.parentNode.id.match(/^figure-(\d+)$/);
    const title = number ? "Figure " + number[1] : "Illustration";
    const zoomLabel = english
      ? number
        ? "Enlarge figure " + number[1]
        : "Enlarge illustration"
      : number
        ? "Agrandir la figure " + number[1]
        : "Agrandir l’illustration";
    button.setAttribute("aria-label", zoomLabel);
    button.setAttribute("aria-haspopup", "dialog");
    img.replaceWith(button);
    button.append(img);
    button.addEventListener("click", () => {
      const copy = img.cloneNode();
      copy.loading = "eager";
      show(copy, title, false);
    });
  }
})();

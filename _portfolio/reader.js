"use strict";

(() => {
  const guide = document.querySelector(".guide");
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
    download.hidden = !isPdf;
    content.replaceChildren(node);
    viewer.showModal();
    content.scrollLeft = Math.max(0, (content.scrollWidth - content.clientWidth) / 2);
  }
  viewer.querySelector("#dismiss").addEventListener("click", () => viewer.close());
  viewer.addEventListener("close", () => content.replaceChildren());
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
  // Les navigateurs mobiles affichent parfois uniquement la première page dans un cadre.
  pdf.addEventListener("click", (event) => {
    if (!navigator.pdfViewerEnabled || matchMedia("(pointer: coarse)").matches || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    const frame = document.createElement("iframe");
    frame.src = pdf.href + "#view=FitH";
    frame.title = document.querySelector(".paper h1").textContent;
    show(frame, "ECG · PDF", true);
  });
  for (const img of document.querySelectorAll(".paper figure > img")) {
    const button = document.createElement("button");
    button.className = "zoom";
    const title = "Figure " + img.parentNode.id.split("-")[1];
    button.setAttribute("aria-label", "Agrandir la figure " + title.slice(7));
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

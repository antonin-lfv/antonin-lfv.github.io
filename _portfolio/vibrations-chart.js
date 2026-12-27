"use strict";

(() => {
  const chart = document.querySelector(".vibrations-chart");
  if (!chart || !window.ResizeObserver) return;

  // Pour chaque extrait, scores[i] correspond aux mesures values[i] à values[i + 199] incluses.
  // Les distances viennent du modèle de 2023, sans réentraînement dans le navigateur.
  const data = JSON.parse(document.getElementById("vibrations-data").textContent);
  const panels = [...chart.querySelectorAll(".vibrations-panels > div")];
  const slider = document.getElementById("vibrations-shift");
  const offset = document.getElementById("vibrations-offset");
  const [previous, next, reset] = chart.querySelectorAll("button");
  const en = document.documentElement.lang === "en";
  const locale = en ? "en-US" : "fr-FR";
  const indices = new Intl.NumberFormat(locale);
  const acceleration = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const distances = new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });

  function draw(svg, tag, attributes, text = "") {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, val] of Object.entries(attributes)) node.setAttribute(key, val);
    if (text) node.textContent = text;
    svg.append(node);
  }

  function plot(svg, start, samples) {
    const width = svg.clientWidth;
    const bottom = svg.clientHeight - 23;
    if (!width || bottom <= 0) return;
    const left = 23;
    const right = width - 18;
    const x = (index) => left + ((right - left) * index) / 199;
    const y = (value) => bottom - ((bottom - 4) * value) / 18;
    svg.replaceChildren();
    for (const value of [0, 4, 8, 12, 16]) {
      draw(svg, "line", { x1: left, x2: right, y1: y(value), y2: y(value), stroke: "#d9d9d9", "stroke-width": 0.8 });
      draw(svg, "text", { x: left - 6, y: y(value) + 4, "text-anchor": "end" }, String(value));
    }
    const ticks = width < 155 ? [0, 199] : width < 220 ? [0, 100, 199] : [0, 67, 133, 199];
    for (const i of ticks) {
      draw(svg, "line", { x1: x(i), x2: x(i), y1: bottom, y2: bottom + 3, stroke: "currentColor", "stroke-width": 1 });
      draw(svg, "text", { x: x(i), y: bottom + 18, "text-anchor": "middle" }, indices.format(start + i));
    }
    const d = "M" + samples.map((value, i) => x(i) + "," + y(value)).join(" ");
    draw(svg, "path", { d, fill: "none", stroke: "var(--signal)", "stroke-width": width < 220 ? 1.1 : 1.6 });
    draw(svg, "circle", { cx: right, cy: y(samples[199]), r: 4.5, fill: "var(--point)", stroke: "white", "stroke-width": 1.4 });
  }

  function refresh() {
    const shift = slider.valueAsNumber;
    const i = shift - Number(slider.min);
    const description = panels.map((panel, k) => {
      const { start, values, scores } = data[k];
      const samples = values.slice(i, i + 200);
      const alarm = scores[i] > 140;
      const score = distances.format(scores[i]);
      const last = acceleration.format(samples[199]) + " m/s²";
      const range = "Indices " + indices.format(start + i) + (en ? " to " : " à ") + indices.format(start + i + 199);
      const status = en ? (alarm ? "Alert" : "Below threshold") : alarm ? "Alerte" : "Sous le seuil";
      panel.classList.toggle("alarm", alarm);
      panel.querySelector("strong").textContent = status + " · " + score;
      panel.querySelector("span").textContent = last;
      const svg = panel.querySelector("svg");
      const summary = en
        ? `${range}, last reading ${last}, score ${score}, ${status.toLowerCase()}`
        : `${range}, dernière mesure de ${last}, score de ${score}, ${status.toLowerCase()}`;
      svg.setAttribute("aria-label", summary);
      plot(svg, start + i, samples);
      return summary;
    });
    offset.textContent = shift > 0 ? "+" + shift : String(shift).replace("-", "−");
    const unit = en ? (Math.abs(shift) === 1 ? " reading" : " readings") : " mesures";
    slider.setAttribute("aria-valuetext", shift + unit + ". " + description.join(". "));
    previous.disabled = shift === Number(slider.min);
    next.disabled = shift === Number(slider.max);
    reset.disabled = shift === 0;
  }

  function shiftBy(steps) {
    slider.valueAsNumber += steps;
    refresh();
  }
  previous.addEventListener("click", () => shiftBy(-1));
  next.addEventListener("click", () => shiftBy(1));
  reset.addEventListener("click", () => shiftBy(-slider.valueAsNumber));
  slider.addEventListener("input", refresh);
  chart.querySelector("img").hidden = true;
  chart.querySelector(".vibrations-graph").hidden = false;
  refresh();
  new ResizeObserver(refresh).observe(chart);
})();

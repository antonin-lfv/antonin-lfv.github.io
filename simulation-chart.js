"use strict";

(() => {
  const chart = document.querySelector(".simulation-chart");
  if (!chart || !window.ResizeObserver) return;

  // Colonnes I, entrees et sorties de figures/population-2000.csv. Le pas initial n’a pas de précédent.
  const data = [
    [1, null, null],
    [30, 31, 2],
    [350, 366, 46],
    [750, 519, 119],
    [1015, 449, 184],
    [1151, 296, 160],
    [1112, 162, 201],
    [990, 72, 194],
    [887, 40, 143],
    [770, 14, 131],
    [666, 10, 114],
    [579, 6, 93],
    [504, 7, 82],
    [433, 2, 73],
    [369, 1, 65],
    [315, 1, 55],
    [275, 0, 40],
    [240, 1, 36],
    [201, 0, 39],
    [163, 2, 40],
    [148, 2, 17],
  ];
  const svg = chart.querySelector("svg");
  const slider = document.getElementById("simulation-step");
  const index = document.getElementById("sim-index");
  const infected = document.getElementById("sim-infected");
  const entries = document.getElementById("sim-entries");
  const balance = document.getElementById("sim-balance");
  const en = document.documentElement.lang === "en";
  const format = new Intl.NumberFormat(en ? "en-US" : "fr-FR");
  const last = data.length - 1;
  const left = 43;
  let step, marker, dots;

  function draw(tag, attrs, parent = svg) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  }

  function refresh() {
    const i = slider.valueAsNumber;
    const [total, added, removed] = data[i];
    const delta = added - removed;
    const difference = (delta < 0 ? "−" : "+") + Math.abs(delta);
    const incoming = added + (en ? (added === 1 ? " entry" : " entries") : added === 1 ? " entrée" : " entrées");
    const outgoing = removed + (en ? " exits" : " sorties");
    index.textContent = i;
    infected.textContent = format.format(total);
    entries.textContent = added;
    balance.textContent = `${incoming} − ${outgoing} = ${difference}`;
    slider.setAttribute(
      "aria-valuetext",
      en
        ? `${i} of ${last}, ${format.format(total)} currently infected, ${incoming}, ${outgoing}, change of ${difference}`
        : `${i} sur ${last}, ${total} infectés, ${incoming}, ${outgoing}, variation de ${difference}`
    );
    if (!marker) return;
    marker.setAttribute("x1", left + i * step);
    marker.setAttribute("x2", left + i * step);
    for (const series of dots) {
      series.forEach((point, j) => point?.setAttribute("r", j === i ? 5 : 2.8));
    }
  }

  function plot() {
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (!width || !height) return;
    const right = width - 13;
    const bottom = height - 26;
    step = (right - left) / last;
    const x = (i) => left + i * step;
    const y = (v) => bottom - (v * (bottom - 14)) / 1200;
    svg.replaceChildren();
    for (const n of [0, 300, 600, 900, 1200]) {
      draw("line", { x1: left, x2: right, y1: y(n), y2: y(n), stroke: "#d9d9d9", "stroke-width": 0.8 });
      draw("text", { x: left - 8, y: y(n) + 4, "text-anchor": "end" }).textContent = format.format(n);
    }
    for (let i = 0; i <= last; i += width < 380 ? 4 : 2) {
      draw("text", { x: x(i), y: height - 4, "text-anchor": "middle" }).textContent = i;
    }
    marker = draw("line", { y1: 10, y2: bottom + 4, stroke: "currentColor", "stroke-width": 1, "stroke-dasharray": "4 4" });
    dots = ["var(--infected)", "var(--entries)"].map((color, k) => {
      const points = data.map((row, i) => (row[k] === null ? null : [x(i), y(row[k])]));
      draw("polyline", { points: points.filter(Boolean).join(" "), fill: "none", stroke: color, "stroke-width": 2.25 });
      const group = draw("g", { fill: color, stroke: "white", "stroke-width": 1.1 });
      return points.map((p) => p && draw("circle", { cx: p[0], cy: p[1] }, group));
    });
    refresh();
  }

  slider.addEventListener("input", refresh);
  svg.addEventListener("click", (event) => {
    if (!step) return;
    slider.value = Math.round((event.clientX - svg.getBoundingClientRect().left - left) / step);
    refresh();
  });
  chart.querySelector("img").hidden = true;
  chart.querySelector(".simulation-graph").hidden = false;
  refresh();
  new ResizeObserver(plot).observe(svg);
})();

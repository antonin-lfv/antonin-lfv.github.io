"use strict";

(() => {
  const chart = document.querySelector(".ecg-chart");
  if (!chart || !window.ResizeObserver) return;

  const signals = JSON.parse(document.getElementById("ecg-data").textContent);
  const svg = chart.querySelector("svg");
  const slider = document.getElementById("ecg-trace");
  const number = document.getElementById("ecg-index");
  const value = document.getElementById("ecg-peak");
  const peak = 115;
  const paths = signals.map((samples) => "M" + samples.map((x, i) => i + "," + x).join(" "));
  const en = document.documentElement.lang === "en";
  const locale = en ? "en-US" : "fr-FR";
  const amplitude = new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });

  function draw(tag, attributes, parent = svg) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, val] of Object.entries(attributes)) node.setAttribute(key, val);
    parent.append(node);
    return node;
  }

  function label(x, y, text, anchor = "middle") {
    const node = draw("text", { x, y, "text-anchor": anchor });
    node.textContent = text;
    return node;
  }

  function refresh() {
    const i = slider.valueAsNumber - 1;
    const maximum = amplitude.format(signals[i][peak]);
    highlighted.setAttribute("d", paths[i]);
    point.setAttribute("cy", bottom - signals[i][peak] * scale);
    number.textContent = slider.value;
    value.textContent = maximum;
    slider.setAttribute(
      "aria-valuetext",
      en ? `${slider.value} of 30, peak of ${maximum} at index ${peak}` : `${slider.value} sur 30, maximum de ${maximum} à l’indice ${peak}`
    );
  }

  let highlighted, point, bottom, scale;
  function plot() {
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (!width || !height) return;
    const left = 30;
    const right = width - 14;
    const step = (right - left) / 249;
    const x = (index) => left + index * step;
    bottom = height - 23;
    scale = (bottom - 26) / 0.9;
    svg.replaceChildren();
    for (const v of [0, 0.2, 0.4, 0.6, 0.8]) {
      const y = bottom - v * scale;
      draw("line", { x1: left, x2: right, y1: y, y2: y, stroke: "#d9d9d9", "stroke-width": 0.8 });
      label(left - 8, y + 4, v.toLocaleString(locale), "end");
    }
    for (const i of [0, 50, 100, 150, 200, 249]) {
      draw("line", { x1: x(i), x2: x(i), y1: bottom, y2: bottom + 3, stroke: "currentColor", "stroke-width": 1 });
      label(x(i), height - 3, i);
    }

    // Le même repère sert aux 30 tracés, sans rééchantillonnage.
    const group = draw("g", { transform: "translate(" + left + " " + bottom + ") scale(" + step + " " + -scale + ")", fill: "none" });
    for (const d of paths) {
      draw("path", { d, stroke: "#5d84a8", opacity: 0.26, "stroke-width": 1.15, "vector-effect": "non-scaling-stroke" }, group);
    }
    highlighted = draw("path", { stroke: "var(--signal)", "stroke-width": 2, "vector-effect": "non-scaling-stroke" }, group);
    draw("line", { x1: x(peak), x2: x(peak), y1: 25, y2: bottom, stroke: "var(--peak)", "stroke-width": 1.2, "stroke-dasharray": "4 4" });
    label(x(peak), 17, peak).setAttribute("class", "ecg-marker");
    point = draw("circle", { cx: x(peak), r: 4, fill: "var(--peak)", stroke: "white", "stroke-width": 1.5 });
    refresh();
  }

  slider.addEventListener("input", refresh);
  chart.querySelector("img").hidden = true;
  chart.querySelector(".ecg-graph").hidden = false;
  new ResizeObserver(plot).observe(svg);
})();

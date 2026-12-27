"use strict";

(() => {
  const chart = document.querySelector(".tinyml-chart");
  if (!chart || !window.ResizeObserver) return;

  // Fichiers training/models/{QTinySpeechZ,TinySpeechZ}_metrics.json, avant conversion INT8.
  // Pour chaque modèle, entraînement puis validation. Les effectifs restituent les taux sans arrondi.
  const series = [
    {
      size: 30836,
      correct: [
        7373, 14328, 20737, 23144, 24286, 24876, 25228, 25463, 25739, 25880, 25975, 26111, 26218, 26434, 26500, 26593, 26694, 26683, 26784, 26950,
      ],
      loss: [
        2.0971774259172133, 1.569496022911136, 0.9984262051912022, 0.7560897969615059, 0.6472285677292171, 0.5883763456548725, 0.550394115296145,
        0.5225498454435309, 0.5012138781844139, 0.4861310834874747, 0.4716931372737897, 0.457341340454439, 0.4473923797241861, 0.4354808571614216,
        0.42755110517196393, 0.41342027686977995, 0.40296289358587173, 0.4008163428597296, 0.3901234806504041, 0.3810214331439534,
      ],
    },
    {
      size: 3855,
      correct: [1101, 2315, 2792, 2899, 2986, 3072, 3056, 3095, 3151, 3034, 3222, 3216, 3213, 3247, 3224, 3264, 3130, 3240, 3229, 3263],
      loss: [
        1.9611690178610162, 1.244099977260743, 0.8594655679898813, 0.7554342886894438, 0.6672900389217991, 0.6066021005931067, 0.6058837008151563,
        0.5929722193227513, 0.5537047069437618, 0.6278925211976938, 0.5069989711703339, 0.4964620113179532, 0.5064698619601328, 0.48327867532518587,
        0.48672278447296524, 0.46635630671152345, 0.5515181200822813, 0.46572729430309995, 0.47248754255889147, 0.4496984071961946,
      ],
    },
    {
      size: 30836,
      correct: [
        7702, 13792, 17784, 20582, 21903, 22628, 23198, 23544, 23916, 24111, 24337, 24509, 24492, 24758, 25004, 25089, 25054, 25223, 25245, 25498,
      ],
      loss: [
        2.059007299164418, 1.6143246982978745, 1.2616037631146189, 1.012259879392445, 0.8803252357888552, 0.8143858586416617, 0.7589573978774664,
        0.7223422115052283, 0.693122040283697, 0.6620034204875933, 0.6457772998204258, 0.6244279671958609, 0.6212732184333767, 0.5930942896971491,
        0.5838456311173624, 0.5670952487817641, 0.5655681966482735, 0.5522015911779108, 0.5470617404899827, 0.5323240447406222,
      ],
    },
    {
      size: 3855,
      correct: [1266, 1865, 2247, 2583, 2753, 2861, 2769, 2759, 2884, 3014, 2956, 3030, 3103, 3098, 3110, 3106, 3089, 3077, 3120, 3106],
      loss: [
        1.918532406186006, 1.4902216977491762, 1.2326620877639483, 1.02246685655819, 0.9067434805608445, 0.799098287134319, 0.904630414606223,
        0.8588670179383145, 0.7467884953847655, 0.7022700770819698, 0.6950182159007291, 0.6542189131296408, 0.625366066707402, 0.6338718379517937,
        0.6090614212355571, 0.6110908607178006, 0.6086793826557164, 0.6305862890877767, 0.5930207259769414, 0.6081644249951947,
      ],
    },
  ];
  const svg = chart.querySelector("svg");
  const slider = document.getElementById("tinyml-epoch");
  const index = document.getElementById("tinyml-index");
  const buttons = [...chart.querySelectorAll("button")];
  const cells = [...chart.querySelectorAll("td")];
  const caption = chart.querySelector("caption");
  const en = document.documentElement.lang === "en";
  const locale = en ? "en-US" : "fr-FR";
  const labels = [...chart.querySelectorAll("tbody th")].map((heading) => heading.textContent.trim());
  const format = new Intl.NumberFormat(locale);
  const percent = new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const decimal = new Intl.NumberFormat(locale, { minimumFractionDigits: 4, maximumFractionDigits: 4 });

  let loss = false;
  let left, step, marker, dots;
  const x = (i) => left + i * step;

  function draw(tag, attrs) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    svg.append(node);
    return node;
  }

  function refresh() {
    const i = slider.valueAsNumber - 1;
    const metric = buttons[loss ? 1 : 0].textContent.trim();
    index.textContent = slider.value;
    caption.textContent = en
      ? `${metric} at epoch ${slider.value}, before conversion to INT8`
      : `${metric} à l’époque ${slider.value}, avant conversion en INT8`;
    marker.setAttribute("x1", x(i));
    marker.setAttribute("x2", x(i));
    const spoken = [slider.value + (en ? " of " : " sur ") + slider.max, metric];
    series.forEach((s, j) => {
      const value = loss ? decimal.format(s.loss[i]) : percent.format(s.correct[i] / s.size);
      cells[j].querySelector("b").textContent = value;
      cells[j].querySelector("small").textContent = loss ? "" : format.format(s.correct[i]) + " / " + format.format(s.size);
      if (j % 2 === 0) spoken.push(labels[j / 2]);
      spoken.push((j % 2 === 0 ? (en ? "training " : "entraînement ") : "validation ") + value);
      const { dot, points } = dots[j];
      dot.setAttribute("cx", x(i));
      dot.setAttribute("cy", points[i][1]);
    });
    slider.setAttribute("aria-valuetext", spoken.join(", "));
  }

  function plot() {
    const width = svg.clientWidth;
    const height = svg.clientHeight;
    if (!width || !height) return;
    const bottom = height - 23;
    const right = width - 12;
    const top = 14;
    const max = loss ? 2.2 : 1;
    const y = (v) => bottom - (v / max) * (bottom - top);
    left = loss ? 33 : 51;
    step = (right - left) / (slider.max - 1);
    svg.replaceChildren();
    svg.setAttribute(
      "aria-label",
      en
        ? (loss ? "Loss" : "Accuracy") +
            " over 20 epochs. Solid lines show training and dashed lines show validation. Blue indicates four blocks with QAT and orange indicates six blocks without QAT."
        : (loss ? "Perte" : "Taux de bonnes réponses") +
            " sur 20 époques. Entraînement en trait plein et validation en pointillés. En bleu, quatre blocs avec QAT. En orange, six blocs sans QAT."
    );
    for (const tick of [0, 1, 2, 3, 4]) {
      const v = tick / (loss ? 2 : 4);
      draw("line", { x1: left, x2: right, y1: y(v), y2: y(v), stroke: "#d9d9d9", "stroke-width": 0.8 });
      draw("text", { x: left - 8, y: y(v) + 4, "text-anchor": "end" }).textContent = loss ? format.format(v) : v * 100 + (en ? "%" : " %");
    }
    for (const n of [1, 5, 10, 15, 20]) {
      draw("text", { x: x(n - 1), y: height - 3, "text-anchor": "middle" }).textContent = n;
    }
    marker = draw("line", { y1: top, y2: bottom, stroke: "currentColor", "stroke-width": 1, "stroke-dasharray": "4 4" });
    dots = series.map((s, j) => {
      const color = j < 2 ? "var(--qat)" : "var(--standard)";
      const points = s.correct.map((n, i) => [x(i), y(loss ? s.loss[i] : n / s.size)]);
      draw("polyline", { points: points.join(" "), stroke: color, fill: "none", "stroke-width": 2, "stroke-dasharray": j % 2 ? "5 4" : "none" });
      const dot = draw("circle", { r: 4.5, stroke: j % 2 ? color : "white", fill: j % 2 ? "white" : color, "stroke-width": 2 });
      return { dot, points };
    });
    refresh();
  }

  buttons.forEach((button, j) =>
    button.addEventListener("click", () => {
      loss = j === 1;
      buttons.forEach((other, i) => other.setAttribute("aria-pressed", String(i === j)));
      plot();
    })
  );
  slider.addEventListener("input", refresh);
  svg.addEventListener("click", (event) => {
    if (!step) return;
    slider.value = 1 + Math.round((event.clientX - svg.getBoundingClientRect().left - left) / step);
    refresh();
  });
  chart.querySelector("img").hidden = true;
  chart.querySelector(".tinyml-graph").hidden = false;
  plot();
  new ResizeObserver(plot).observe(svg);
})();

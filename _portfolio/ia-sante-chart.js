"use strict";

(() => {
  const figure = document.getElementById("orientation");
  const controls = figure.querySelector(".referral-controls");
  const buttons = [...controls.querySelectorAll("button")];
  const title = figure.querySelector(".referral-title");
  const original = title.textContent;
  const rows = [...figure.querySelectorAll(".referral-row")].map((row) => {
    const bar = row.querySelector("i");
    return { bar, label: row.querySelector("b"), requested: parseFloat(bar.style.width) };
  });
  const decimal = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function display(index) {
    if (buttons[index].getAttribute("aria-pressed") === "true") return;
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    title.textContent = index === 0 ? original : "Part des lésions pour lesquelles les médecins ne demandent pas d’avis dermatologique";
    for (const { bar, label, requested } of rows) {
      const rate = index === 0 ? requested : 100 - requested;
      label.textContent = decimal.format(rate) + " %";
      bar.style.width = rate.toFixed(1) + "%";
    }
  }
  buttons.forEach((button, i) => button.addEventListener("click", () => display(i)));
  controls.hidden = false;
})();

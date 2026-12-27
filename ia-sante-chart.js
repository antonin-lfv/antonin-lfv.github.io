"use strict";

(() => {
  const figure = document.getElementById("orientation");
  const controls = figure.querySelector(".referral-controls");
  const buttons = [...controls.querySelectorAll("button")];
  const title = figure.querySelector(".referral-title");
  const original = title.textContent;
  const en = document.documentElement.lang === "en";
  const noReferral = en
    ? "Share of lesions for which physicians do not recommend referral to a dermatologist"
    : "Part des lésions pour lesquelles les médecins ne demandent pas d’avis dermatologique";
  const rows = [...figure.querySelectorAll(".referral-row")].map((row) => {
    const bar = row.querySelector("i");
    return { bar, label: row.querySelector("b"), requested: parseFloat(bar.style.width) };
  });
  const decimal = new Intl.NumberFormat(en ? "en-US" : "fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function display(index) {
    if (buttons[index].getAttribute("aria-pressed") === "true") return;
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    title.textContent = index === 0 ? original : noReferral;
    for (const { bar, label, requested } of rows) {
      const rate = index === 0 ? requested : 100 - requested;
      label.textContent = decimal.format(rate) + (en ? "%" : " %");
      bar.style.width = rate.toFixed(1) + "%";
    }
  }
  buttons.forEach((button, i) => button.addEventListener("click", () => display(i)));
  controls.hidden = false;
})();

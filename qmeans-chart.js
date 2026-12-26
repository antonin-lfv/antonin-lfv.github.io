"use strict";

(() => {
  const panel = document.getElementById("exemple");
  const controls = panel.querySelector(".bit-selector");
  const buttons = [...controls.querySelectorAll("button")];
  const table = panel.querySelector("table");
  const output = panel.querySelector("output");
  const bits = ["premier", "deuxième", "troisième"];
  const points = ["p₁", "p₂", "p₃"];
  function select(index) {
    const counts = [];
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    for (const row of table.rows) {
      for (let i = 0; i < 3; i++) {
        const cell = row.cells[i];
        cell.classList.toggle("selected-bit", i === index);
        cell.classList.toggle("counted", i === index && cell.textContent === "1");
      }
      const match = row.cells[index].textContent === "1";
      row.cells[3].classList.toggle("included", match);
      if (match) counts.push(Number(row.cells[3].textContent.replace(/\s/g, "")));
    }
    const total = counts.reduce((sum, n) => sum + n, 0);
    output.textContent = total
      ? `Pour ${points[index]}, le ${bits[index]} bit vaut 1 dans ${counts.join(" + ")} = ${total} mesures.`
      : "Pour p₁, le premier bit vaut 0 dans les 4 096 mesures. C’est le point retenu.";
  }
  buttons.forEach((button, i) => button.addEventListener("click", () => select(i)));
  select(1);
  controls.hidden = false;
})();

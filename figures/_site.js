/* Site glue: collects the figure definitions, then mounts one into every [data-fig] element. */
(() => {
const figs = {};
window.hairline = def => { figs[def.name] = def; };
window.mountFigures = (root = document) => {
  HL.inject(document);
  root.querySelectorAll("[data-fig]:not([data-hairline])").forEach(stage => {
    const fig = figs[stage.dataset.fig]; if (!fig) return;
    const out = stage.parentElement.querySelector(".read");
    const read = { set textContent(v) { out.textContent = v === "rest" ? "" : v; } };
    stage.setAttribute("data-hairline", fig.name);
    stage.setAttribute("role", "img");
    stage.setAttribute("aria-label", fig.means);
    const svg = HL.mk("svg", { viewBox: "0 0 400 320", "aria-hidden": "true" }, stage);
    fig.mount({ stage, svg, read }, fig.range[1]);
  });
};
})();

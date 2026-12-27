type Row = { name: string; color: string; value: string };

function tooltipFor(figure: HTMLElement) {
  let tip = figure.querySelector<HTMLDivElement>(".viz-tip");
  if (!tip) {
    tip = document.createElement("div");
    tip.className = "viz-tip";
    tip.setAttribute("role", "status");
    figure.querySelector(".viz-plot")?.append(tip);
  }
  return tip;
}

function showTip(figure: HTMLElement, title: string, rows: Row[], x: number, y: number) {
  const tip = tooltipFor(figure);
  tip.replaceChildren();
  const head = document.createElement("div");
  head.className = "viz-tip-title";
  head.textContent = title;
  tip.append(head);
  for (const row of rows) {
    const line = document.createElement("div");
    line.className = "viz-tip-row";
    const key = document.createElement("span");
    key.className = "viz-tip-key";
    key.style.background = row.color;
    const value = document.createElement("strong");
    value.textContent = row.value;
    const name = document.createElement("span");
    name.textContent = row.name;
    line.append(key, value, name);
    tip.append(line);
  }
  const plot = figure.querySelector<HTMLElement>(".viz-plot");
  if (!plot) return;
  const box = plot.getBoundingClientRect();
  tip.style.display = "block";
  const left = Math.min(
    Math.max(x - box.left + plot.scrollLeft + 14, 4),
    Math.max(4, plot.scrollWidth - tip.offsetWidth - 4),
  );
  const top = Math.min(
    Math.max(y - box.top - 10, 4),
    Math.max(4, plot.clientHeight - tip.offsetHeight - 4),
  );
  tip.style.left = `${left}px`;
  tip.style.top = `${top}px`;
}

function hideTip(figure: HTMLElement) {
  const tip = figure.querySelector<HTMLElement>(".viz-tip");
  if (tip) tip.style.display = "none";
}

function setupMarks(figure: HTMLElement) {
  const plot = figure.querySelector<HTMLElement>(".viz-plot");
  figure.querySelectorAll<SVGElement>("[data-tip]").forEach((mark) => {
    const show = (x: number, y: number) => {
      const data = JSON.parse(mark.dataset.tip!) as { title: string; rows: Row[] };
      figure.querySelectorAll(".is-hover").forEach((m) => m.classList.remove("is-hover"));
      mark.classList.add("is-hover");
      plot?.classList.add("has-hover");
      showTip(figure, data.title, data.rows, x, y);
    };
    mark.addEventListener("pointermove", (e) => show(e.clientX, e.clientY));
    mark.addEventListener("focus", () => {
      const r = mark.getBoundingClientRect();
      show(r.right, r.top);
    });
    const hide = () => {
      mark.classList.remove("is-hover");
      plot?.classList.remove("has-hover");
      hideTip(figure);
    };
    mark.addEventListener("pointerleave", hide);
    mark.addEventListener("blur", hide);
  });
}

function setupCrosshair(figure: HTMLElement) {
  figure.querySelectorAll<SVGSVGElement>("svg[data-cross]").forEach((svg) => {
    const spec = JSON.parse(svg.dataset.cross!) as {
      xs: number[];
      labels: string[];
      views: { series: { name: string; color: string; values: string[]; ys: number[] }[] }[];
    };
    const rule = svg.querySelector<SVGLineElement>(".viz-cross");
    const dots = svg.querySelector<SVGGElement>(".viz-cross-dots");
    const hit = svg.querySelector<SVGRectElement>(".viz-hit");
    if (!rule || !dots || !hit) return;

    const view = () => Number(figure.dataset.view ?? 0);
    let activeIdx = spec.xs.length - 1;

    const renderAt = (idx: number, clientX: number, clientY: number) => {
      activeIdx = idx;
      const x = spec.xs[idx];
      rule.setAttribute("x1", String(x));
      rule.setAttribute("x2", String(x));
      rule.style.display = "block";
      const series = spec.views[view()].series;
      dots.replaceChildren();
      for (const s of series) {
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("cx", String(x));
        c.setAttribute("cy", String(s.ys[idx]));
        c.setAttribute("r", "4.8");
        c.setAttribute("fill", s.color);
        c.setAttribute("class", "viz-dot");
        dots.append(c);
      }
      const rows = series
        .map((s) => ({ name: s.name, color: s.color, value: s.values[idx], sort: s.ys[idx] }))
        .sort((a, b) => a.sort - b.sort);
      showTip(figure, spec.labels[idx], rows, clientX, clientY);
    };

    const clear = () => {
      rule.style.display = "none";
      dots.replaceChildren();
      hideTip(figure);
    };

    hit.addEventListener("pointermove", (e) => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return;
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const local = pt.matrixTransform(ctm.inverse());
      let best = 0;
      spec.xs.forEach((x, i) => {
        if (Math.abs(x - local.x) < Math.abs(spec.xs[best] - local.x)) best = i;
      });
      renderAt(best, e.clientX, e.clientY);
    });
    hit.addEventListener("pointerleave", clear);

    svg.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const next =
        e.key === "ArrowLeft"
          ? Math.max(0, activeIdx - 1)
          : Math.min(spec.xs.length - 1, activeIdx + 1);
      const box = svg.getBoundingClientRect();
      renderAt(next, box.left + box.width * 0.4, box.top + 36);
    });
    svg.addEventListener("blur", clear);
  });
}

function setupViews(figure: HTMLElement) {
  const buttons = figure.querySelectorAll<HTMLButtonElement>(".viz-views button");
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const v = button.dataset.view!;
      figure.dataset.view = v;
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
      figure.querySelectorAll<HTMLElement | SVGGElement>("[data-view-panel]").forEach((g) => {
        g.style.display = g.dataset.viewPanel === v ? "" : "none";
      });
    });
  });
}

document.querySelectorAll<HTMLElement>(".viz").forEach((figure) => {
  setupViews(figure);
  setupMarks(figure);
  setupCrosshair(figure);
});

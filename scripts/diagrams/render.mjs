import { ICONS } from "./icons.mjs";
import { CANVAS, DEFAULT_NODE } from "./schema.mjs";

const ROLE_COLORS = {
  input: "#ebbcba",
  model: "#9ccfd8",
  compute: "#c4a7e7",
  store: "#f6c177",
  output: "#58b786",
};

const ZONE_TINTS = {
  neutral: { fill: "#1f1d2e", fillOpacity: "0.55", stroke: "#403d52", strokeOpacity: "0.9" },
  pine: { fill: "#31748f", fillOpacity: "0.10", stroke: "#31748f", strokeOpacity: "0.45" },
  rose: { fill: "#ebbcba", fillOpacity: "0.07", stroke: "#ebbcba", strokeOpacity: "0.38" },
  gold: { fill: "#f6c177", fillOpacity: "0.08", stroke: "#f6c177", strokeOpacity: "0.40" },
  iris: { fill: "#c4a7e7", fillOpacity: "0.08", stroke: "#c4a7e7", strokeOpacity: "0.40" },
};

const ARROW_PULLBACK = 5;

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function fmt(n) {
  return String(Number(n.toFixed(2)));
}

function renderIcon(name, x, y, size) {
  const icon = ICONS[name];
  if (!icon) return "";
  const scale = size / 24;
  return `<g transform="translate(${fmt(x)} ${fmt(y)}) scale(${fmt(scale)})" color="${icon.color}">${icon.svg}</g>`;
}

function renderZone(zone) {
  const tint = ZONE_TINTS[zone.tint ?? "neutral"] ?? ZONE_TINTS.neutral;
  const hasIcon = Boolean(zone.icon && ICONS[zone.icon]);
  const pillH = 22;
  const pillW = Math.ceil(zone.label.length * 7.1 + (hasIcon ? 22 : 0) + 20);
  const pillX = zone.x + 14;
  const pillY = Math.max(2, zone.y - pillH / 2);
  const textX = hasIcon ? pillX + 28 : pillX + 10;
  const textY = pillY + 14.5;

  const parts = [
    `<g class="dm-zone" data-zone-id="${escapeXml(zone.id)}">`,
    `  <rect x="${fmt(zone.x)}" y="${fmt(zone.y)}" width="${fmt(zone.w)}" height="${fmt(zone.h)}" rx="16" fill="${tint.fill}" fill-opacity="${tint.fillOpacity}" stroke="${tint.stroke}" stroke-opacity="${tint.strokeOpacity}" stroke-width="1.25" stroke-dasharray="6 5"/>`,
    `  <rect x="${fmt(pillX)}" y="${fmt(pillY)}" width="${fmt(pillW)}" height="${fmt(pillH)}" rx="11" fill="#191724" stroke="${tint.stroke}" stroke-opacity="${tint.strokeOpacity}" stroke-width="1"/>`,
  ];

  if (hasIcon) {
    parts.push(`  ${renderIcon(zone.icon, pillX + 8, pillY + 3, 16)}`);
  }
  parts.push(
    `  <text x="${fmt(textX)}" y="${fmt(textY)}" class="dm-zone-label">${escapeXml(zone.label)}</text>`,
    `</g>`,
  );

  return parts.join("\n");
}

function renderNode(node) {
  const w = node.w ?? DEFAULT_NODE.w;
  const h = node.h ?? DEFAULT_NODE.h;
  const roleColor = ROLE_COLORS[node.role] ?? "#908caa";
  const hasSubtitle = Boolean(node.subtitle && node.subtitle.trim().length > 0);
  const items = Array.isArray(node.items) ? node.items : [];
  const hasItems = items.length > 0;
  const hasBadge = Boolean(node.badgeIcon && ICONS[node.badgeIcon]);

  const parts = [
    `<g class="dm-node" data-node-id="${escapeXml(node.id)}" data-role="${escapeXml(node.role)}">`,
    `  <rect x="${fmt(node.x)}" y="${fmt(node.y)}" width="${fmt(w)}" height="${fmt(h)}" rx="14" fill="#1f1d2e" stroke="${roleColor}" stroke-opacity="0.45" stroke-width="1.5" filter="url(#card-shadow)"/>`,
    `  <rect x="${fmt(node.x + 16)}" y="${fmt(node.y + 1)}" width="${fmt(Math.max(16, w - 32))}" height="3" rx="1.5" fill="${roleColor}"/>`,
  ];

  if (hasItems) {
    const plateSize = 26;
    const plateX = node.x + 12;
    const plateY = node.y + 12;
    const titleX = plateX + plateSize + 9;
    const titleY = hasSubtitle ? plateY + 11 : plateY + 17.5;
    const dividerY = plateY + plateSize + 8;
    const listTop = dividerY + 16;
    const availH = Math.max(20, node.y + h - 10 - listTop);
    const stepY = items.length > 1 ? Math.min(19.5, availH / (items.length - 1)) : 0;

    parts.push(
      `  <rect x="${fmt(plateX)}" y="${fmt(plateY)}" width="${plateSize}" height="${plateSize}" rx="7" fill="#26233a" stroke="#403d52" stroke-width="1"/>`,
      `  ${renderIcon(node.icon, plateX + 5, plateY + 5, 16)}`,
      `  <text x="${fmt(titleX)}" y="${fmt(titleY)}" class="dm-title-compact">${escapeXml(node.title)}</text>`,
    );

    if (hasSubtitle) {
      parts.push(
        `  <text x="${fmt(titleX)}" y="${fmt(plateY + 24)}" class="dm-subtitle-compact">${escapeXml(node.subtitle)}</text>`,
      );
    }

    parts.push(
      `  <line x1="${fmt(node.x + 12)}" y1="${fmt(dividerY)}" x2="${fmt(node.x + w - 12)}" y2="${fmt(dividerY)}" stroke="#3a374c" stroke-opacity="0.75" stroke-width="1"/>`,
    );

    for (let i = 0; i < items.length; i++) {
      const rowY = listTop + i * stepY;
      parts.push(
        `  <circle cx="${fmt(node.x + 17)}" cy="${fmt(rowY - 3.5)}" r="2.2" fill="${roleColor}" opacity="0.88"/>`,
        `  <text x="${fmt(node.x + 25)}" y="${fmt(rowY)}" class="dm-item">${escapeXml(items[i])}</text>`,
      );
    }
  } else {
    const plateSize = 38;
    const plateX = node.x + (w - plateSize) / 2;
    const plateY = hasSubtitle
      ? node.y + Math.max(10, Math.round((h - 76) / 2))
      : node.y + Math.max(12, Math.round((h - 58) / 2));

    const centerX = node.x + w / 2;
    const titleY = plateY + 57;
    const subtitleY = plateY + 74;

    parts.push(
      `  <rect x="${fmt(plateX)}" y="${fmt(plateY)}" width="${plateSize}" height="${plateSize}" rx="10" fill="#26233a" stroke="#403d52" stroke-width="1"/>`,
      `  ${renderIcon(node.icon, plateX + 8, plateY + 8, 22)}`,
      `  <text x="${fmt(centerX)}" y="${fmt(titleY)}" text-anchor="middle" class="dm-title">${escapeXml(node.title)}</text>`,
    );

    if (hasSubtitle) {
      parts.push(
        `  <text x="${fmt(centerX)}" y="${fmt(subtitleY)}" text-anchor="middle" class="dm-subtitle">${escapeXml(node.subtitle)}</text>`,
      );
    }
  }

  if (hasBadge) {
    const badgeCx = node.x + w - 13;
    const badgeCy = node.y + 13;
    parts.push(
      `  <circle cx="${fmt(badgeCx)}" cy="${fmt(badgeCy)}" r="11" fill="#191724" stroke="#524f67" stroke-width="1"/>`,
      `  ${renderIcon(node.badgeIcon, badgeCx - 7, badgeCy - 7, 14)}`,
    );
  }

  parts.push(`</g>`);
  return parts.join("\n");
}

function getAnchorPoint(node, side) {
  const w = node.w ?? DEFAULT_NODE.w;
  const h = node.h ?? DEFAULT_NODE.h;
  switch (side) {
    case "left":
      return { x: node.x, y: node.y + h / 2, nx: -1, ny: 0 };
    case "right":
      return { x: node.x + w, y: node.y + h / 2, nx: 1, ny: 0 };
    case "top":
      return { x: node.x + w / 2, y: node.y, nx: 0, ny: -1 };
    case "bottom":
      return { x: node.x + w / 2, y: node.y + h, nx: 0, ny: 1 };
    default:
      return { x: node.x + w, y: node.y + h / 2, nx: 1, ny: 0 };
  }
}

function resolveAnchors(fromNode, toNode, edge) {
  const fromW = fromNode.w ?? DEFAULT_NODE.w;
  const fromH = fromNode.h ?? DEFAULT_NODE.h;
  const toW = toNode.w ?? DEFAULT_NODE.w;
  const toH = toNode.h ?? DEFAULT_NODE.h;

  const dx = toNode.x + toW / 2 - (fromNode.x + fromW / 2);
  const dy = toNode.y + toH / 2 - (fromNode.y + fromH / 2);

  let fromAnchor = edge.fromAnchor;
  let toAnchor = edge.toAnchor;

  if (Math.abs(dx) >= Math.abs(dy)) {
    fromAnchor ??= dx >= 0 ? "right" : "left";
    toAnchor ??= dx >= 0 ? "left" : "right";
  } else {
    fromAnchor ??= dy >= 0 ? "bottom" : "top";
    toAnchor ??= dy >= 0 ? "top" : "bottom";
  }

  return {
    fromPt: getAnchorPoint(fromNode, fromAnchor),
    toPt: getAnchorPoint(toNode, toAnchor),
  };
}

function cubicPoint(t, p0, p1, p2, p3) {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

function pointNearBox(pt, box, padding) {
  return (
    pt.x >= box.x - padding &&
    pt.x <= box.x + box.w + padding &&
    pt.y >= box.y - padding &&
    pt.y <= box.y + box.h + padding
  );
}

function renderEdge(edge, nodeMap) {
  const fromNode = nodeMap.get(edge.from);
  const toNode = nodeMap.get(edge.to);
  if (!fromNode || !toNode) return { path: "", overlay: "" };

  const { fromPt, toPt } = resolveAnchors(fromNode, toNode, edge);
  const bidirectional = Boolean(edge.bidirectional);
  const dashed = edge.style === "dashed";
  const curve = edge.curve ?? 0;

  const p0 = {
    x: fromPt.x + (bidirectional ? fromPt.nx * ARROW_PULLBACK : 0),
    y: fromPt.y + (bidirectional ? fromPt.ny * ARROW_PULLBACK : 0),
  };
  const p3 = {
    x: toPt.x + toPt.nx * ARROW_PULLBACK,
    y: toPt.y + toPt.ny * ARROW_PULLBACK,
  };

  const dx = p3.x - p0.x;
  const dy = p3.y - p0.y;
  const dist = Math.hypot(dx, dy);
  const handle = Math.max(28, Math.min(dist * 0.42, 120));

  const ux = dist > 0 ? dx / dist : 1;
  const uy = dist > 0 ? dy / dist : 0;
  const perpX = -uy;
  const perpY = ux;

  const p1 = {
    x: p0.x + fromPt.nx * handle + perpX * curve,
    y: p0.y + fromPt.ny * handle + perpY * curve,
  };
  const p2 = {
    x: p3.x + toPt.nx * handle + perpX * curve,
    y: p3.y + toPt.ny * handle + perpY * curve,
  };

  const d = `M ${fmt(p0.x)} ${fmt(p0.y)} C ${fmt(p1.x)} ${fmt(p1.y)} ${fmt(p2.x)} ${fmt(p2.y)} ${fmt(p3.x)} ${fmt(p3.y)}`;
  const dashAttr = dashed ? ' stroke-dasharray="6 5"' : "";
  const markerStartAttr = bidirectional ? ' marker-start="url(#arrow-start)"' : "";
  const path = `<path d="${d}" fill="none" stroke="#908caa" stroke-width="2" stroke-linecap="round"${dashAttr}${markerStartAttr} marker-end="url(#arrow-end)"/>`;

  const overlayParts = [];
  let labelBox = null;
  const hasLabel = Boolean(edge.label && edge.label.trim().length > 0);

  if (hasLabel) {
    const mid = cubicPoint(0.5, p0, p1, p2, p3);
    const pillW = Math.max(40, Math.ceil(edge.label.length * 7.1 + 18));
    const pillH = 22;
    const pillX = mid.x - pillW / 2;
    const pillY = mid.y - pillH / 2;
    labelBox = { x: pillX, y: pillY, w: pillW, h: pillH };

    overlayParts.push(
      `  <rect x="${fmt(pillX)}" y="${fmt(pillY)}" width="${pillW}" height="${pillH}" rx="10" fill="#191724" stroke="#403d52" stroke-width="1"/>`,
      `  <text x="${fmt(mid.x)}" y="${fmt(mid.y + 4)}" text-anchor="middle" class="dm-edge-label">${escapeXml(edge.label)}</text>`,
    );
  }

  if (edge.step !== undefined && edge.step !== null) {
    let stepPt = cubicPoint(0.22, p0, p1, p2, p3);
    if (labelBox && pointNearBox(stepPt, labelBox, 12)) {
      stepPt = { x: labelBox.x - 12, y: labelBox.y + labelBox.h / 2 };
    }
    overlayParts.push(
      `  <circle cx="${fmt(stepPt.x)}" cy="${fmt(stepPt.y)}" r="9" fill="#ebbcba" stroke="#191724" stroke-width="1.5"/>`,
      `  <text x="${fmt(stepPt.x)}" y="${fmt(stepPt.y + 3.5)}" text-anchor="middle" class="dm-step-text">${edge.step}</text>`,
    );
  }

  const overlay =
    overlayParts.length > 0 ? `<g class="dm-edge-meta">\n${overlayParts.join("\n")}\n</g>` : "";

  return { path, overlay };
}

export function renderDiagram(spec) {
  const zones = spec.zones ?? [];
  const nodes = spec.nodes ?? [];
  const edges = spec.edges ?? [];
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));

  const hasCompactNodes = nodes.some((node) => Array.isArray(node.items) && node.items.length > 0);
  const renderedZones = zones.map(renderZone);
  const renderedNodes = nodes.map(renderNode);
  const renderedEdges = edges.map((edge) => renderEdge(edge, nodeMap));
  const edgePaths = renderedEdges.map((item) => item.path).filter(Boolean);
  const edgeOverlays = renderedEdges.map((item) => item.overlay).filter(Boolean);

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS.width} ${CANVAS.height}" width="${CANVAS.width}" height="${CANVAS.height}" role="img" aria-label="${escapeXml(spec.alt)}">`,
    `  <title>${escapeXml(spec.alt)}</title>`,
    `  <style>`,
    `    .dm-title { font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 14.5px; font-weight: 600; fill: #e0def4; }`,
    hasCompactNodes
      ? `    .dm-title-compact { font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 13.5px; font-weight: 600; fill: #e0def4; }`
      : "",
    `    .dm-subtitle { font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11.5px; font-weight: 400; fill: #908caa; }`,
    hasCompactNodes
      ? `    .dm-subtitle-compact { font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 10px; font-weight: 400; fill: #908caa; }`
      : "",
    hasCompactNodes
      ? `    .dm-item { font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 10.5px; font-weight: 400; fill: #c8c4dc; }`
      : "",
    `    .dm-zone-label { font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; font-weight: 600; letter-spacing: 0.04em; fill: #c8c4dc; }`,
    `    .dm-edge-label { font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11.5px; font-weight: 500; fill: #e0def4; }`,
    `    .dm-step-text { font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 10.5px; font-weight: 700; fill: #191724; }`,
    `  </style>`,
    `  <defs>`,
    `    <pattern id="dot-grid" width="28" height="28" patternUnits="userSpaceOnUse">`,
    `      <circle cx="14" cy="14" r="1" fill="#2e2b42" opacity="0.45"/>`,
    `    </pattern>`,
    `    <filter id="card-shadow" x="-8%" y="-8%" width="116%" height="124%">`,
    `      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#0d0b14" flood-opacity="0.38"/>`,
    `    </filter>`,
    `    <marker id="arrow-end" viewBox="0 0 9 9" refX="3.5" refY="4.5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">`,
    `      <path d="M 0 1 L 8.5 4.5 L 0 8 Z" fill="#908caa"/>`,
    `    </marker>`,
    `    <marker id="arrow-start" viewBox="0 0 9 9" refX="5" refY="4.5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto">`,
    `      <path d="M 8.5 1 L 0 4.5 L 8.5 8 Z" fill="#908caa"/>`,
    `    </marker>`,
    `  </defs>`,
    `  <rect width="${CANVAS.width}" height="${CANVAS.height}" fill="#191724"/>`,
    `  <rect width="${CANVAS.width}" height="${CANVAS.height}" fill="url(#dot-grid)"/>`,
    renderedZones.length > 0 ? `  <g class="dm-zones">\n${renderedZones.join("\n")}\n  </g>` : "",
    renderedNodes.length > 0 ? `  <g class="dm-nodes">\n${renderedNodes.join("\n")}\n  </g>` : "",
    edgePaths.length > 0 ? `  <g class="dm-edges">\n    ${edgePaths.join("\n    ")}\n  </g>` : "",
    edgeOverlays.length > 0
      ? `  <g class="dm-edge-overlays">\n${edgeOverlays.join("\n")}\n  </g>`
      : "",
    `</svg>`,
  ]
    .filter(Boolean)
    .join("\n") + "\n";
}

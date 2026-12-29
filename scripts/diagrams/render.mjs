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
const CORNER_RADIUS = 12;
const COLLINEAR_TOLERANCE = 2;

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
  const hasBadge = Boolean(node.badgeIcon && ICONS[node.badgeIcon]);
  const compact = h < 92;

  const plateSize = compact ? 30 : 38;
  const plateX = node.x + (w - plateSize) / 2;
  const plateY = compact
    ? node.y + Math.max(8, Math.round((h - 66) / 2))
    : hasSubtitle
      ? node.y + Math.max(10, Math.round((h - 76) / 2))
      : node.y + Math.max(12, Math.round((h - 58) / 2));

  const centerX = node.x + w / 2;
  const titleY = compact ? plateY + 46 : plateY + 57;
  const subtitleY = compact ? plateY + 61 : plateY + 74;

  const parts = [
    `<g class="dm-node" data-node-id="${escapeXml(node.id)}" data-role="${escapeXml(node.role)}">`,
    `  <rect x="${fmt(node.x)}" y="${fmt(node.y)}" width="${fmt(w)}" height="${fmt(h)}" rx="14" fill="#1f1d2e" stroke="${roleColor}" stroke-opacity="0.45" stroke-width="1.5" filter="url(#card-shadow)"/>`,
    `  <rect x="${fmt(node.x + 16)}" y="${fmt(node.y + 1)}" width="${fmt(Math.max(16, w - 32))}" height="3" rx="1.5" fill="${roleColor}"/>`,
    `  <rect x="${fmt(plateX)}" y="${fmt(plateY)}" width="${plateSize}" height="${plateSize}" rx="${compact ? 8 : 10}" fill="#26233a" stroke="#403d52" stroke-width="1"/>`,
    `  ${renderIcon(node.icon, plateX + (compact ? 6 : 8), plateY + (compact ? 6 : 8), compact ? 18 : 22)}`,
    `  <text x="${fmt(centerX)}" y="${fmt(titleY)}" text-anchor="middle" class="dm-title">${escapeXml(node.title)}</text>`,
  ];

  if (hasSubtitle) {
    parts.push(
      `  <text x="${fmt(centerX)}" y="${fmt(subtitleY)}" text-anchor="middle" class="dm-subtitle">${escapeXml(node.subtitle)}</text>`,
    );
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
    fromAnchor,
    toAnchor,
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

function polylinePoint(points, fraction) {
  const segs = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const len = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y);
    segs.push(len);
    total += len;
  }
  if (total === 0) return points[0];
  let target = Math.max(0, Math.min(1, fraction)) * total;
  for (let i = 0; i < segs.length; i++) {
    if (target <= segs[i] || i === segs.length - 1) {
      const ratio = segs[i] > 0 ? target / segs[i] : 0;
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * ratio,
        y: points[i].y + (points[i + 1].y - points[i].y) * ratio,
      };
    }
    target -= segs[i];
  }
  return points[points.length - 1];
}

function pointNearBox(pt, box, padding) {
  return (
    pt.x >= box.x - padding &&
    pt.x <= box.x + box.w + padding &&
    pt.y >= box.y - padding &&
    pt.y <= box.y + box.h + padding
  );
}

function toXY(axis, main, cross) {
  return axis === "h" ? { x: main, y: cross } : { x: cross, y: main };
}

function mainOf(axis, pt) {
  return axis === "h" ? pt.x : pt.y;
}

function crossOf(axis, pt) {
  return axis === "h" ? pt.y : pt.x;
}

function strokePath(d, { dashed = false, markerStart = false, markerEnd = false } = {}) {
  const dashAttr = dashed ? ' stroke-dasharray="6 5"' : "";
  const startAttr = markerStart ? ' marker-start="url(#arrow-start)"' : "";
  const endAttr = markerEnd ? ' marker-end="url(#arrow-end)"' : "";
  return `<path d="${d}" fill="none" stroke="#908caa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"${dashAttr}${startAttr}${endAttr}/>`;
}

function renderOverlay(edge, labelPt, stepPt) {
  const overlayParts = [];
  let labelBox = null;
  const hasLabel = Boolean(edge.label && edge.label.trim().length > 0);

  if (hasLabel) {
    const pillW = Math.max(40, Math.ceil(edge.label.length * 7.1 + 18));
    const pillH = 22;
    const pillX = labelPt.x - pillW / 2;
    const pillY = labelPt.y - pillH / 2;
    labelBox = { x: pillX, y: pillY, w: pillW, h: pillH };

    overlayParts.push(
      `  <rect x="${fmt(pillX)}" y="${fmt(pillY)}" width="${pillW}" height="${pillH}" rx="10" fill="#191724" stroke="#403d52" stroke-width="1"/>`,
      `  <text x="${fmt(labelPt.x)}" y="${fmt(labelPt.y + 4)}" text-anchor="middle" class="dm-edge-label">${escapeXml(edge.label)}</text>`,
    );
  }

  if (edge.step !== undefined && edge.step !== null) {
    let pt = stepPt;
    if (labelBox && pointNearBox(pt, labelBox, 12)) {
      pt = { x: labelBox.x - 12, y: labelBox.y + labelBox.h / 2 };
    }
    overlayParts.push(
      `  <circle cx="${fmt(pt.x)}" cy="${fmt(pt.y)}" r="9" fill="#ebbcba" stroke="#191724" stroke-width="1.5"/>`,
      `  <text x="${fmt(pt.x)}" y="${fmt(pt.y + 3.5)}" text-anchor="middle" class="dm-step-text">${edge.step}</text>`,
    );
  }

  return overlayParts.length > 0
    ? `<g class="dm-edge-meta">\n${overlayParts.join("\n")}\n</g>`
    : "";
}

function orthoAxis(fromAnchor, toAnchor, p0, p3, curve) {
  if (curve !== 0) return null;
  if (fromAnchor === "right" && toAnchor === "left" && p3.x > p0.x + 4) return "h";
  if (fromAnchor === "left" && toAnchor === "right" && p3.x < p0.x - 4) return "h";
  if (fromAnchor === "bottom" && toAnchor === "top" && p3.y > p0.y + 4) return "v";
  if (fromAnchor === "top" && toAnchor === "bottom" && p3.y < p0.y - 4) return "v";
  return null;
}

function renderOrthoCornerEdge(item) {
  const { edge, fromAnchor, toAnchor, fromPt, toPt, p0, p3, dashed, bidirectional } = item;
  if ((edge.curve ?? 0) !== 0) return null;

  const fromHoriz = fromAnchor === "left" || fromAnchor === "right";
  const toHoriz = toAnchor === "left" || toAnchor === "right";
  if (fromHoriz === toHoriz) return null;

  let corner;
  let pBefore;
  let pAfter;
  let len1;
  let len2;

  if (fromHoriz) {
    if (Math.sign(p3.x - p0.x) !== fromPt.nx || Math.sign(p0.y - p3.y) !== toPt.ny) return null;
    corner = { x: p3.x, y: p0.y };
    len1 = Math.abs(p3.x - p0.x);
    len2 = Math.abs(p3.y - p0.y);
    const r = Math.max(0, Math.min(CORNER_RADIUS, len1 - 2, len2 - 2));
    pBefore = { x: corner.x - fromPt.nx * r, y: p0.y };
    pAfter = { x: corner.x, y: corner.y - toPt.ny * r };
  } else {
    if (Math.sign(p3.y - p0.y) !== fromPt.ny || Math.sign(p0.x - p3.x) !== toPt.nx) return null;
    corner = { x: p0.x, y: p3.y };
    len1 = Math.abs(p3.y - p0.y);
    len2 = Math.abs(p3.x - p0.x);
    const r = Math.max(0, Math.min(CORNER_RADIUS, len1 - 2, len2 - 2));
    pBefore = { x: p0.x, y: corner.y - fromPt.ny * r };
    pAfter = { x: corner.x - toPt.nx * r, y: corner.y };
  }

  const d = [
    `M ${fmt(p0.x)} ${fmt(p0.y)}`,
    `L ${fmt(pBefore.x)} ${fmt(pBefore.y)}`,
    `Q ${fmt(corner.x)} ${fmt(corner.y)} ${fmt(pAfter.x)} ${fmt(pAfter.y)}`,
    `L ${fmt(p3.x)} ${fmt(p3.y)}`,
  ].join(" ");

  const labelPt =
    len1 >= len2
      ? { x: (p0.x + corner.x) / 2, y: (p0.y + corner.y) / 2 }
      : { x: (corner.x + p3.x) / 2, y: (corner.y + p3.y) / 2 };
  const stepPt = polylinePoint([p0, corner, p3], 0.22);

  return {
    path: strokePath(d, { dashed, markerStart: bidirectional, markerEnd: true }),
    overlay: renderOverlay(edge, labelPt, stepPt),
  };
}

function renderOrthoBridgeEdge(item) {
  const { edge, fromAnchor, toAnchor, fromPt, p0, p3, dashed, bidirectional } = item;
  if (fromAnchor !== toAnchor) return null;

  const clearance = edge.curve ? Math.abs(edge.curve) : 48;
  let c1;
  let c2;
  let d;

  if (fromAnchor === "top" || fromAnchor === "bottom") {
    const ny = fromPt.ny;
    const bridgeY =
      ny < 0
        ? Math.max(24, Math.min(p0.y, p3.y) - clearance)
        : Math.min(CANVAS.height - 24, Math.max(p0.y, p3.y) + clearance);
    const dirX = Math.sign(p3.x - p0.x) || 1;
    const r = Math.max(
      0,
      Math.min(
        CORNER_RADIUS,
        Math.abs(bridgeY - p0.y) - 2,
        Math.abs(bridgeY - p3.y) - 2,
        Math.abs(p3.x - p0.x) / 2 - 2,
      ),
    );
    c1 = { x: p0.x, y: bridgeY };
    c2 = { x: p3.x, y: bridgeY };
    d = [
      `M ${fmt(p0.x)} ${fmt(p0.y)}`,
      `L ${fmt(p0.x)} ${fmt(bridgeY - ny * r)}`,
      `Q ${fmt(p0.x)} ${fmt(bridgeY)} ${fmt(p0.x + dirX * r)} ${fmt(bridgeY)}`,
      `L ${fmt(p3.x - dirX * r)} ${fmt(bridgeY)}`,
      `Q ${fmt(p3.x)} ${fmt(bridgeY)} ${fmt(p3.x)} ${fmt(bridgeY - ny * r)}`,
      `L ${fmt(p3.x)} ${fmt(p3.y)}`,
    ].join(" ");
  } else {
    const nx = fromPt.nx;
    const bridgeX =
      nx < 0
        ? Math.max(24, Math.min(p0.x, p3.x) - clearance)
        : Math.min(CANVAS.width - 24, Math.max(p0.x, p3.x) + clearance);
    const dirY = Math.sign(p3.y - p0.y) || 1;
    const r = Math.max(
      0,
      Math.min(
        CORNER_RADIUS,
        Math.abs(bridgeX - p0.x) - 2,
        Math.abs(bridgeX - p3.x) - 2,
        Math.abs(p3.y - p0.y) / 2 - 2,
      ),
    );
    c1 = { x: bridgeX, y: p0.y };
    c2 = { x: bridgeX, y: p3.y };
    d = [
      `M ${fmt(p0.x)} ${fmt(p0.y)}`,
      `L ${fmt(bridgeX - nx * r)} ${fmt(p0.y)}`,
      `Q ${fmt(bridgeX)} ${fmt(p0.y)} ${fmt(bridgeX)} ${fmt(p0.y + dirY * r)}`,
      `L ${fmt(bridgeX)} ${fmt(p3.y - dirY * r)}`,
      `Q ${fmt(bridgeX)} ${fmt(p3.y)} ${fmt(bridgeX - nx * r)} ${fmt(p3.y)}`,
      `L ${fmt(p3.x)} ${fmt(p3.y)}`,
    ].join(" ");
  }

  const labelPt = { x: (c1.x + c2.x) / 2, y: (c1.y + c2.y) / 2 };
  const stepPt = polylinePoint([p0, c1, c2, p3], 0.22);

  return {
    path: strokePath(d, { dashed, markerStart: bidirectional, markerEnd: true }),
    overlay: renderOverlay(edge, labelPt, stepPt),
  };
}

function renderCubicEdge(item) {
  const { edge, fromPt, toPt, p0, p3 } = item;
  const bidirectional = Boolean(edge.bidirectional);
  const dashed = edge.style === "dashed";
  const curve = edge.curve ?? 0;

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
  return {
    path: strokePath(d, { dashed, markerStart: bidirectional, markerEnd: true }),
    overlay: renderOverlay(edge, cubicPoint(0.5, p0, p1, p2, p3), cubicPoint(0.22, p0, p1, p2, p3)),
  };
}

function buildCornerStep(axis, { start, trunk, end, c0, c1, dir, r, includeStart, includeEnd }) {
  const s = Math.sign(c1 - c0);
  const parts = [];
  if (includeStart) {
    const pStart = toXY(axis, start, c0);
    const pTurn1 = toXY(axis, trunk - dir * r, c0);
    parts.push(`M ${fmt(pStart.x)} ${fmt(pStart.y)} L ${fmt(pTurn1.x)} ${fmt(pTurn1.y)}`);
  } else {
    const pTurn1 = toXY(axis, trunk - dir * r, c0);
    parts.push(`M ${fmt(pTurn1.x)} ${fmt(pTurn1.y)}`);
  }
  const cCorner1 = toXY(axis, trunk, c0);
  const pAfter1 = toXY(axis, trunk, c0 + s * r);
  const pBefore2 = toXY(axis, trunk, c1 - s * r);
  const cCorner2 = toXY(axis, trunk, c1);
  const pAfter2 = toXY(axis, trunk + dir * r, c1);
  parts.push(
    `Q ${fmt(cCorner1.x)} ${fmt(cCorner1.y)} ${fmt(pAfter1.x)} ${fmt(pAfter1.y)}`,
    `L ${fmt(pBefore2.x)} ${fmt(pBefore2.y)}`,
    `Q ${fmt(cCorner2.x)} ${fmt(cCorner2.y)} ${fmt(pAfter2.x)} ${fmt(pAfter2.y)}`,
  );
  if (includeEnd) {
    const pEnd = toXY(axis, end, c1);
    parts.push(`L ${fmt(pEnd.x)} ${fmt(pEnd.y)}`);
  }
  return parts.join(" ");
}

function buildTrunkBranchTurn(axis, { trunk, end, c1, dir, sideSign, r, includeEnd }) {
  const pStart = toXY(axis, trunk, c1 - sideSign * r);
  const cCorner = toXY(axis, trunk, c1);
  const pAfter = toXY(axis, trunk + dir * r, c1);
  const parts = [
    `M ${fmt(pStart.x)} ${fmt(pStart.y)}`,
    `Q ${fmt(cCorner.x)} ${fmt(cCorner.y)} ${fmt(pAfter.x)} ${fmt(pAfter.y)}`,
  ];
  if (includeEnd) {
    const pEnd = toXY(axis, end, c1);
    parts.push(`L ${fmt(pEnd.x)} ${fmt(pEnd.y)}`);
  }
  return parts.join(" ");
}

function buildSourceMergeTurn(axis, { start, trunk, c0, dir, sideSign, r }) {
  const pStart = toXY(axis, start, c0);
  const pTurn = toXY(axis, trunk - dir * r, c0);
  const cCorner = toXY(axis, trunk, c0);
  const pEnd = toXY(axis, trunk, c0 - sideSign * r);
  return [
    `M ${fmt(pStart.x)} ${fmt(pStart.y)}`,
    `L ${fmt(pTurn.x)} ${fmt(pTurn.y)}`,
    `Q ${fmt(cCorner.x)} ${fmt(cCorner.y)} ${fmt(pEnd.x)} ${fmt(pEnd.y)}`,
  ].join(" ");
}

function renderEdges(edges, nodeMap) {
  const resolved = [];
  for (let i = 0; i < edges.length; i++) {
    const edge = edges[i];
    const fromNode = nodeMap.get(edge.from);
    const toNode = nodeMap.get(edge.to);
    if (!fromNode || !toNode) continue;

    const { fromAnchor, toAnchor, fromPt, toPt } = resolveAnchors(fromNode, toNode, edge);
    const bidirectional = Boolean(edge.bidirectional);
    const p0 = {
      x: fromPt.x + (bidirectional ? fromPt.nx * ARROW_PULLBACK : 0),
      y: fromPt.y + (bidirectional ? fromPt.ny * ARROW_PULLBACK : 0),
    };
    const p3 = {
      x: toPt.x + toPt.nx * ARROW_PULLBACK,
      y: toPt.y + toPt.ny * ARROW_PULLBACK,
    };
    const axis = orthoAxis(fromAnchor, toAnchor, p0, p3, edge.curve ?? 0);
    resolved.push({
      index: i,
      edge,
      fromAnchor,
      toAnchor,
      fromPt,
      toPt,
      p0,
      p3,
      axis,
      dashed: edge.style === "dashed",
      bidirectional,
    });
  }

  const outGroups = new Map();
  const inGroups = new Map();
  for (const item of resolved) {
    if (!item.axis) continue;
    const outKey = `${item.edge.from}:${item.fromAnchor}:${item.axis}`;
    const inKey = `${item.edge.to}:${item.toAnchor}:${item.axis}`;
    if (!outGroups.has(outKey)) outGroups.set(outKey, []);
    if (!inGroups.has(inKey)) inGroups.set(inKey, []);
    outGroups.get(outKey).push(item);
    inGroups.get(inKey).push(item);
    item.outKey = outKey;
    item.inKey = inKey;
  }

  const outTrunk = new Map();
  for (const [key, group] of outGroups) {
    if (group.length < 2) continue;
    const axis = group[0].axis;
    const anyBi = group.some((g) => g.bidirectional);
    const m0 = anyBi
      ? mainOf(axis, group[0].fromPt) +
        (axis === "h" ? group[0].fromPt.nx : group[0].fromPt.ny) * ARROW_PULLBACK
      : mainOf(axis, group[0].fromPt);
    const dir = Math.sign(mainOf(axis, group[0].p3) - m0);
    const targets = group.map((g) => mainOf(axis, g.p3));
    const nearest = dir > 0 ? Math.min(...targets) : Math.max(...targets);
    outTrunk.set(key, { trunk: (m0 + nearest) / 2, m0, dir, anyBi });
  }

  const inTrunk = new Map();
  for (const [key, group] of inGroups) {
    if (group.length < 2) continue;
    const axis = group[0].axis;
    const m1 = mainOf(axis, group[0].p3);
    const dir = Math.sign(m1 - mainOf(axis, group[0].p0));
    const sources = group.map((g) => mainOf(axis, g.p0));
    const nearest = dir > 0 ? Math.max(...sources) : Math.min(...sources);
    inTrunk.set(key, { trunk: (nearest + m1) / 2, m1, dir });
  }

  for (const item of resolved) {
    if (!item.axis) continue;
    const axis = item.axis;
    const og = outTrunk.get(item.outKey);
    const ig = inTrunk.get(item.inKey);
    item.inFanOut = Boolean(og);
    item.inFanIn = Boolean(ig);
    if (og && ig) item.trunk = (og.trunk + ig.trunk) / 2;
    else if (og) item.trunk = og.trunk;
    else if (ig) item.trunk = ig.trunk;
    else item.trunk = (mainOf(axis, item.p0) + mainOf(axis, item.p3)) / 2;

    item.m0 = og ? og.m0 : mainOf(axis, item.p0);
    item.m1 = mainOf(axis, item.p3);
    item.c0 = crossOf(axis, item.p0);
    item.c1 = crossOf(axis, item.p3);
    item.dir = Math.sign(item.m1 - item.m0);
    item.collinear = Math.abs(item.c1 - item.c0) <= COLLINEAR_TOLERANCE;

    const stem1 = Math.abs(item.trunk - item.m0);
    const stem2 = Math.abs(item.m1 - item.trunk);
    const absDelta = Math.abs(item.c1 - item.c0);
    item.maxR = item.collinear
      ? 0
      : Math.max(0, Math.min(CORNER_RADIUS, stem1 - 2, stem2 - 2, absDelta / 2));
  }

  const outRadius = new Map();
  for (const [key, group] of outGroups) {
    if (group.length < 2) continue;
    const nonCol = group.filter((g) => !g.collinear);
    outRadius.set(key, nonCol.length > 0 ? Math.min(...nonCol.map((g) => g.maxR)) : 0);
  }
  const inRadius = new Map();
  for (const [key, group] of inGroups) {
    if (group.length < 2) continue;
    const nonCol = group.filter((g) => !g.collinear);
    inRadius.set(key, nonCol.length > 0 ? Math.min(...nonCol.map((g) => g.maxR)) : 0);
  }

  for (const item of resolved) {
    if (!item.axis) continue;
    if (item.collinear) {
      item.r = 0;
    } else if (item.inFanOut && item.inFanIn) {
      item.r = Math.min(outRadius.get(item.outKey), inRadius.get(item.inKey));
    } else if (item.inFanOut) {
      item.r = outRadius.get(item.outKey);
    } else if (item.inFanIn) {
      item.r = inRadius.get(item.inKey);
    } else {
      item.r = item.maxR;
    }
  }

  const paths = [];
  const overlays = [];
  const handledEdges = new Set();

  for (const [key, group] of outGroups) {
    if (group.length < 2) continue;
    const meta = outTrunk.get(key);
    const axis = group[0].axis;
    const c0 = group[0].c0;
    const trunk = group[0].trunk;
    const r = Math.min(...group.filter((g) => !g.collinear).map((g) => g.r), CORNER_RADIUS);
    const rUse = Number.isFinite(r) ? r : 0;
    const pStart = toXY(axis, meta.m0, c0);
    const pEnd = toXY(axis, trunk - meta.dir * rUse, c0);
    const allDashed = group.every((g) => g.dashed);
    paths.push(
      strokePath(`M ${fmt(pStart.x)} ${fmt(pStart.y)} L ${fmt(pEnd.x)} ${fmt(pEnd.y)}`, {
        dashed: allDashed,
        markerStart: meta.anyBi,
        markerEnd: false,
      }),
    );

    const pureMembers = group.filter((g) => !g.inFanIn);
    for (const sideSign of [-1, 1]) {
      const sideMembers = pureMembers
        .filter((g) => !g.collinear && Math.sign(g.c1 - c0) === sideSign)
        .sort((a, b) => Math.abs(b.c1 - c0) - Math.abs(a.c1 - c0));
      if (sideMembers.length === 0) continue;

      const outer = sideMembers[0];
      const innerSolid = sideMembers.slice(1).filter((g) => !g.dashed);
      if (outer.dashed && innerSolid.length > 0) {
        const solidBridgeTarget = innerSolid[0];
        const bridgeD = buildCornerStep(axis, {
          start: meta.m0,
          trunk: outer.trunk,
          end: solidBridgeTarget.m1,
          c0,
          c1: solidBridgeTarget.c1,
          dir: outer.dir,
          r: outer.r,
          includeStart: false,
          includeEnd: true,
        });
        paths.push(strokePath(bridgeD, { dashed: false, markerEnd: true }));
        handledEdges.add(solidBridgeTarget.index);

        const pDashStart = toXY(axis, outer.trunk, solidBridgeTarget.c1);
        const pBeforeOuter = toXY(axis, outer.trunk, outer.c1 - sideSign * outer.r);
        const cCorner = toXY(axis, outer.trunk, outer.c1);
        const pAfterOuter = toXY(axis, outer.trunk + outer.dir * outer.r, outer.c1);
        const pEndOuter = toXY(axis, outer.m1, outer.c1);
        const outerDashD = [
          `M ${fmt(pDashStart.x)} ${fmt(pDashStart.y)}`,
          `L ${fmt(pBeforeOuter.x)} ${fmt(pBeforeOuter.y)}`,
          `Q ${fmt(cCorner.x)} ${fmt(cCorner.y)} ${fmt(pAfterOuter.x)} ${fmt(pAfterOuter.y)}`,
          `L ${fmt(pEndOuter.x)} ${fmt(pEndOuter.y)}`,
        ].join(" ");
        paths.push(strokePath(outerDashD, { dashed: true, markerEnd: true }));
        handledEdges.add(outer.index);
      } else {
        const outerD = buildCornerStep(axis, {
          start: meta.m0,
          trunk: outer.trunk,
          end: outer.m1,
          c0,
          c1: outer.c1,
          dir: outer.dir,
          r: outer.r,
          includeStart: false,
          includeEnd: true,
        });
        paths.push(strokePath(outerD, { dashed: outer.dashed, markerEnd: true }));
        handledEdges.add(outer.index);
      }

      for (const inner of sideMembers.slice(1)) {
        if (handledEdges.has(inner.index)) continue;
        const innerD = buildTrunkBranchTurn(axis, {
          trunk: inner.trunk,
          end: inner.m1,
          c1: inner.c1,
          dir: inner.dir,
          sideSign,
          r: inner.r,
          includeEnd: true,
        });
        paths.push(strokePath(innerD, { dashed: inner.dashed, markerEnd: true }));
        handledEdges.add(inner.index);
      }
    }

    for (const mid of pureMembers.filter((g) => g.collinear)) {
      const pMidStart = toXY(axis, mid.trunk - mid.dir * rUse, c0);
      const pMidEnd = toXY(axis, mid.m1, mid.c1);
      paths.push(
        strokePath(
          `M ${fmt(pMidStart.x)} ${fmt(pMidStart.y)} L ${fmt(pMidEnd.x)} ${fmt(pMidEnd.y)}`,
          { dashed: mid.dashed, markerEnd: true },
        ),
      );
      handledEdges.add(mid.index);
    }
  }

  for (const [key, group] of inGroups) {
    if (group.length < 2) continue;
    const meta = inTrunk.get(key);
    const axis = group[0].axis;
    const c1 = group[0].c1;
    const trunk = group[0].trunk;
    const r = Math.min(...group.filter((g) => !g.collinear).map((g) => g.r), CORNER_RADIUS);
    const rUse = Number.isFinite(r) ? r : 0;
    const pStart = toXY(axis, trunk + meta.dir * rUse, c1);
    const pEnd = toXY(axis, meta.m1, c1);
    const allDashed = group.every((g) => g.dashed);
    paths.push(
      strokePath(`M ${fmt(pStart.x)} ${fmt(pStart.y)} L ${fmt(pEnd.x)} ${fmt(pEnd.y)}`, {
        dashed: allDashed,
        markerStart: false,
        markerEnd: true,
      }),
    );

    const pureMembers = group.filter((g) => !g.inFanOut);
    for (const sideSign of [-1, 1]) {
      const sideMembers = pureMembers
        .filter((g) => !g.collinear && Math.sign(g.c0 - c1) === sideSign)
        .sort((a, b) => Math.abs(b.c0 - c1) - Math.abs(a.c0 - c1));
      if (sideMembers.length === 0) continue;

      const outer = sideMembers[0];
      const innerSolid = sideMembers.slice(1).filter((g) => !g.dashed);
      if (outer.dashed && innerSolid.length > 0) {
        const solidBridgeSource = innerSolid[0];
        const bridgeD = buildCornerStep(axis, {
          start: solidBridgeSource.m0,
          trunk: outer.trunk,
          end: meta.m1,
          c0: solidBridgeSource.c0,
          c1,
          dir: outer.dir,
          r: outer.r,
          includeStart: true,
          includeEnd: false,
        });
        paths.push(
          strokePath(bridgeD, {
            dashed: false,
            markerStart: solidBridgeSource.bidirectional,
            markerEnd: false,
          }),
        );
        handledEdges.add(solidBridgeSource.index);

        const pStartOuter = toXY(axis, outer.m0, outer.c0);
        const pTurnOuter = toXY(axis, outer.trunk - outer.dir * outer.r, outer.c0);
        const cCorner = toXY(axis, outer.trunk, outer.c0);
        const pAfterOuter = toXY(axis, outer.trunk, outer.c0 - sideSign * outer.r);
        const pJoin = toXY(axis, outer.trunk, solidBridgeSource.c0);
        const outerDashD = [
          `M ${fmt(pStartOuter.x)} ${fmt(pStartOuter.y)}`,
          `L ${fmt(pTurnOuter.x)} ${fmt(pTurnOuter.y)}`,
          `Q ${fmt(cCorner.x)} ${fmt(cCorner.y)} ${fmt(pAfterOuter.x)} ${fmt(pAfterOuter.y)}`,
          `L ${fmt(pJoin.x)} ${fmt(pJoin.y)}`,
        ].join(" ");
        paths.push(
          strokePath(outerDashD, {
            dashed: true,
            markerStart: outer.bidirectional,
            markerEnd: false,
          }),
        );
        handledEdges.add(outer.index);
      } else {
        const outerD = buildCornerStep(axis, {
          start: outer.m0,
          trunk: outer.trunk,
          end: meta.m1,
          c0: outer.c0,
          c1,
          dir: outer.dir,
          r: outer.r,
          includeStart: true,
          includeEnd: false,
        });
        paths.push(
          strokePath(outerD, {
            dashed: outer.dashed,
            markerStart: outer.bidirectional,
            markerEnd: false,
          }),
        );
        handledEdges.add(outer.index);
      }

      for (const inner of sideMembers.slice(1)) {
        if (handledEdges.has(inner.index)) continue;
        const innerD = buildSourceMergeTurn(axis, {
          start: inner.m0,
          trunk: inner.trunk,
          c0: inner.c0,
          dir: inner.dir,
          sideSign,
          r: inner.r,
        });
        paths.push(
          strokePath(innerD, {
            dashed: inner.dashed,
            markerStart: inner.bidirectional,
            markerEnd: false,
          }),
        );
        handledEdges.add(inner.index);
      }
    }

    for (const mid of pureMembers.filter((g) => g.collinear)) {
      const pMidStart = toXY(axis, mid.m0, mid.c0);
      const pMidEnd = toXY(axis, mid.trunk + mid.dir * rUse, c1);
      paths.push(
        strokePath(
          `M ${fmt(pMidStart.x)} ${fmt(pMidStart.y)} L ${fmt(pMidEnd.x)} ${fmt(pMidEnd.y)}`,
          { dashed: mid.dashed, markerStart: mid.bidirectional, markerEnd: false },
        ),
      );
      handledEdges.add(mid.index);
    }
  }

  for (const item of resolved) {
    if (!item.axis) {
      const rendered =
        renderOrthoCornerEdge(item) ?? renderOrthoBridgeEdge(item) ?? renderCubicEdge(item);
      if (rendered.path) paths.push(rendered.path);
      if (rendered.overlay) overlays.push(rendered.overlay);
      continue;
    }

    if (!handledEdges.has(item.index)) {
      const { axis, m0, m1, c0, c1, trunk, dir, r, collinear, inFanOut, inFanIn } = item;
      if (collinear) {
        const pStart = inFanOut ? toXY(axis, trunk - dir * r, c0) : toXY(axis, m0, c0);
        const pEnd = inFanIn ? toXY(axis, trunk + dir * r, c1) : toXY(axis, m1, c1);
        paths.push(
          strokePath(`M ${fmt(pStart.x)} ${fmt(pStart.y)} L ${fmt(pEnd.x)} ${fmt(pEnd.y)}`, {
            dashed: item.dashed,
            markerStart: !inFanOut && item.bidirectional,
            markerEnd: !inFanIn,
          }),
        );
      } else {
        const d = buildCornerStep(axis, {
          start: m0,
          trunk,
          end: m1,
          c0,
          c1,
          dir,
          r,
          includeStart: !inFanOut,
          includeEnd: !inFanIn,
        });
        paths.push(
          strokePath(d, {
            dashed: item.dashed,
            markerStart: !inFanOut && item.bidirectional,
            markerEnd: !inFanIn,
          }),
        );
      }
      handledEdges.add(item.index);
    }

    const { axis, trunk, c0, c1, p0, p3, collinear, inFanOut } = item;
    const labelPt = collinear
      ? { x: (p0.x + p3.x) / 2, y: (p0.y + p3.y) / 2 }
      : toXY(axis, trunk, (c0 + c1) / 2);
    const poly = collinear
      ? [p0, p3]
      : [p0, toXY(axis, trunk, c0), toXY(axis, trunk, c1), p3];
    const stepPt = polylinePoint(poly, inFanOut ? 0.36 : 0.24);
    const overlay = renderOverlay(item.edge, labelPt, stepPt);
    if (overlay) overlays.push(overlay);
  }

  return { edgePaths: paths, edgeOverlays: overlays };
}

export function renderDiagram(spec) {
  const zones = spec.zones ?? [];
  const nodes = spec.nodes ?? [];
  const edges = spec.edges ?? [];
  const nodeMap = new Map(nodes.map((node) => [node.id, node]));

  const renderedZones = zones.map(renderZone);
  const renderedNodes = nodes.map(renderNode);
  const { edgePaths, edgeOverlays } = renderEdges(edges, nodeMap);

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS.width} ${CANVAS.height}" width="${CANVAS.width}" height="${CANVAS.height}" role="img" aria-label="${escapeXml(spec.alt)}">`,
    `  <title>${escapeXml(spec.alt)}</title>`,
    `  <style>`,
    `    .dm-title { font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 14.5px; font-weight: 600; fill: #e0def4; }`,
    `    .dm-subtitle { font-family: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11.5px; font-weight: 400; fill: #908caa; }`,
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

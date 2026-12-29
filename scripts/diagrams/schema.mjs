import { ICON_NAMES } from "./icons.mjs";

export const CANVAS = { width: 960, height: 540, margin: 24 };
export const DEFAULT_NODE = { w: 176, h: 100 };
export const ROLES = new Set(["input", "model", "compute", "store", "output"]);

const ZONE_TINTS = new Set(["neutral", "pine", "rose", "gold", "iris"]);
const ANCHORS = new Set(["left", "right", "top", "bottom"]);
const EDGE_STYLES = new Set(["solid", "dashed"]);
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NODE_GAP = 12;
const ZONE_MARGIN = 12;

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function boxesTooClose(a, b, gap) {
  return (
    a.x < b.x + b.w + gap &&
    b.x < a.x + a.w + gap &&
    a.y < b.y + b.h + gap &&
    b.y < a.y + a.h + gap
  );
}

export function validateDiagram(spec) {
  const errors = [];
  const stats = { nodes: 0, edges: 0, zones: 0 };

  if (!isPlainObject(spec)) {
    return { ok: false, errors: ["spec must be a JSON object"], stats };
  }

  if (typeof spec.id !== "string" || !SLUG_RE.test(spec.id)) {
    errors.push("id must be a non-empty lowercase kebab-case slug");
  }

  if (typeof spec.alt !== "string" || spec.alt.trim().length === 0) {
    errors.push("alt must be a non-empty string");
  }

  const zones = spec.zones === undefined ? [] : spec.zones;
  if (!Array.isArray(zones)) {
    errors.push("zones must be an array when provided");
  } else {
    stats.zones = zones.length;
    if (zones.length > 3) {
      errors.push(`zones count (${zones.length}) exceeds maximum of 3`);
    }
    const zoneIds = new Set();
    for (let i = 0; i < zones.length; i++) {
      const zone = zones[i];
      const prefix = `zones[${i}]`;
      if (!isPlainObject(zone)) {
        errors.push(`${prefix} must be an object`);
        continue;
      }
      if (typeof zone.id !== "string" || zone.id.trim().length === 0) {
        errors.push(`${prefix}.id must be a non-empty string`);
      } else if (zoneIds.has(zone.id)) {
        errors.push(`${prefix}.id "${zone.id}" is duplicated`);
      } else {
        zoneIds.add(zone.id);
      }

      if (typeof zone.label !== "string" || zone.label.trim().length === 0) {
        errors.push(`${prefix}.label must be a non-empty string`);
      } else if (wordCount(zone.label) > 4) {
        errors.push(`${prefix}.label exceeds 4 words: "${zone.label}"`);
      }

      if (zone.icon !== undefined && zone.icon !== null) {
        if (typeof zone.icon !== "string" || !ICON_NAMES.has(zone.icon)) {
          errors.push(`${prefix}.icon "${zone.icon}" is not a known icon`);
        }
      }

      if (zone.tint !== undefined && zone.tint !== null) {
        if (typeof zone.tint !== "string" || !ZONE_TINTS.has(zone.tint)) {
          errors.push(`${prefix}.tint "${zone.tint}" is invalid`);
        }
      }

      const validDims =
        isFiniteNumber(zone.x) &&
        isFiniteNumber(zone.y) &&
        isFiniteNumber(zone.w) &&
        isFiniteNumber(zone.h) &&
        zone.w > 0 &&
        zone.h > 0;
      if (!validDims) {
        errors.push(`${prefix} must have finite x, y and positive w, h`);
      } else if (
        zone.x < ZONE_MARGIN ||
        zone.y < ZONE_MARGIN ||
        zone.x + zone.w > CANVAS.width - ZONE_MARGIN ||
        zone.y + zone.h > CANVAS.height - ZONE_MARGIN
      ) {
        errors.push(
          `${prefix} bounds (${zone.x},${zone.y},${zone.w}x${zone.h}) fall outside [${ZONE_MARGIN}..${CANVAS.width - ZONE_MARGIN}]x[${ZONE_MARGIN}..${CANVAS.height - ZONE_MARGIN}]`,
        );
      }
    }
  }

  const nodeIds = new Set();
  const placedNodes = [];
  if (!Array.isArray(spec.nodes)) {
    errors.push("nodes must be an array");
  } else {
    stats.nodes = spec.nodes.length;
    if (spec.nodes.length < 3 || spec.nodes.length > 7) {
      errors.push(`nodes count (${spec.nodes.length}) must be between 3 and 7`);
    }

    for (let i = 0; i < spec.nodes.length; i++) {
      const node = spec.nodes[i];
      const prefix = `nodes[${i}]`;
      if (!isPlainObject(node)) {
        errors.push(`${prefix} must be an object`);
        continue;
      }

      if (typeof node.id !== "string" || node.id.trim().length === 0) {
        errors.push(`${prefix}.id must be a non-empty string`);
      } else if (nodeIds.has(node.id)) {
        errors.push(`${prefix}.id "${node.id}" is duplicated`);
      } else {
        nodeIds.add(node.id);
      }

      if (typeof node.role !== "string" || !ROLES.has(node.role)) {
        errors.push(`${prefix}.role "${node.role}" must be one of ${[...ROLES].join(", ")}`);
      }

      if (typeof node.icon !== "string" || !ICON_NAMES.has(node.icon)) {
        errors.push(`${prefix}.icon "${node.icon}" is not a known icon`);
      }

      if (node.badgeIcon !== undefined && node.badgeIcon !== null) {
        if (typeof node.badgeIcon !== "string" || !ICON_NAMES.has(node.badgeIcon)) {
          errors.push(`${prefix}.badgeIcon "${node.badgeIcon}" is not a known icon`);
        }
      }

      if (typeof node.title !== "string" || node.title.trim().length === 0) {
        errors.push(`${prefix}.title must be a non-empty string`);
      } else if (wordCount(node.title) > 4) {
        errors.push(`${prefix}.title exceeds 4 words: "${node.title}"`);
      }

      if (node.subtitle !== undefined && node.subtitle !== null && node.subtitle !== "") {
        if (typeof node.subtitle !== "string") {
          errors.push(`${prefix}.subtitle must be a string`);
        } else if (wordCount(node.subtitle) > 5) {
          errors.push(`${prefix}.subtitle exceeds 5 words: "${node.subtitle}"`);
        }
      }

      if (node.items !== undefined && node.items !== null) {
        if (!Array.isArray(node.items) || node.items.length < 1 || node.items.length > 5) {
          errors.push(`${prefix}.items must be an array of 1 to 5 strings`);
        } else {
          for (let k = 0; k < node.items.length; k++) {
            const item = node.items[k];
            if (typeof item !== "string" || item.trim().length === 0) {
              errors.push(`${prefix}.items[${k}] must be a non-empty string`);
            } else if (wordCount(item) > 6) {
              errors.push(`${prefix}.items[${k}] exceeds 6 words: "${item}"`);
            }
          }
        }
      }

      const w = node.w === undefined ? DEFAULT_NODE.w : node.w;
      const h = node.h === undefined ? DEFAULT_NODE.h : node.h;
      const validDims =
        isFiniteNumber(node.x) &&
        isFiniteNumber(node.y) &&
        isFiniteNumber(w) &&
        isFiniteNumber(h) &&
        w > 0 &&
        h > 0;
      if (!validDims) {
        errors.push(`${prefix} must have finite x, y and positive w, h`);
      } else {
        const minX = CANVAS.margin;
        const minY = CANVAS.margin;
        const maxX = CANVAS.width - CANVAS.margin;
        const maxY = CANVAS.height - CANVAS.margin;
        if (node.x < minX || node.y < minY || node.x + w > maxX || node.y + h > maxY) {
          errors.push(
            `${prefix} ("${node.id ?? i}") bounds (${node.x},${node.y},${w}x${h}) fall outside [${minX}..${maxX}]x[${minY}..${maxY}]`,
          );
        }
        placedNodes.push({ id: node.id ?? String(i), x: node.x, y: node.y, w, h });
      }
    }

    for (let i = 0; i < placedNodes.length; i++) {
      for (let j = i + 1; j < placedNodes.length; j++) {
        if (boxesTooClose(placedNodes[i], placedNodes[j], NODE_GAP)) {
          errors.push(
            `nodes "${placedNodes[i].id}" and "${placedNodes[j].id}" overlap or violate minimum ${NODE_GAP}px gap`,
          );
        }
      }
    }
  }

  if (!Array.isArray(spec.edges)) {
    errors.push("edges must be an array");
  } else {
    stats.edges = spec.edges.length;
    if (spec.edges.length > 10) {
      errors.push(`edges count (${spec.edges.length}) exceeds maximum of 10`);
    }

    for (let i = 0; i < spec.edges.length; i++) {
      const edge = spec.edges[i];
      const prefix = `edges[${i}]`;
      if (!isPlainObject(edge)) {
        errors.push(`${prefix} must be an object`);
        continue;
      }

      if (typeof edge.from !== "string" || !nodeIds.has(edge.from)) {
        errors.push(`${prefix}.from "${edge.from}" does not reference an existing node`);
      }
      if (typeof edge.to !== "string" || !nodeIds.has(edge.to)) {
        errors.push(`${prefix}.to "${edge.to}" does not reference an existing node`);
      }
      if (typeof edge.from === "string" && edge.from === edge.to) {
        errors.push(`${prefix} cannot connect node "${edge.from}" to itself`);
      }

      if (edge.fromAnchor !== undefined && !ANCHORS.has(edge.fromAnchor)) {
        errors.push(`${prefix}.fromAnchor "${edge.fromAnchor}" is invalid`);
      }
      if (edge.toAnchor !== undefined && !ANCHORS.has(edge.toAnchor)) {
        errors.push(`${prefix}.toAnchor "${edge.toAnchor}" is invalid`);
      }
      if (edge.style !== undefined && !EDGE_STYLES.has(edge.style)) {
        errors.push(`${prefix}.style "${edge.style}" must be solid or dashed`);
      }
      if (edge.curve !== undefined && !isFiniteNumber(edge.curve)) {
        errors.push(`${prefix}.curve must be a finite number`);
      }
      if (edge.bidirectional !== undefined && typeof edge.bidirectional !== "boolean") {
        errors.push(`${prefix}.bidirectional must be a boolean`);
      }

      if (edge.label !== undefined && edge.label !== null && edge.label !== "") {
        if (typeof edge.label !== "string") {
          errors.push(`${prefix}.label must be a string`);
        } else if (wordCount(edge.label) > 4) {
          errors.push(`${prefix}.label exceeds 4 words: "${edge.label}"`);
        }
      }

      if (edge.step !== undefined && edge.step !== null) {
        if (!Number.isInteger(edge.step) || edge.step < 1 || edge.step > 9) {
          errors.push(`${prefix}.step "${edge.step}" must be an integer between 1 and 9`);
        }
      }
    }
  }

  return { ok: errors.length === 0, errors, stats };
}

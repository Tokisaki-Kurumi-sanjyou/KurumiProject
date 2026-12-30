const __SDK__ = globalThis.__WEBGAL_UI_SDK__;
if (!__SDK__) throw new Error("WebGAL UI SDK is not initialized.");
const React = __SDK__.react;
const { useCallback, useEffect, useMemo, useRef, useState } = React;
const { useScreenParts } = __SDK__;
const STORY_WIDTH = 440;
const STORY_HEIGHT = 82;
const BRANCH_WIDTH = 460;
const BRANCH_HEIGHT = 124;
const NODE_GAP_X = 96;
const LEVEL_GAP_Y = 228;
const CANVAS_MARGIN_X = 80;
const CANVAS_MARGIN_Y = 64;
const CONNECTOR_GAP = 16;
const MINI_WINDOW_LEVELS = 7;
const MINI_WINDOW_PADDING = 48;
const MINI_NODE_SCALE = 1.1;
const ROUTE_PALETTE = ["#e4b437", "#a987dd", "#c35d76", "#6d9fe8", "#7bc8a4", "#e39a6b"];
const DEFAULT_APPEARANCE = {
  title: "FLOW CHART",
  subtitle: "\u5267\u60C5\u6D41\u7A0B\u56FE",
  brand: "Memory of stories",
  logo: "",
  backdrop: "",
  backdropDim: 0.86,
  accent: "#ffd43b",
  accent2: "#ff9a2e",
  panel: "#0c2a4f",
  panelAlpha: 0.9,
  text: "#fff8e9",
  muted: "#b9c9df",
  grid: true,
  showLockedCharacters: true,
  maskLockedNames: false,
  radius: 14,
  fontFamily: "",
  titleFontFamily: ""
};
const ICON_PATHS = {
  branch: "M6 4v5a4 4 0 0 0 4 4h4 M18 4v5a4 4 0 0 1-4 4 M12 13v7",
  lock: "M7 10V7a5 5 0 0 1 10 0v3 M5.5 10h13v10.5h-13z",
  key: "m14.5 7.5 6 6-2.5 2.5-2-2-2 2-2-2 2-2-2-2 2.5-2.5Z M13 9 4 18v2h2l9-9",
  arrow: "M12 4v16 M6 14l6 6 6-6",
  star: "m12 2.8 2.6 6.1 6.6.5-5 4.3 1.5 6.4L12 16.8l-5.7 3.3 1.5-6.4-5-4.3 6.6-.5L12 2.8Z",
  book: "M4 5.5c2.6-1 5.3-1 8 .4 2.7-1.4 5.4-1.4 8-.4v12.6c-2.6-.8-5.3-.6-8 .8-2.7-1.4-5.4-1.6-8-.8V5.5Z M12 6v12",
  check: "m5 12.5 4.5 4.5L19 7.5",
  heart: "M12 20.5s-7-4.4-7-9.5A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 3c0 5.1-7 9.5-7 9.5Z"
};
const NODE_TYPE_LABEL = {
  root: "\u5E8F\u7AE0",
  chapter: "\u7AE0\u8282",
  branch: "\u5173\u952E\u9009\u62E9",
  ending: "\u7ED3\u5C40",
  event: "\u4E8B\u4EF6"
};
function safeText(value) {
  if (value === null || value === void 0) return "";
  return String(value);
}
function normalizeChartType(chart) {
  if (chart && chart.id === "main") return "main";
  return chart && chart.type === "main" ? "main" : "character";
}
function nodeKey(chartId, nodeId) {
  return `${chartId}-${nodeId}`;
}
function isHexColor(value) {
  return /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(safeText(value).trim());
}
function expandHex(value) {
  let hex = safeText(value).trim().slice(1);
  if (hex.length === 3 || hex.length === 4) {
    hex = hex.slice(0, 3).split("").map((ch) => ch + ch).join("");
  }
  return hex.slice(0, 6);
}
function toRgb(hex) {
  const value = expandHex(hex);
  if (!/^[0-9a-f]{6}$/i.test(value)) return null;
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16)
  };
}
function withAlpha(color, alpha) {
  const value = safeText(color).trim();
  const rgb = isHexColor(value) ? toRgb(value) : null;
  if (!rgb) return `rgba(12, 42, 79, ${alpha})`;
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
}
function mixHex(colorA, colorB, amount) {
  const a = isHexColor(colorA) ? toRgb(colorA) : null;
  const b = isHexColor(colorB) ? toRgb(colorB) : null;
  if (!a || !b) return isHexColor(colorA) ? colorA : colorB;
  const t = Math.max(0, Math.min(1, amount));
  const mix = (from, to) => Math.round(from + (to - from) * t);
  const toHex = (value) => value.toString(16).padStart(2, "0");
  return `#${toHex(mix(a.r, b.r))}${toHex(mix(a.g, b.g))}${toHex(mix(a.b, b.b))}`;
}
function assetUrl(value) {
  const raw = safeText(value).trim();
  if (!raw) return "";
  if (/^(?:https?:|data:|blob:)/i.test(raw)) return raw;
  if (raw.startsWith("/") || raw.startsWith("./game/") || raw.startsWith("game/")) return raw;
  return `./game/${raw.replace(/^\.\/+/, "")}`;
}
function initialsOf(name) {
  const text = safeText(name).replace(/[（(].*?[）)]/g, "").trim();
  if (!text) return "?";
  return Array.from(text.replace(/\s+/g, "")).slice(0, 2).join("").toUpperCase();
}
function chartIsUnlocked(chart, unlockedSet) {
  return Boolean(chart && Array.isArray(chart.nodes) && chart.nodes.some((node) => unlockedSet.has(nodeKey(chart.id, node.id))));
}
function countUnlocked(chart, unlockedSet) {
  if (!chart || !Array.isArray(chart.nodes)) return 0;
  return chart.nodes.reduce((count, node) => count + (unlockedSet.has(nodeKey(chart.id, node.id)) ? 1 : 0), 0);
}
function compareChartOrder(a, b) {
  const orderA = Number.isFinite(Number(a.order)) ? Number(a.order) : Number.MAX_SAFE_INTEGER;
  const orderB = Number.isFinite(Number(b.order)) ? Number(b.order) : Number.MAX_SAFE_INTEGER;
  return orderA - orderB || safeText(a.name).localeCompare(safeText(b.name), "zh-CN");
}
function routeName(chart, locked, mask) {
  if (!chart) return "";
  if (locked && mask) return "\uFF1F\uFF1F\uFF1F";
  if (normalizeChartType(chart) === "main") return safeText(chart.name) || "\u5171\u901A\u8DEF\u7EBF";
  return safeText(chart.name) || safeText(chart.id);
}
function routeTagline(chart) {
  if (!chart) return "";
  return safeText(chart.subtitle);
}
function nodeTypeOf(node) {
  if (node && node.type && NODE_TYPE_LABEL[node.type]) return node.type;
  if (node && node.data && node.data.isRoot) return "root";
  return "chapter";
}
function nodeSizeOf(node) {
  return nodeTypeOf(node) === "branch" ? { width: BRANCH_WIDTH, height: BRANCH_HEIGHT } : { width: STORY_WIDTH, height: STORY_HEIGHT };
}
function collectVisibleNodes(chart, unlockedSet) {
  const allNodes = Array.isArray(chart && chart.nodes) ? chart.nodes : [];
  const nodeById = new Map(allNodes.map((node) => [node.id, node]));
  const visible = /* @__PURE__ */ new Map();
  allNodes.forEach((node) => {
    if (unlockedSet.has(nodeKey(chart.id, node.id))) visible.set(node.id, node);
  });
  const childrenByParent = /* @__PURE__ */ new Map();
  (Array.isArray(chart && chart.edges) ? chart.edges : []).forEach((edge) => {
    if (!childrenByParent.has(edge.source)) childrenByParent.set(edge.source, []);
    childrenByParent.get(edge.source).push(edge.target);
  });
  [...visible.values()].forEach((node) => {
    if (nodeTypeOf(node) !== "branch") return;
    const childIds = childrenByParent.get(node.id) || [];
    if (!childIds.some((id) => visible.has(id))) return;
    childIds.forEach((id) => {
      if (visible.has(id)) return;
      const child = nodeById.get(id);
      if (child) visible.set(id, { ...child, __unvisitedHint: true });
    });
  });
  return [...visible.values()];
}
function nodeLabelOf(node) {
  return safeText(node && node.data && node.data.label) || safeText(node && node.id) || "\u672A\u547D\u540D\u8282\u70B9";
}
function countLabel(count) {
  return `\u5DF2\u70B9\u4EAE ${Math.max(0, Number(count) || 0)} \u5904`;
}
function clampNumber(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
function Icon({ name, size = 24, className = "" }) {
  const path = ICON_PATHS[name] || ICON_PATHS.star;
  return /* @__PURE__ */ React.createElement(
    "svg",
    {
      className: `YZ_icon ${className}`,
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true"
    },
    /* @__PURE__ */ React.createElement("path", { d: path })
  );
}
function FlowchartMark({ size = 72, className = "" }) {
  return /* @__PURE__ */ React.createElement(
    "svg",
    {
      className: `YZ_flowMark ${className}`,
      width: size,
      height: size,
      viewBox: "0 0 64 64",
      fill: "none",
      "aria-hidden": "true"
    },
    /* @__PURE__ */ React.createElement(
      "path",
      {
        d: "M32 14v8M15 22h34M15 22v5M49 22v5M15 38v7M49 38v7M15 45h34M32 45v4",
        stroke: "currentColor",
        strokeWidth: "3.4",
        strokeLinecap: "round",
        strokeLinejoin: "round"
      }
    ),
    /* @__PURE__ */ React.createElement("rect", { x: "19", y: "4", width: "26", height: "10", rx: "3.2", fill: "currentColor" }),
    /* @__PURE__ */ React.createElement("rect", { x: "2", y: "27", width: "26", height: "11", rx: "3.2", fill: "currentColor" }),
    /* @__PURE__ */ React.createElement("rect", { x: "36", y: "27", width: "26", height: "11", rx: "3.2", fill: "currentColor" }),
    /* @__PURE__ */ React.createElement("rect", { x: "19", y: "49", width: "26", height: "11", rx: "3.2", fill: "currentColor" })
  );
}
function computeLayout(chart, unlockedSet, runSet = /* @__PURE__ */ new Set(), activeNodeKey = "", pathHintIds = [], forcedPathIds = null, forcedTargetId = "") {
  if (!chart) {
    return { nodes: [], edges: [], width: 0, height: 0, hiddenCount: 0 };
  }
  const allNodes = Array.isArray(chart.nodes) ? chart.nodes : [];
  const visibleNodes = collectVisibleNodes(chart, unlockedSet);
  const hiddenCount = allNodes.length - visibleNodes.length;
  if (visibleNodes.length === 0) {
    return { nodes: [], edges: [], width: 0, height: 0, hiddenCount };
  }
  const nodeById = new Map(visibleNodes.map((node) => [node.id, node]));
  const validEdges = (Array.isArray(chart.edges) ? chart.edges : []).filter(
    (edge) => nodeById.has(edge.source) && nodeById.has(edge.target)
  );
  const incoming = new Map(visibleNodes.map((node) => [node.id, 0]));
  const children = /* @__PURE__ */ new Map();
  const parents = /* @__PURE__ */ new Map();
  validEdges.forEach((edge) => {
    incoming.set(edge.target, (incoming.get(edge.target) || 0) + 1);
    if (!children.has(edge.source)) children.set(edge.source, []);
    children.get(edge.source).push(edge);
    if (!parents.has(edge.target)) parents.set(edge.target, []);
    parents.get(edge.target).push(edge.source);
  });
  const depth = new Map(visibleNodes.map((node) => [node.id, 0]));
  const indegree = new Map(incoming);
  const queue = visibleNodes.filter((node) => (indegree.get(node.id) || 0) === 0).map((node) => node.id);
  if (queue.length === 0) {
    const root = visibleNodes.find((node) => node.data && node.data.isRoot) || visibleNodes[0];
    queue.push(root.id);
  }
  const visited = /* @__PURE__ */ new Set();
  while (queue.length > 0) {
    const sourceId = queue.shift();
    if (visited.has(sourceId)) continue;
    visited.add(sourceId);
    (children.get(sourceId) || []).forEach((edge) => {
      depth.set(edge.target, Math.max(depth.get(edge.target) || 0, (depth.get(sourceId) || 0) + 1));
      indegree.set(edge.target, (indegree.get(edge.target) || 0) - 1);
      if ((indegree.get(edge.target) || 0) <= 0) queue.push(edge.target);
    });
  }
  const maxDepth = Math.max(0, ...depth.values());
  visibleNodes.filter((node) => !visited.has(node.id)).forEach((node, index) => depth.set(node.id, Math.max(depth.get(node.id) || 0, maxDepth + index + 1)));
  const layersMap = /* @__PURE__ */ new Map();
  visibleNodes.forEach((node) => {
    const level = depth.get(node.id) || 0;
    if (!layersMap.has(level)) layersMap.set(level, []);
    layersMap.get(level).push(node);
  });
  const layers = [...layersMap.entries()].sort(([a], [b]) => a - b).map(([, layer]) => layer);
  const layerWidths = layers.map(
    (layer) => layer.reduce((sum, node) => sum + nodeSizeOf(node).width, 0) + Math.max(0, layer.length - 1) * NODE_GAP_X
  );
  const width = CANVAS_MARGIN_X * 2 + Math.max(STORY_WIDTH, ...layerWidths);
  const positioned = /* @__PURE__ */ new Map();
  layers.forEach((layer) => {
    const layerWidth = layer.reduce((sum, node) => sum + nodeSizeOf(node).width, 0) + Math.max(0, layer.length - 1) * NODE_GAP_X;
    let cursor = (width - layerWidth) / 2;
    layer.forEach((node) => {
      const size = nodeSizeOf(node);
      const parentCenters = (parents.get(node.id) || []).map((parentId) => positioned.get(parentId)).filter(Boolean).map((parent) => parent.x + parent.width / 2);
      const x = layer.length === 1 && parentCenters.length > 0 ? parentCenters.reduce((sum, center) => sum + center, 0) / parentCenters.length - size.width / 2 : cursor;
      const fullKey = nodeKey(chart.id, node.id);
      positioned.set(node.id, {
        ...node,
        x,
        y: CANVAS_MARGIN_Y + (depth.get(node.id) || 0) * LEVEL_GAP_Y,
        width: size.width,
        height: size.height,
        __currentRun: runSet.has(fullKey),
        __active: activeNodeKey === fullKey || forcedTargetId && node.id === forcedTargetId
      });
      cursor += size.width + NODE_GAP_X;
    });
  });
  const baseNodes = [...positioned.values()];
  const layoutEdges = validEdges.map((edge) => {
    const sourceNode = positioned.get(edge.source);
    const targetNode = positioned.get(edge.target);
    const state = targetNode && targetNode.__unvisitedHint ? "hint" : "past";
    return { ...edge, sourceNode, targetNode, __state: state };
  }).filter((edge) => edge.sourceNode && edge.targetNode);
  const pathNodeIds = /* @__PURE__ */ new Set();
  const pathEdgeIds = /* @__PURE__ */ new Set();
  const pathHintSet = new Set(Array.isArray(pathHintIds) ? pathHintIds : []);
  const activeNode = activeNodeKey ? baseNodes.find((node) => nodeKey(chart.id, node.id) === activeNodeKey) : null;
  if (Array.isArray(forcedPathIds) && forcedPathIds.length > 0) {
    const forcedVisiblePath = forcedPathIds.filter((id) => positioned.has(id));
    forcedVisiblePath.forEach((id) => pathNodeIds.add(id));
    for (let index = 0; index < forcedVisiblePath.length - 1; index += 1) {
      const sourceId = forcedVisiblePath[index];
      const targetId = forcedVisiblePath[index + 1];
      const pathEdge = validEdges.find((edge) => edge.source === sourceId && edge.target === targetId);
      if (pathEdge) pathEdgeIds.add(pathEdge.id);
    }
  } else if (activeNode) {
    const seenPath = /* @__PURE__ */ new Set();
    let cursorId = activeNode.id;
    while (cursorId && !seenPath.has(cursorId)) {
      seenPath.add(cursorId);
      pathNodeIds.add(cursorId);
      const candidates = (parents.get(cursorId) || []).filter(
        (parentId) => positioned.has(parentId) && !seenPath.has(parentId)
      );
      if (!candidates.length) break;
      const walkedParents = candidates.filter((parentId) => !positioned.get(parentId).__unvisitedHint);
      const hintedWalkedParents = walkedParents.filter((parentId) => pathHintSet.has(parentId));
      const eligibleParents = hintedWalkedParents.length > 0 ? hintedWalkedParents : walkedParents.length > 0 ? walkedParents : candidates;
      const nextId = eligibleParents.slice().sort((a, b) => (positioned.get(a).x || 0) - (positioned.get(b).x || 0))[0];
      const pathEdge = validEdges.find((edge) => edge.source === nextId && edge.target === cursorId);
      if (pathEdge) pathEdgeIds.add(pathEdge.id);
      cursorId = nextId;
    }
  }
  const layoutNodes = baseNodes.map((node) => ({
    ...node,
    __pathNode: pathNodeIds.has(node.id)
  }));
  layoutEdges.forEach((edge) => {
    edge.__path = pathEdgeIds.has(edge.id);
  });
  const height = Math.max(
    STORY_HEIGHT,
    ...layoutNodes.map((node) => node.y + node.height)
  ) + CANVAS_MARGIN_Y;
  return { nodes: layoutNodes, edges: layoutEdges, width, height, hiddenCount };
}
function buildConnectors(edges) {
  if (!edges.length) return [];
  const groups = /* @__PURE__ */ new Map();
  edges.forEach((edge) => {
    if (!groups.has(edge.source)) groups.set(edge.source, []);
    groups.get(edge.source).push(edge);
  });
  const edgeState = (edge) => edge.__path ? "path" : edge.__state || "past";
  const groupState = (group) => group.some((edge) => edge.__path) ? "path" : group.some((edge) => (edge.__state || "past") === "past") ? "past" : "hint";
  const segments = [];
  groups.forEach((groupEdges) => {
    const source = groupEdges[0].sourceNode;
    const sx = source.x + source.width / 2;
    const sy = source.y + source.height;
    if (groupEdges.length === 1) {
      const edge = groupEdges[0];
      const target = edge.targetNode;
      const tx = target.x + target.width / 2;
      const ty = target.y - CONNECTOR_GAP;
      const bendY = sy + Math.max(34, Math.min(110, (ty - sy) * 0.46));
      const d = Math.abs(tx - sx) < 1 ? `M ${sx} ${sy} V ${ty}` : ty > sy ? `M ${sx} ${sy} V ${bendY} H ${tx} V ${ty}` : `M ${sx} ${sy} C ${sx} ${sy + 50}, ${tx} ${ty - 50}, ${tx} ${ty}`;
      segments.push({ id: edge.id, d, arrow: true, state: edgeState(edge) });
      return;
    }
    const targetY = Math.min(...groupEdges.map((edge) => edge.targetNode.y)) - CONNECTOR_GAP;
    const busY = sy + Math.max(34, Math.min(130, (targetY - sy) * 0.46));
    const trunkState = groupState(groupEdges);
    segments.push({ id: `${source.id}-trunk`, d: `M ${sx} ${sy} V ${busY}`, arrow: false, state: trunkState });
    groupEdges.forEach((edge) => {
      const target = edge.targetNode;
      const tx = target.x + target.width / 2;
      const ty = target.y - CONNECTOR_GAP;
      const state = edgeState(edge);
      if (Math.abs(tx - sx) >= 1) {
        segments.push({
          id: `${edge.id}-h`,
          d: `M ${sx} ${busY} H ${tx}`,
          arrow: false,
          state
        });
      }
      segments.push({ id: edge.id, d: `M ${tx} ${busY} V ${ty}`, arrow: true, state });
    });
  });
  return segments;
}
function buildMiniWindow(layout, viewport) {
  if (!layout || !layout.nodes.length) return null;
  const windowHeight = Math.min(
    layout.height,
    (MINI_WINDOW_LEVELS - 1) * LEVEL_GAP_Y + Math.max(BRANCH_HEIGHT, STORY_HEIGHT) + MINI_WINDOW_PADDING * 2
  );
  const hasViewport = Boolean(viewport && viewport.width > 0 && viewport.height > 0);
  const maxViewTop = Math.max(0, layout.height - (hasViewport ? viewport.height : 0));
  const maxWindowTop = Math.max(0, layout.height - windowHeight);
  const frameY = hasViewport && maxViewTop > 0 ? clampNumber(viewport.y / maxViewTop * maxWindowTop, 0, maxWindowTop) : 0;
  return {
    nodes: layout.nodes,
    edges: layout.edges,
    frame: {
      x: 0,
      y: frameY,
      width: Math.max(1, layout.width),
      height: Math.max(1, windowHeight)
    }
  };
}
function deepestNode(layoutNodes) {
  if (!layoutNodes.length) return null;
  const realNodes = layoutNodes.filter((node) => !node.__unvisitedHint);
  const candidates = realNodes.length ? realNodes : layoutNodes;
  let best = candidates[0];
  candidates.forEach((node) => {
    if (node.y >= best.y) best = node;
  });
  return best;
}
function BrandLogo({ appearance }) {
  const [failed, setFailed] = useState(false);
  const src = assetUrl(appearance.logo);
  useEffect(() => {
    setFailed(false);
  }, [src]);
  if (src && !failed) {
    return /* @__PURE__ */ React.createElement("div", { className: "YZ_logo YZ_logo--image" }, /* @__PURE__ */ React.createElement("img", { src, alt: "", draggable: false, onError: () => setFailed(true) }));
  }
  return /* @__PURE__ */ React.createElement("div", { className: "YZ_logo YZ_logo--fallback" }, /* @__PURE__ */ React.createElement(FlowchartMark, { size: 72 }));
}
function TopBar({ appearance }) {
  return /* @__PURE__ */ React.createElement("header", { className: "YZ_header" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_band", "aria-hidden": "true" }), /* @__PURE__ */ React.createElement("div", { className: "YZ_brand" }, /* @__PURE__ */ React.createElement(BrandLogo, { appearance }), /* @__PURE__ */ React.createElement("div", { className: "YZ_brandCopy" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_brandTitle" }, safeText(appearance.title) || DEFAULT_APPEARANCE.title), /* @__PURE__ */ React.createElement("div", { className: "YZ_brandSub" }, safeText(appearance.brand) || DEFAULT_APPEARANCE.brand))), /* @__PURE__ */ React.createElement("div", { className: "YZ_headerSide" }, /* @__PURE__ */ React.createElement("span", { className: "YZ_headerSub" }, safeText(appearance.subtitle) || DEFAULT_APPEARANCE.subtitle), /* @__PURE__ */ React.createElement("span", { className: "YZ_headerRule", "aria-hidden": "true" })));
}
function Portrait({ src, name, locked }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);
  return /* @__PURE__ */ React.createElement("span", { className: "YZ_tabPortrait", "aria-hidden": "true" }, src && !failed ? /* @__PURE__ */ React.createElement("img", { src, alt: "", draggable: false, onError: () => setFailed(true) }) : /* @__PURE__ */ React.createElement("span", { className: "YZ_portraitFallback" }, initialsOf(name)), locked ? /* @__PURE__ */ React.createElement("span", { className: "YZ_lockMark" }, /* @__PURE__ */ React.createElement(Icon, { name: "lock", size: 26 })) : null);
}
function MiniMap({
  nodes,
  frame,
  connectors,
  focusId,
  viewport,
  svgRef,
  viewportRef,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel
}) {
  if (!nodes.length || !frame) return null;
  const viewportVisible = viewport && viewport.width > 0 && viewport.height > 0;
  return /* @__PURE__ */ React.createElement(
    "svg",
    {
      ref: svgRef,
      className: "YZ_miniSvg",
      viewBox: `${frame.x} ${frame.y} ${frame.width} ${frame.height}`,
      preserveAspectRatio: "none",
      role: "application",
      "aria-label": "\u5267\u60C5\u8DEF\u7EBF\u7F29\u7565\u56FE\uFF0C\u53EA\u663E\u793A\u5F53\u524D\u9644\u8FD1\u7684\u4E00\u6BB5\uFF1B\u62D6\u52A8\u767D\u8272\u89C6\u53E3\u65B9\u5757\u53EA\u80FD\u4E0A\u4E0B\u6D4F\u89C8",
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel
    },
    /* @__PURE__ */ React.createElement(
      "rect",
      {
        className: "YZ_miniBg",
        x: frame.x,
        y: frame.y,
        width: frame.width,
        height: frame.height
      }
    ),
    /* @__PURE__ */ React.createElement("g", { className: "YZ_miniEdges" }, connectors.map((segment) => /* @__PURE__ */ React.createElement("path", { key: segment.id, d: segment.d, className: `is-${segment.state || "past"}` }))),
    /* @__PURE__ */ React.createElement("g", { className: "YZ_miniNodes" }, nodes.map((node) => {
      const className = [
        node.__pathNode ? node.__active ? "is-active" : "is-run" : node.__unvisitedHint ? "is-hint" : "is-past",
        node.id === focusId ? "is-focus" : ""
      ].filter(Boolean).join(" ");
      const drawWidth = node.width * MINI_NODE_SCALE;
      const drawHeight = node.height * MINI_NODE_SCALE;
      const drawX = node.x - (drawWidth - node.width) / 2;
      const drawY = node.y - (drawHeight - node.height) / 2;
      if (nodeTypeOf(node) === "branch") {
        const cx = node.x + node.width / 2;
        const cy = node.y + node.height / 2;
        const halfWidth = drawWidth / 2;
        const halfHeight = drawHeight / 2;
        const points = [
          `${cx},${cy - halfHeight}`,
          `${cx + halfWidth},${cy}`,
          `${cx},${cy + halfHeight}`,
          `${cx - halfWidth},${cy}`
        ].join(" ");
        return /* @__PURE__ */ React.createElement("polygon", { key: node.id, points, className });
      }
      return /* @__PURE__ */ React.createElement(
        "rect",
        {
          key: node.id,
          x: drawX,
          y: drawY,
          width: drawWidth,
          height: drawHeight,
          rx: 17,
          ry: 17,
          className
        }
      );
    })),
    viewportVisible ? /* @__PURE__ */ React.createElement(
      "rect",
      {
        ref: viewportRef,
        className: "YZ_miniViewport",
        x: viewport.x,
        y: viewport.y,
        width: viewport.width,
        height: viewport.height,
        rx: 14,
        ry: 14
      }
    ) : null
  );
}
function FlowchartYuzuScreen(props) {
  const {
    visible,
    flowcharts = [],
    unlockedNodeKeys = [],
    currentNodeKeys = [],
    activeNodeKey = "",
    onJumpToNode,
    onAffinityPathChange,
    commonEntryPath = [],
    onSaveChart,
    playSe
  } = props;
  const { rootProps } = useScreenParts("flowchart", PARTS, DEFAULT_CSS);
  const [rawCharts, setRawCharts] = useState([]);
  const [appearance, setAppearance] = useState(DEFAULT_APPEARANCE);
  const [customCss, setCustomCss] = useState("");
  const [activeId, setActiveId] = useState("");
  const [hoveredNode, setHoveredNode] = useState(null);
  const [toast, setToast] = useState("");
  const [choiceNodeId, setChoiceNodeId] = useState("");
  const [selectedNodeKey, setSelectedNodeKey] = useState("");
  const [pathHintIds, setPathHintIds] = useState([]);
  const [shakingId, setShakingId] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [viewport, setViewport] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const toastTimerRef = useRef(null);
  const shakeTimerRef = useRef(null);
  const scrollRef = useRef(null);
  const chartRef = useRef(null);
  const miniSvgRef = useRef(null);
  const miniViewportRef = useRef(null);
  const miniDragRef = useRef(null);
  const viewportRafRef = useRef(0);
  const dragStateRef = useRef({ moved: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 });
  const blockClickRef = useRef(false);
  const previousVisibleRef = useRef(false);
  const lastAffinitySyncRef = useRef("");
  const saveOnCloseVisibleRef = useRef(Boolean(visible));
  const unlockedSet = useMemo(() => new Set(unlockedNodeKeys), [unlockedNodeKeys]);
  const runSet = useMemo(() => new Set(currentNodeKeys), [currentNodeKeys]);
  const anyUnlocked = unlockedNodeKeys.length > 0;
  useEffect(() => {
    if (!visible) return void 0;
    let cancelled = false;
    const base = document.baseURI || window.location.href;
    const readJson = (file) => fetch(new URL(file, base).href, { cache: "no-store" }).then((response) => response.ok ? response.json() : null).catch(() => null);
    Promise.all([readJson("./game/flowchart.json"), readJson("./game/flowchart-config.json")]).then(
      ([flowchartFile, configFile]) => {
        if (cancelled) return;
        if (flowchartFile && Array.isArray(flowchartFile.flowcharts)) {
          setRawCharts(flowchartFile.flowcharts);
        }
        if (configFile) {
          if (configFile.appearance && typeof configFile.appearance === "object") {
            setAppearance({ ...DEFAULT_APPEARANCE, ...configFile.appearance });
          }
          if (typeof configFile.customCss === "string") setCustomCss(configFile.customCss);
        }
      }
    );
    return () => {
      cancelled = true;
    };
  }, [visible]);
  useEffect(
    () => () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (viewportRafRef.current) window.cancelAnimationFrame(viewportRafRef.current);
    },
    []
  );
  const allCharts = useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    rawCharts.forEach((chart) => {
      if (chart && chart.id) map.set(chart.id, chart);
    });
    flowcharts.forEach((chart) => {
      if (!chart || !chart.id) return;
      const previous = map.get(chart.id) || {};
      map.set(chart.id, {
        ...previous,
        ...chart,
        nodes: Array.isArray(chart.nodes) ? chart.nodes : previous.nodes || [],
        edges: Array.isArray(chart.edges) ? chart.edges : previous.edges || []
      });
    });
    return [...map.values()].filter((chart) => chart && Array.isArray(chart.nodes)).sort((a, b) => {
      const aMain = normalizeChartType(a) === "main";
      const bMain = normalizeChartType(b) === "main";
      if (aMain && !bMain) return -1;
      if (bMain && !aMain) return 1;
      return compareChartOrder(a, b);
    });
  }, [rawCharts, flowcharts]);
  const mainChart = allCharts.find((chart) => normalizeChartType(chart) === "main") || allCharts[0] || null;
  const characterCharts = allCharts.filter((chart) => normalizeChartType(chart) === "character");
  const activeChart = allCharts.find((chart) => chart.id === activeId) || mainChart || null;
  const selectedNodeKeyForChart = selectedNodeKey && activeChart && selectedNodeKey.startsWith(`${activeChart.id}-`) ? selectedNodeKey : "";
  const displayActiveNodeKey = selectedNodeKeyForChart || activeNodeKey;
  const chartNodeById = useMemo(
    () => new Map((activeChart && Array.isArray(activeChart.nodes) ? activeChart.nodes : []).map((node) => [node.id, node])),
    [activeChart]
  );
  const activeChartIdFromKey = useMemo(() => {
    if (!activeNodeKey) return "";
    const chart = [...allCharts].sort((a, b) => String(b.id).length - String(a.id).length).find((candidate) => activeNodeKey.startsWith(`${candidate.id}-`));
    return chart ? chart.id : "";
  }, [activeNodeKey, allCharts]);
  const forcedCommonPath = activeChart && normalizeChartType(activeChart) === "main" && activeChartIdFromKey && activeChartIdFromKey !== activeChart.id && !selectedNodeKeyForChart && Array.isArray(commonEntryPath) && commonEntryPath.length > 0 ? commonEntryPath : null;
  const forcedCommonTarget = forcedCommonPath ? forcedCommonPath[forcedCommonPath.length - 1] : "";
  useEffect(() => {
    const wasVisible = previousVisibleRef.current;
    previousVisibleRef.current = Boolean(visible);
    if (!wasVisible && visible && activeChartIdFromKey) setActiveId(activeChartIdFromKey);
  }, [visible, activeChartIdFromKey]);
  useEffect(() => {
    if (!visible) {
      setChoiceNodeId("");
      setSelectedNodeKey("");
      setPathHintIds([]);
    }
  }, [visible]);
  useEffect(() => {
    const wasVisible = saveOnCloseVisibleRef.current;
    saveOnCloseVisibleRef.current = Boolean(visible);
    if (wasVisible && !visible && typeof onSaveChart === "function") {
      const saveTimer = window.setTimeout(() => onSaveChart(), 250);
      return () => window.clearTimeout(saveTimer);
    }
    return void 0;
  }, [visible, onSaveChart]);
  useEffect(() => {
    setChoiceNodeId("");
    setSelectedNodeKey("");
    setPathHintIds([]);
  }, [activeId]);
  useEffect(() => {
    setSelectedNodeKey("");
    setPathHintIds([]);
  }, [activeNodeKey]);
  useEffect(() => {
    if (!visible) return void 0;
    const clearPreviewWhileChoosing = () => {
      if (document.body && document.body.classList.contains("webgal-flowchart-choice-mode")) {
        setSelectedNodeKey("");
        setPathHintIds([]);
      }
    };
    clearPreviewWhileChoosing();
    const observer = new MutationObserver(clearPreviewWhileChoosing);
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, [visible]);
  useEffect(() => {
    if (!choiceNodeId) return void 0;
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setChoiceNodeId("");
    };
    window.addEventListener("keydown", onKeyDown, true);
    const focusTimer = window.setTimeout(() => {
      const target = document.querySelector(".YZ_choiceOption:not(:disabled)") || document.querySelector(".YZ_choiceClose");
      if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
    }, 30);
    return () => {
      window.removeEventListener("keydown", onKeyDown, true);
      window.clearTimeout(focusTimer);
    };
  }, [choiceNodeId]);
  useEffect(() => {
    if (!allCharts.length) {
      setActiveId("");
      return;
    }
    if (!activeId || !allCharts.some((chart) => chart.id === activeId)) {
      const preferred = activeChartIdFromKey ? allCharts.find((chart) => chart.id === activeChartIdFromKey) : null;
      const fallback = preferred || mainChart || allCharts[0];
      setActiveId(fallback ? fallback.id : "");
    }
  }, [activeId, activeChartIdFromKey, allCharts, mainChart]);
  useEffect(() => {
    if (!activeChart) return;
    if (normalizeChartType(activeChart) !== "main" && activeChart.id !== activeChartIdFromKey && !chartIsUnlocked(activeChart, unlockedSet)) {
      const preferred = activeChartIdFromKey ? allCharts.find((chart) => chart.id === activeChartIdFromKey) : null;
      const fallback = preferred || mainChart || allCharts[0];
      if (fallback) setActiveId(fallback.id);
    }
  }, [activeChart, activeChartIdFromKey, allCharts, mainChart, unlockedSet]);
  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2800);
  }, []);
  const queueShake = useCallback((id) => {
    setShakingId(id);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setShakingId(""), 480);
  }, []);
  const play = useCallback(
    (name) => {
      if (playSe && typeof playSe[name] === "function") playSe[name]();
    },
    [playSe]
  );
  const layout = useMemo(
    () => computeLayout(
      activeChart,
      unlockedSet,
      runSet,
      displayActiveNodeKey,
      pathHintIds,
      forcedCommonPath,
      forcedCommonTarget
    ),
    [
      activeChart,
      unlockedSet,
      runSet,
      displayActiveNodeKey,
      pathHintIds,
      forcedCommonPath,
      forcedCommonTarget
    ]
  );
  useEffect(() => {
    if (!visible || !selectedNodeKeyForChart || !activeChart || normalizeChartType(activeChart) !== "main" || typeof onAffinityPathChange !== "function") {
      return;
    }
    const pathIds = layout.nodes.filter((node) => node.__pathNode).map((node) => node.id);
    if (!pathIds.length) return;
    const signature = `${activeChart.id}|${pathIds.join(",")}`;
    if (lastAffinitySyncRef.current === signature) return;
    lastAffinitySyncRef.current = signature;
    onAffinityPathChange(activeChart.id, pathIds);
  }, [visible, selectedNodeKeyForChart, activeChart, layout.nodes, onAffinityPathChange]);
  const connectors = useMemo(() => buildConnectors(layout.edges), [layout.edges]);
  const miniWindow = useMemo(() => buildMiniWindow(layout, viewport), [layout, viewport]);
  const defaultFocus = useMemo(() => {
    const active = layout.nodes.find((node) => node.__active && !node.__unvisitedHint);
    return active || deepestNode(layout.nodes);
  }, [layout.nodes]);
  const defaultFocusId = defaultFocus ? defaultFocus.id : "";
  const actualFocus = useMemo(() => {
    const actual = activeChart ? layout.nodes.find((node) => nodeKey(activeChart.id, node.id) === activeNodeKey) : null;
    return actual || deepestNode(layout.nodes);
  }, [activeChart, layout.nodes, activeNodeKey]);
  const choiceNode = choiceNodeId ? chartNodeById.get(choiceNodeId) : null;
  const choiceOptions = choiceNode && activeChart ? layout.edges.filter((edge) => edge.source === choiceNodeId).map((edge) => edge.targetNode).filter(Boolean).sort((a, b) => Number(a.x) - Number(b.x)) : [];
  const focusNode = useMemo(() => {
    if (!hoveredNode || !activeChart || hoveredNode.chartId !== activeChart.id) return defaultFocus;
    return layout.nodes.find((node) => node.id === hoveredNode.nodeId) || defaultFocus;
  }, [activeChart, defaultFocus, hoveredNode, layout.nodes]);
  const activeAccent = activeChart ? activeChart.accent || activeChart.color || ROUTE_PALETTE[allCharts.indexOf(activeChart) % ROUTE_PALETTE.length] || appearance.accent : appearance.accent;
  const activeUnlockedCount = activeChart ? countUnlocked(activeChart, unlockedSet) : 0;
  const focusType = focusNode ? nodeTypeOf(focusNode) : "chapter";
  const focusIsHint = Boolean(focusNode && focusNode.__unvisitedHint && !focusNode.__pathNode);
  const focusSummary = focusIsHint ? "" : safeText(focusNode && focusNode.data && focusNode.data.summary);
  const focusPreview = focusIsHint || !(focusNode && focusNode.data) ? "" : safeText(focusNode.data.preview);
  const fallbackPreview = safeText(activeChart && activeChart.cover) || safeText(activeChart && activeChart.avatar);
  const previewSrc = focusIsHint ? "" : assetUrl(focusPreview || fallbackPreview);
  const previewEmptyText = focusIsHint ? "\u672A\u8D70\u5206\u652F" : activeChart ? routeName(activeChart, false, false) : "";
  const rootStyle = useMemo(
    () => ({
      "--yz-accent": appearance.accent || DEFAULT_APPEARANCE.accent,
      "--yz-accent-2": appearance.accent2 || DEFAULT_APPEARANCE.accent2,
      "--yz-panel": withAlpha(appearance.panel, Number(appearance.panelAlpha ?? 0.9)),
      "--yz-panel-solid": appearance.panel || DEFAULT_APPEARANCE.panel,
      "--yz-text": appearance.text || DEFAULT_APPEARANCE.text,
      "--yz-muted": appearance.muted || DEFAULT_APPEARANCE.muted,
      "--yz-route": activeAccent,
      "--yz-route-soft": mixHex(activeAccent, "#fff8e8", 0.74),
      "--yz-radius": `${Number(appearance.radius ?? 14)}px`,
      "--yz-font": appearance.fontFamily || '"\u8D44\u6E90\u5706\u4F53", "Microsoft YaHei", sans-serif',
      "--yz-title-font": appearance.titleFontFamily || '"\u601D\u6E90\u5B8B\u4F53", "SimSun", serif'
    }),
    [activeAccent, appearance]
  );
  const backdropStyle = useMemo(() => {
    const image = assetUrl(appearance.backdrop);
    const dim = Math.max(0, Math.min(0.96, Number(appearance.backdropDim ?? 0.86)));
    const gradient = `linear-gradient(180deg, rgba(4, 18, 38, ${Math.min(0.97, dim + 0.08)}) 0%, rgba(4, 18, 38, ${dim}) 50%, rgba(4, 18, 38, ${Math.min(0.98, dim + 0.08)}) 100%)`;
    return image ? { backgroundImage: `${gradient}, url("${image}")` } : {};
  }, [appearance.backdrop, appearance.backdropDim]);
  const scrollToNode = useCallback((node) => {
    if (!node || !scrollRef.current) return;
    const target = scrollRef.current;
    target.scrollLeft = Math.max(0, node.x + node.width / 2 - target.clientWidth / 2);
    target.scrollTop = Math.max(0, node.y + node.height / 2 - target.clientHeight / 2);
  }, []);
  const syncViewport = useCallback(() => {
    if (viewportRafRef.current) return;
    viewportRafRef.current = window.requestAnimationFrame(() => {
      viewportRafRef.current = 0;
      const canvas = scrollRef.current;
      const chart = chartRef.current;
      if (!canvas || !chart || layout.width <= 0 || layout.height <= 0) {
        setViewport({ x: 0, y: 0, width: 0, height: 0 });
        return;
      }
      const canvasRect = canvas.getBoundingClientRect();
      const chartRect = chart.getBoundingClientRect();
      const scaleX = chartRect.width / layout.width;
      const scaleY = chartRect.height / layout.height;
      if (scaleX <= 0 || scaleY <= 0) {
        setViewport({ x: 0, y: 0, width: 0, height: 0 });
        return;
      }
      const left = Math.max(canvasRect.left, chartRect.left);
      const top = Math.max(canvasRect.top, chartRect.top);
      const right = Math.min(canvasRect.right, chartRect.right);
      const bottom = Math.min(canvasRect.bottom, chartRect.bottom);
      const x = clampNumber((left - chartRect.left) / scaleX, 0, layout.width);
      const y = clampNumber((top - chartRect.top) / scaleY, 0, layout.height);
      setViewport({
        x,
        y,
        width: clampNumber((right - left) / scaleX, 0, layout.width - x),
        height: clampNumber((bottom - top) / scaleY, 0, layout.height - y)
      });
    });
  }, [layout.height, layout.width]);
  const chartPointFromClient = useCallback((clientX, clientY) => {
    const svg = miniSvgRef.current;
    if (!svg || typeof svg.createSVGPoint !== "function") return null;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const mapped = point.matrixTransform(ctm.inverse());
    return { x: mapped.x, y: mapped.y };
  }, []);
  const handleMiniPointerDown = useCallback(
    (event) => {
      if (event.button !== 0) return;
      const svg = miniSvgRef.current;
      const canvas = scrollRef.current;
      const point = chartPointFromClient(event.clientX, event.clientY);
      if (!svg || !canvas || !point || viewport.height <= 0) return;
      event.preventDefault();
      event.stopPropagation();
      const target = event.target;
      const targetIsViewport = Boolean(
        miniViewportRef.current && (target === miniViewportRef.current || target && typeof target.closest === "function" && target.closest(".YZ_miniViewport"))
      );
      const maxScrollTop = Math.max(0, canvas.scrollHeight - canvas.clientHeight);
      const maxViewTop = Math.max(0, layout.height - viewport.height);
      const scrollRatio = maxViewTop > 0 ? maxScrollTop / maxViewTop : 0;
      if (!targetIsViewport) {
        const targetTop = clampNumber(point.y - viewport.height / 2, 0, maxViewTop);
        canvas.scrollTop = clampNumber(targetTop * scrollRatio, 0, maxScrollTop);
        return;
      }
      if (maxViewTop <= 0) return;
      const ctm = svg.getScreenCTM();
      const graphPerPixelY = ctm && Math.abs(ctm.d) > 0 ? 1 / Math.abs(ctm.d) : 1;
      const windowHeight = miniWindow && miniWindow.frame ? miniWindow.frame.height : 0;
      const maxWindowTop = Math.max(0, layout.height - windowHeight);
      const slope = Math.min(1, maxWindowTop / maxViewTop);
      const sensitivity = slope < 1 ? 1 / (1 - slope) : 1;
      miniDragRef.current = {
        pointerId: event.pointerId,
        startClientY: event.clientY,
        startScrollTop: canvas.scrollTop,
        maxScrollTop,
        scrollPerPixel: graphPerPixelY * scrollRatio * sensitivity
      };
      try {
        svg.setPointerCapture(event.pointerId);
      } catch {
      }
    },
    [chartPointFromClient, layout.height, miniWindow, viewport.height]
  );
  const handleMiniPointerMove = useCallback(
    (event) => {
      const drag = miniDragRef.current;
      const canvas = scrollRef.current;
      if (!drag || !canvas || drag.pointerId !== event.pointerId) return;
      event.preventDefault();
      event.stopPropagation();
      const nextTop = drag.startScrollTop + (event.clientY - drag.startClientY) * drag.scrollPerPixel;
      canvas.scrollTop = clampNumber(nextTop, 0, drag.maxScrollTop);
    },
    []
  );
  const handleMiniPointerUp = useCallback(
    (event) => {
      const drag = miniDragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      miniDragRef.current = null;
      try {
        miniSvgRef.current?.releasePointerCapture(event.pointerId);
      } catch {
      }
      syncViewport();
    },
    [syncViewport]
  );
  const activeChartId = activeChart ? activeChart.id : "";
  useEffect(() => {
    if (!activeChartId || !defaultFocus) return;
    setHoveredNode(null);
    scrollToNode(defaultFocus);
    syncViewport();
  }, [activeChartId, defaultFocusId, layout.width, layout.height, scrollToNode, syncViewport]);
  useEffect(() => {
    const onResize = () => syncViewport();
    window.addEventListener("resize", onResize);
    syncViewport();
    return () => {
      window.removeEventListener("resize", onResize);
    };
  }, [syncViewport]);
  const handleNodeClick = (node) => {
    if (!activeChart) return;
    if (blockClickRef.current) {
      blockClickRef.current = false;
      return;
    }
    if (node.__unvisitedHint) {
      const incoming = (Array.isArray(activeChart.edges) ? activeChart.edges : []).find(
        (edge) => edge.target === node.id
      );
      const parent = incoming ? chartNodeById.get(incoming.source) : null;
      if (parent && nodeTypeOf(parent) === "branch" && typeof onJumpToNode === "function") {
        setHoveredNode(null);
        onJumpToNode(activeChart.id, parent.id, {
          direct: true,
          keepOpen: true,
          openChoice: true
        });
        return;
      }
      play("enter");
      showToast("\u8FD9\u6761\u5206\u652F\u8FD8\u6CA1\u8D70\u8FC7\uFF0C\u5148\u63A8\u8FDB\u5F53\u524D\u8DEF\u7EBF\u5427\u3002");
      return;
    }
    const fullKey = nodeKey(activeChart.id, node.id);
    if (selectedNodeKeyForChart !== fullKey) {
      play("click");
      setHoveredNode(null);
      setPathHintIds(layout.nodes.filter((item) => item.__pathNode).map((item) => item.id));
      setSelectedNodeKey(fullKey);
      return;
    }
    play("click");
    if (nodeTypeOf(node) === "branch") {
      setHoveredNode(null);
      if (typeof onJumpToNode === "function") {
        onJumpToNode(activeChart.id, node.id, { direct: true, keepOpen: true, openChoice: true });
      }
      return;
    }
    onJumpToNode(activeChart.id, node.id);
  };
  const selectChoice = (option) => {
    if (!activeChart || !option || option.__unvisitedHint) return;
    setChoiceNodeId("");
    setHoveredNode(null);
    showToast(`\u5DF2\u5230\u8FBE\u300C${nodeLabelOf(option)}\u300D\u5267\u60C5\u7EBF\uFF0C\u70B9\u51FB\u300C\u8FD4\u56DE\u300D\u7EE7\u7EED\u6E38\u620F\u3002`);
    if (typeof onJumpToNode === "function") {
      onJumpToNode(activeChart.id, option.id, { direct: true, keepOpen: true });
    }
  };
  const closeChoice = () => {
    play("click");
    setChoiceNodeId("");
  };
  const selectRoute = (chart) => {
    if (!chart) return;
    const locked = normalizeChartType(chart) !== "main" && !chartIsUnlocked(chart, unlockedSet);
    if (locked) {
      queueShake(chart.id);
      showToast(
        appearance.maskLockedNames ? "\u8FD9\u6BB5\u6545\u4E8B\u8FD8\u6CA1\u6709\u88AB\u70B9\u4EAE\u3002" : `\u300C${routeName(chart, false, false)}\u300D\u7684\u6545\u4E8B\u8FD8\u6CA1\u6709\u88AB\u70B9\u4EAE\u3002`
      );
      return;
    }
    if (activeChart && activeChart.id === chart.id) return;
    if (activeChart && activeChart.id !== chart.id) setHoveredNode(null);
    setToast("");
    play("switch");
    setActiveId(chart.id);
  };
  const onCanvasMouseDown = (event) => {
    if (event.button !== 0) return;
    if (event.target.closest("button, a, input, textarea, select")) return;
    const target = event.currentTarget;
    blockClickRef.current = false;
    dragStateRef.current = {
      moved: false,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: target.scrollLeft,
      scrollTop: target.scrollTop
    };
    const onMove = (moveEvent) => {
      const dx = moveEvent.clientX - dragStateRef.current.startX;
      const dy = moveEvent.clientY - dragStateRef.current.startY;
      if (!dragStateRef.current.moved && Math.abs(dx) + Math.abs(dy) > 4) {
        dragStateRef.current.moved = true;
        blockClickRef.current = true;
        setIsDragging(true);
      }
      target.scrollLeft = dragStateRef.current.scrollLeft - dx;
      target.scrollTop = dragStateRef.current.scrollTop - dy;
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      setIsDragging(false);
      if (dragStateRef.current.moved) {
        window.setTimeout(() => {
          blockClickRef.current = false;
        }, 0);
      }
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };
  if (!visible) return null;
  const rootClassName = `${rootProps.className || ""} YZ_screen${appearance.grid ? " has-grid" : ""}`;
  const topBar = /* @__PURE__ */ React.createElement(TopBar, { appearance });
  if (!anyUnlocked) {
    return /* @__PURE__ */ React.createElement("div", { ...rootProps, className: rootClassName, style: rootStyle }, customCss ? /* @__PURE__ */ React.createElement("style", null, customCss) : null, /* @__PURE__ */ React.createElement("div", { className: "YZ_backdrop", style: backdropStyle }), topBar, /* @__PURE__ */ React.createElement("div", { className: "YZ_empty" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_emptyCard" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_emptyMark" }, /* @__PURE__ */ React.createElement(BrandLogo, { appearance })), /* @__PURE__ */ React.createElement("h1", { className: "YZ_emptyTitle" }, "\u6545\u4E8B\u5C1A\u672A\u542F\u7A0B"), /* @__PURE__ */ React.createElement("div", { className: "YZ_emptyRule" }), /* @__PURE__ */ React.createElement("p", { className: "YZ_emptyText" }, "\u8D70\u8FC7\u7B2C\u4E00\u6BB5\u5267\u60C5\u540E\uFF0C\u8FD9\u91CC\u4F1A\u70B9\u4EAE\u4F60\u7684\u7B2C\u4E00\u6B65\u3002", /* @__PURE__ */ React.createElement("br", null), "\u8FD8\u6CA1\u6709\u5230\u8FBE\u7684\u7AE0\u8282\uFF0C\u4E0D\u4F1A\u63D0\u524D\u51FA\u73B0\u5728\u6D41\u7A0B\u56FE\u4E0A\u3002"))));
  }
  const renderRouteTab = (chart, index, isMain) => {
    const locked = !isMain && !chartIsUnlocked(chart, unlockedSet);
    const accent = chart.accent || chart.color || ROUTE_PALETTE[index % ROUTE_PALETTE.length] || appearance.accent;
    const active = activeChart && activeChart.id === chart.id;
    const displayName = routeName(chart, locked, appearance.maskLockedNames);
    const soft = mixHex(accent, "#fff8e8", 0.74);
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: chart.id,
        type: "button",
        className: `YZ_tab${active ? " is-active" : ""}${locked ? " is-locked" : ""}${shakingId === chart.id ? " is-shaking" : ""}`,
        style: { "--yz-route": accent, "--yz-route-soft": soft },
        onClick: () => selectRoute(chart),
        onMouseEnter: locked ? void 0 : () => play("enter"),
        "aria-disabled": locked || void 0,
        "aria-pressed": active,
        title: locked ? "\u63A8\u8FDB\u5230\u5979\u7684\u5267\u60C5\u540E\u89E3\u9501" : `\u67E5\u770B\u300C${safeText(chart.name) || "\u8DEF\u7EBF"}\u300D\u7684\u5267\u60C5`
      },
      /* @__PURE__ */ React.createElement("span", { className: "YZ_tabDot", "aria-hidden": "true" }),
      /* @__PURE__ */ React.createElement("span", { className: "YZ_tabName" }, displayName),
      /* @__PURE__ */ React.createElement(Portrait, { src: assetUrl(chart.avatar || chart.data && chart.data.avatar), name: displayName, locked })
    );
  };
  const conditionText = safeText(activeChart && activeChart.condition);
  const descriptionText = safeText(activeChart && activeChart.description);
  const footerText = conditionText || descriptionText;
  const footerLabel = conditionText ? "\u8FDB\u5165\u6761\u4EF6" : "\u8DEF\u7EBF\u7B80\u4ECB";
  return /* @__PURE__ */ React.createElement(
    "div",
    {
      ...rootProps,
      className: `${rootClassName}${isDragging ? " is-dragging" : ""}`,
      style: rootStyle
    },
    customCss ? /* @__PURE__ */ React.createElement("style", null, customCss) : null,
    /* @__PURE__ */ React.createElement("div", { className: "YZ_backdrop", style: backdropStyle }),
    topBar,
    /* @__PURE__ */ React.createElement("div", { className: "YZ_body" }, /* @__PURE__ */ React.createElement("aside", { className: "YZ_left" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_leftTop" }, /* @__PURE__ */ React.createElement("span", { className: "YZ_leftKicker" }, /* @__PURE__ */ React.createElement(Icon, { name: "book", size: 18 }), "\u6545\u4E8B\u8BB0\u5F55"), /* @__PURE__ */ React.createElement("span", { className: "YZ_leftCount" }, countLabel(activeUnlockedCount))), /* @__PURE__ */ React.createElement("div", { className: `YZ_preview${previewSrc ? "" : " is-empty"}${focusIsHint ? " is-hint" : ""}`, style: previewSrc ? { backgroundImage: `url("${previewSrc}")` } : void 0 }, focusNode ? /* @__PURE__ */ React.createElement("span", { className: `YZ_previewType YZ_previewType--${focusIsHint ? "hint" : focusType}` }, focusIsHint ? "\u672A\u8D70\u5206\u652F" : NODE_TYPE_LABEL[focusType] || "\u7AE0\u8282") : null, !previewSrc ? /* @__PURE__ */ React.createElement("span", { className: "YZ_previewEmptyText" }, previewEmptyText) : null), focusNode ? /* @__PURE__ */ React.createElement("div", { className: "YZ_detail" }, /* @__PURE__ */ React.createElement("h2", { className: "YZ_detailTitle" }, nodeLabelOf(focusNode)), /* @__PURE__ */ React.createElement("p", { className: "YZ_detailSummary" }, focusIsHint ? "\u8FD9\u6761\u5206\u652F\u8FD8\u6CA1\u8D70\u8FC7\u3002\u70B9\u51FB\u5E76\u786E\u8BA4\u540E\u53EF\u4EE5\u8FDB\u5165\u5B83\u6240\u5C5E\u7684\u9009\u62E9\u70B9\uFF0C\u9996\u6B21\u9009\u62E9\u5B83\u5E76\u8D70\u901A\uFF1B\u8D70\u8FC7\u540E\u8FD9\u91CC\u624D\u4F1A\u663E\u793A\u5B83\u7684\u5267\u60C5\u6458\u8981\u3002" : focusSummary || "\u8FD9\u4E00\u6BB5\u8FD8\u6CA1\u6709\u5199\u4E0B\u6458\u8981\u3002\u70B9\u51FB\u8282\u70B9\u53EF\u9884\u89C8\u8DEF\u7EBF\uFF0C\u518D\u70B9\u4E00\u6B21\u786E\u8BA4\u8DF3\u8F6C\u3002")) : /* @__PURE__ */ React.createElement("div", { className: "YZ_detail" }, /* @__PURE__ */ React.createElement("h2", { className: "YZ_detailTitle" }, activeChart ? routeName(activeChart, false, false) : "\u8DEF\u7EBF"), /* @__PURE__ */ React.createElement("p", { className: "YZ_detailSummary" }, descriptionText || "\u8FD9\u6761\u8DEF\u7EBF\u8FD8\u6CA1\u6709\u5DF2\u70B9\u4EAE\u7684\u5185\u5BB9\u3002\u7EE7\u7EED\u63A8\u8FDB\u5267\u60C5\u5427\u3002")), /* @__PURE__ */ React.createElement("div", { className: "YZ_leftFoot" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_legend", "aria-label": "\u6D41\u7A0B\u56FE\u6807\u8BB0\u8BF4\u660E" }, /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", { className: "YZ_legendMark is-active", "aria-hidden": "true" }), "\u5F53\u524D\u9009\u62E9"), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", { className: "YZ_legendMark is-run", "aria-hidden": "true" }), "\u5DF2\u8D70\u8FC7"), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", { className: "YZ_legendMark is-past", "aria-hidden": "true" }), "\u672A\u8D70"), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("i", { className: "YZ_legendMark is-hint", "aria-hidden": "true" }), "\u672A\u8D70\u5206\u652F")), /* @__PURE__ */ React.createElement("div", { className: "YZ_footKicker" }, /* @__PURE__ */ React.createElement(Icon, { name: conditionText ? "key" : "book", size: 18 }), footerLabel), /* @__PURE__ */ React.createElement("div", { className: "YZ_footText" }, footerText || "\u767D\u8272\u662F\u5F53\u524D\u8DEF\u7EBF\u5DF2\u8D70\u8FC7\u7684\u8282\u70B9\uFF0C\u7070\u8272\u662F\u672A\u8D70\u7684\u8282\u70B9\uFF0C\u9EC4\u8272\u662F\u5F53\u524D\u9009\u62E9\u3002\u7B2C\u4E00\u6B21\u70B9\u51FB\u9884\u89C8\u8DEF\u7EBF\uFF0C\u518D\u70B9\u4E00\u6B21\u786E\u8BA4\u8DF3\u8F6C\u3002"))), /* @__PURE__ */ React.createElement("section", { className: "YZ_map" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_mapTop" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_mapTitleWrap" }, /* @__PURE__ */ React.createElement("span", { className: "YZ_mapDiamond", "aria-hidden": "true" }), /* @__PURE__ */ React.createElement("div", { className: "YZ_mapTitleCopy" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_mapTitle" }, activeChart ? routeName(activeChart, false, false) : "\u8DEF\u7EBF", /* @__PURE__ */ React.createElement("span", { className: "YZ_mapKind" }, normalizeChartType(activeChart) === "main" ? "\u4E3B\u7EBF" : "\u4E2A\u4EBA\u7EBF")), /* @__PURE__ */ React.createElement("div", { className: "YZ_mapSub" }, activeChart ? routeTagline(activeChart) : ""))), /* @__PURE__ */ React.createElement("div", { className: "YZ_mapTools" }, /* @__PURE__ */ React.createElement("span", { className: "YZ_mapHint" }, "\u62D6\u52A8\u7A7A\u767D\u5904\u6216\u53F3\u4FA7\u767D\u8272\u89C6\u53E3\u6846\u4E0A\u4E0B\u6D4F\u89C8 \xB7 \u7B2C\u4E00\u6B21\u70B9\u51FB\u9884\u89C8\u8DEF\u7EBF\uFF0C\u518D\u70B9\u4E00\u6B21\u786E\u8BA4\u8DF3\u8F6C"), /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        className: "YZ_latestButton",
        onClick: () => {
          setSelectedNodeKey("");
          setPathHintIds([]);
          setHoveredNode(null);
          if (actualFocus) scrollToNode(actualFocus);
        },
        disabled: !actualFocus,
        title: selectedNodeKeyForChart ? "\u56DE\u5230\u5F53\u524D\u5267\u60C5\u4F4D\u7F6E" : "\u5B9A\u4F4D\u5230\u5F53\u524D\u5267\u60C5\u4F4D\u7F6E"
      },
      /* @__PURE__ */ React.createElement(Icon, { name: "arrow", size: 20, className: "YZ_arrowUp" }),
      "\u56DE\u5230\u5F53\u524D"
    ))), /* @__PURE__ */ React.createElement(
      "div",
      {
        className: `YZ_canvas${isDragging ? " is-dragging" : ""}`,
        onMouseDown: onCanvasMouseDown,
        onScroll: syncViewport,
        ref: scrollRef
      },
      layout.nodes.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "YZ_mapEmpty" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_mapEmptyTitle" }, "\u6682\u65E0\u5DF2\u70B9\u4EAE\u7684\u7AE0\u8282"), /* @__PURE__ */ React.createElement("div", { className: "YZ_mapEmptyText" }, "\u7EE7\u7EED\u63A8\u8FDB\u5F53\u524D\u8DEF\u7EBF\uFF0C\u8D70\u8FC7\u7684\u7AE0\u8282\u4F1A\u51FA\u73B0\u5728\u8FD9\u91CC\u3002")) : /* @__PURE__ */ React.createElement("div", { className: "YZ_chartWrap" }, /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "YZ_chart",
          ref: chartRef,
          style: { width: `${layout.width}px`, height: `${layout.height}px` }
        },
        /* @__PURE__ */ React.createElement(
          "svg",
          {
            className: "YZ_edges",
            width: layout.width,
            height: layout.height,
            viewBox: `0 0 ${layout.width} ${layout.height}`,
            "aria-hidden": "true"
          },
          /* @__PURE__ */ React.createElement("defs", null, ["path", "run", "past", "hint"].map((state) => /* @__PURE__ */ React.createElement(
            "marker",
            {
              key: state,
              id: `YZ-arrow-${state}`,
              viewBox: "0 0 10 10",
              refX: "8",
              refY: "5",
              markerWidth: "18",
              markerHeight: "18",
              markerUnits: "userSpaceOnUse",
              orient: "auto-start-reverse"
            },
            /* @__PURE__ */ React.createElement(
              "path",
              {
                d: "M 0 0 L 10 5 L 0 10 z",
                fill: state === "path" ? "var(--yz-route)" : state === "run" ? "#a99a68" : state === "past" ? "#7e8fa3" : "rgba(255, 248, 233, 0.42)"
              }
            )
          ))),
          connectors.map((segment) => {
            const state = segment.state || "past";
            return /* @__PURE__ */ React.createElement(
              "path",
              {
                key: segment.id,
                d: segment.d,
                className: `YZ_edge is-${state}`,
                markerEnd: segment.arrow ? `url(#YZ-arrow-${state})` : void 0
              }
            );
          })
        ),
        layout.nodes.map((node) => {
          const type = nodeTypeOf(node);
          const isHovered = focusNode && focusNode.id === node.id;
          const fullKey = nodeKey(activeChart.id, node.id);
          const isSelected = selectedNodeKeyForChart === fullKey;
          return /* @__PURE__ */ React.createElement(
            "button",
            {
              key: node.id,
              type: "button",
              className: `YZ_node YZ_node--${type}${node.data && node.data.key ? " is-key" : ""}${node.__pathNode ? node.__active ? " is-active" : " is-run" : node.__unvisitedHint ? " is-hint" : " is-past"}${isHovered ? " is-hovered" : ""}${shakingId === `node-${node.id}` ? " is-shaking" : ""}`,
              style: {
                left: `${node.x}px`,
                top: `${node.y}px`,
                width: `${node.width}px`,
                height: `${node.height}px`
              },
              onClick: () => handleNodeClick(node),
              onMouseEnter: () => {
                play("enter");
                setHoveredNode({ chartId: activeChart.id, nodeId: node.id });
              },
              onMouseLeave: () => {
                setHoveredNode(
                  (current) => current && current.nodeId === node.id && current.chartId === activeChart.id ? null : current
                );
              },
              onFocus: () => setHoveredNode({ chartId: activeChart.id, nodeId: node.id }),
              onBlur: () => setHoveredNode(null),
              title: node.__unvisitedHint && !node.__pathNode ? "\u672A\u8D70\u5206\u652F \xB7 \u70B9\u51FB\u5E76\u786E\u8BA4\u540E\u8FDB\u5165\u9009\u62E9\u70B9" : `${isSelected ? "\u5F53\u524D\u9009\u62E9 \xB7 \u518D\u70B9\u4E00\u6B21\u786E\u8BA4\u8DF3\u8F6C" : node.__pathNode ? "\u5DF2\u8D70\u8FC7\u7684\u8DEF\u7EBF" : "\u672A\u8D70"}${safeText(node.data && node.data.summary) ? ` \xB7 ${safeText(node.data.summary)}` : ""}`,
              "aria-label": node.__unvisitedHint && !node.__pathNode ? `${nodeLabelOf(node)}\uFF0C\u672A\u8D70\u5206\u652F\uFF0C\u70B9\u51FB\u5E76\u786E\u8BA4\u540E\u8FDB\u5165\u9009\u62E9\u70B9` : `${nodeLabelOf(node)}\uFF0C${node.__active ? "\u5F53\u524D\u9009\u62E9" : node.__pathNode ? "\u5DF2\u8D70\u8FC7\u7684\u8DEF\u7EBF" : "\u672A\u8D70"}\uFF0C${isSelected ? "\u518D\u70B9\u4E00\u6B21\u786E\u8BA4\u8DF3\u8F6C" : type === "branch" ? "\u70B9\u51FB\u9884\u89C8\u8DEF\u7EBF\uFF0C\u518D\u70B9\u4E00\u6B21\u786E\u8BA4\u9009\u62E9\u5267\u60C5\u7EBF" : "\u70B9\u51FB\u9884\u89C8\u8DEF\u7EBF\uFF0C\u518D\u70B9\u4E00\u6B21\u786E\u8BA4\u8DF3\u8F6C"}`
            },
            /* @__PURE__ */ React.createElement("span", { className: "YZ_nodeBody" }, /* @__PURE__ */ React.createElement("span", { className: "YZ_nodeLabel" }, nodeLabelOf(node)))
          );
        })
      ))
    )), /* @__PURE__ */ React.createElement("aside", { className: "YZ_right" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_railHead" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_railTitle" }, "\u5267\u60C5\u8DEF\u7EBF"), /* @__PURE__ */ React.createElement("span", { className: "YZ_railLine", "aria-hidden": "true" })), /* @__PURE__ */ React.createElement("div", { className: "YZ_tabList" }, mainChart ? renderRouteTab(mainChart, 0, true) : null, characterCharts.filter((chart) => appearance.showLockedCharacters || chartIsUnlocked(chart, unlockedSet)).map((chart, index) => renderRouteTab(chart, index + 1, false))), /* @__PURE__ */ React.createElement("div", { className: "YZ_miniPanel" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_miniHead" }, /* @__PURE__ */ React.createElement("span", { className: "YZ_miniTitle" }, "\u8DEF\u7EBF\u7F29\u7565\u56FE"), /* @__PURE__ */ React.createElement("span", { className: "YZ_miniCount" }, countLabel(activeUnlockedCount))), /* @__PURE__ */ React.createElement("div", { className: "YZ_miniBody" }, /* @__PURE__ */ React.createElement(
      MiniMap,
      {
        nodes: miniWindow ? miniWindow.nodes : [],
        frame: miniWindow ? miniWindow.frame : null,
        connectors,
        focusId: focusNode ? focusNode.id : "",
        viewport,
        svgRef: miniSvgRef,
        viewportRef: miniViewportRef,
        onPointerDown: handleMiniPointerDown,
        onPointerMove: handleMiniPointerMove,
        onPointerUp: handleMiniPointerUp,
        onPointerCancel: handleMiniPointerUp
      }
    ))), /* @__PURE__ */ React.createElement("div", { className: "YZ_railFoot" }, /* @__PURE__ */ React.createElement("div", { className: `YZ_tip${toast ? " is-toast" : ""}`, role: "status", "aria-live": "polite" }, /* @__PURE__ */ React.createElement(Icon, { name: toast ? "star" : "book", size: 20 }), /* @__PURE__ */ React.createElement("span", null, toast || "\u70B9\u51FB\u5934\u50CF\u67E5\u770B\u4E2A\u4EBA\u7EBF \xB7 \u672A\u70B9\u4EAE\u7684\u7AE0\u8282\u4E0D\u4F1A\u63D0\u524D\u51FA\u73B0"))))),
    choiceNode ? /* @__PURE__ */ React.createElement("div", { className: "YZ_choiceLayer", role: "dialog", "aria-modal": "true", "aria-labelledby": "YZ-choice-title" }, /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        className: "YZ_choiceBackdrop",
        "aria-label": "\u5173\u95ED\u5267\u60C5\u5206\u652F\u9009\u9879",
        onClick: closeChoice
      }
    ), /* @__PURE__ */ React.createElement("div", { className: "YZ_choicePanel" }, /* @__PURE__ */ React.createElement("div", { className: "YZ_choiceEyebrow" }, "CHOICE"), /* @__PURE__ */ React.createElement("h2", { className: "YZ_choiceTitle", id: "YZ-choice-title" }, nodeLabelOf(choiceNode)), /* @__PURE__ */ React.createElement("p", { className: "YZ_choiceSub" }, "\u9009\u62E9\u540E\u76F4\u63A5\u5207\u6362\u5267\u60C5\u7EBF\uFF0C\u4E0D\u5F39\u8DF3\u8F6C\u786E\u8BA4\uFF1B\u672A\u8D70\u5206\u652F\u4F1A\u5728\u5B9E\u9645\u8D70\u5230\u540E\u89E3\u9501\u3002"), /* @__PURE__ */ React.createElement("div", { className: "YZ_choiceList" }, choiceOptions.map((option) => /* @__PURE__ */ React.createElement(
      "button",
      {
        key: option.id,
        type: "button",
        className: `YZ_choiceOption${option.__unvisitedHint ? " is-locked" : ""}${option.__currentRun ? " is-run" : ""}${option.__active ? " is-active" : ""}`,
        disabled: option.__unvisitedHint,
        onClick: () => selectChoice(option),
        onMouseEnter: () => {
          if (!option.__unvisitedHint) play("enter");
        },
        title: option.__unvisitedHint ? "\u8FD9\u6761\u5206\u652F\u8FD8\u6CA1\u6709\u8D70\u8FC7\uFF0C\u63A8\u8FDB\u5230\u5B83\u4E4B\u540E\u624D\u80FD\u5207\u6362" : nodeLabelOf(option)
      },
      /* @__PURE__ */ React.createElement("span", { className: "YZ_choiceOptionIcon", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement(Icon, { name: option.__unvisitedHint ? "lock" : "star", size: 28 })),
      /* @__PURE__ */ React.createElement("span", { className: "YZ_choiceOptionMain" }, /* @__PURE__ */ React.createElement("span", { className: "YZ_choiceOptionLabel" }, nodeLabelOf(option)), /* @__PURE__ */ React.createElement("span", { className: "YZ_choiceOptionMeta" }, option.__active ? "\u5F53\u524D\u6240\u5728" : option.__currentRun ? "\u672C\u6B21\u5DF2\u8D70" : option.__unvisitedHint ? "\u672A\u8D70\u5206\u652F" : "\u8FC7\u5F80\u8BB0\u5F55")),
      /* @__PURE__ */ React.createElement("span", { className: "YZ_choiceOptionArrow", "aria-hidden": "true" }, "\u2192")
    ))), choiceOptions.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "YZ_choiceEmpty" }, "\u8FD9\u4E2A\u9009\u62E9\u8FD8\u6CA1\u6709\u53EF\u5207\u6362\u7684\u5267\u60C5\u7EBF\u3002") : null, /* @__PURE__ */ React.createElement("div", { className: "YZ_choiceActions" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "YZ_choiceClose", onClick: closeChoice }, "\u53D6\u6D88")))) : null
  );
}
const PARTS = [
  { id: "backdrop", name: "\u6D41\u7A0B\u56FE\u80CC\u666F", selector: ".YZ_screen", kind: "container", allowLayoutEdit: false },
  { id: "header", name: "\u9876\u90E8\u680F", selector: ".YZ_header", kind: "container", allowLayoutEdit: true },
  { id: "brandTitle", name: "\u9876\u90E8\u6807\u9898\u6587\u5B57", selector: ".YZ_brandTitle", kind: "text", allowLayoutEdit: false },
  { id: "leftPanel", name: "\u5DE6\u4FA7\u6545\u4E8B\u9762\u677F", selector: ".YZ_left", kind: "container", allowLayoutEdit: true },
  { id: "preview", name: "\u7AE0\u8282\u9884\u89C8\u56FE", selector: ".YZ_preview", kind: "container", allowLayoutEdit: false },
  { id: "mapArea", name: "\u6D41\u7A0B\u56FE\u533A\u57DF", selector: ".YZ_map", kind: "container", allowLayoutEdit: true },
  { id: "canvas", name: "\u6D41\u7A0B\u56FE\u753B\u5E03", selector: ".YZ_canvas", kind: "container", allowLayoutEdit: true },
  { id: "node", name: "\u7AE0\u8282\u8282\u70B9", selector: ".YZ_node", kind: "container", allowLayoutEdit: false },
  { id: "nodeLabel", name: "\u8282\u70B9\u6807\u9898", selector: ".YZ_nodeLabel", kind: "text", stateHostSelector: ".YZ_node", allowLayoutEdit: false },
  { id: "routeRail", name: "\u89D2\u8272\u8DEF\u7EBF\u680F", selector: ".YZ_right", kind: "container", allowLayoutEdit: true },
  { id: "routeCard", name: "\u89D2\u8272\u8DEF\u7EBF\u5361\u7247", selector: ".YZ_tab", kind: "container", allowLayoutEdit: false },
  { id: "routeName", name: "\u89D2\u8272\u540D\u79F0", selector: ".YZ_tabName", kind: "text", stateHostSelector: ".YZ_tab", allowLayoutEdit: false },
  { id: "miniMap", name: "\u8DEF\u7EBF\u7F29\u7565\u56FE", selector: ".YZ_miniPanel", kind: "container", allowLayoutEdit: true }
];
const DEFAULT_CSS = `
/* Base styles live in style.scss so game authors can theme them in the template editor. */
`.trim();
var FlowchartYuzu_default = FlowchartYuzuScreen;
export {
  FlowchartYuzu_default as default,
  DEFAULT_CSS as defaultCssText,
  PARTS as parts
};

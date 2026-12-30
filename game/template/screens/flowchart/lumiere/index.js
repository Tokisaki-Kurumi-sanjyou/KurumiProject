const __SDK__ = globalThis.__WEBGAL_UI_SDK__;
if (!__SDK__) {
  throw new Error("WebGAL UI SDK is not initialized.");
}
const React = __SDK__.react;
const { useCallback, useEffect, useMemo, useRef, useState } = React;
const { useScreenParts, jsx: _jsx } = __SDK__;
const NODE_MIN_WIDTH = 360;
const NODE_MAX_WIDTH = 640;
const NODE_HEIGHT = 112;
const NODE_GAP_X = 96;
const LEVEL_GAP_Y = 164;
const CANVAS_MARGIN_X = 72;
const CANVAS_MARGIN_Y = 54;
const CONNECTOR_GAP = 16;
const ROUTE_PALETTE = ["#ffd45c", "#ff8fab", "#7be0c3", "#8ab8ff", "#d3a6ff", "#ffb27d"];
const DEFAULT_APPEARANCE = {
  title: "FLOW CHART",
  subtitle: "\u5267\u60C5\u6D41\u7A0B\u56FE",
  brand: "Memory of stories",
  backdrop: "",
  backdropDim: 0.72,
  accent: "#ffd45c",
  accent2: "#ff9d4d",
  panel: "#0c1a31",
  panelAlpha: 0.82,
  text: "#f6f8ff",
  muted: "#9fb2cb",
  grid: true,
  showLockedCharacters: true,
  maskLockedNames: true,
  fontFamily: "",
  titleFontFamily: "",
  radius: 18
};
const EMPTY_ICON = {
  root: "M8 5v14l11-7z",
  chapter: "M5 4.5h11.5a2.5 2.5 0 0 1 2.5 2.5v12H7.5A2.5 2.5 0 0 0 5 21.5v-17Z M5 4.5A2.5 2.5 0 0 1 7.5 2H19v17",
  branch: "M6 4v5a4 4 0 0 0 4 4h4 M18 4v5a4 4 0 0 1-4 4 M12 13v7",
  ending: "M12 20.5s-7-4.4-7-9.5A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 3c0 5.1-7 9.5-7 9.5Z",
  event: "m12 2.8 2.6 6.1 6.6.5-5 4.3 1.5 6.4L12 16.8l-5.7 3.3 1.5-6.4-5-4.3 6.6-.5L12 2.8Z",
  lock: "M7 10V7a5 5 0 0 1 10 0v3 M5.5 10h13v10.5h-13z",
  key: "m14.5 7.5 6 6-2.5 2.5-2-2-2 2-2-2 2-2-2-2 2.5-2.5Z M13 9 4 18v2h2l9-9",
  check: "m5 12.5 4.5 4.5L19 7.5",
  arrow: "M12 4v16 M6 14l6 6 6-6",
  sparkle: "M12 2.5 13.6 9l6.4 3-6.4 3-1.6 6.5L10.4 15 4 12l6.4-3L12 2.5Z",
  eye: "M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"
};
const NODE_TYPE_LABEL = {
  root: "ROOT",
  chapter: "CHAPTER",
  branch: "CHOICE",
  ending: "ENDING",
  event: "EVENT"
};
function safeText(value) {
  if (value === null || value === void 0) return "";
  return String(value);
}
function normalizeChartType(chart) {
  if (chart && chart.id === "main") return "main";
  return chart && chart.type === "main" ? "main" : "character";
}
function normalizeSceneName(value) {
  return safeText(value).replace(/\\/g, "/").replace(/^\.?\//, "").replace(/^game\/scene\//, "").trim();
}
function nodeKey(chartId, nodeId) {
  return `${chartId}-${nodeId}`;
}
function isHexColor(value) {
  return /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(safeText(value).trim());
}
function withAlpha(color, alpha) {
  const value = safeText(color).trim();
  if (!value) return `rgba(12, 26, 49, ${alpha})`;
  if (isHexColor(value)) {
    let hex = value.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      hex = hex.slice(0, 3).split("").map((ch) => ch + ch).join("");
    }
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `color-mix(in srgb, ${value} ${Math.round(alpha * 100)}%, transparent)`;
}
function assetUrl(value) {
  const raw = safeText(value).trim();
  if (!raw) return "";
  if (/^(?:https?:|data:|blob:)/i.test(raw)) return raw;
  if (raw.startsWith("/") || raw.startsWith("./game/") || raw.startsWith("game/")) return raw;
  return `./game/${raw.replace(/^\.\/+/, "")}`;
}
function textWidth(text) {
  return Array.from(safeText(text)).reduce((sum, ch) => sum + (ch.charCodeAt(0) > 255 ? 31 : 17), 0);
}
function initialsOf(name) {
  const text = safeText(name).replace(/[（(].*?[）)]/g, "").trim();
  if (!text) return "?";
  const compact = text.replace(/\s+/g, "");
  return Array.from(compact).slice(0, 2).join("").toUpperCase();
}
function formatRouteSubtitle(chart) {
  if (!chart) return "";
  return normalizeChartType(chart) === "main" ? safeText(chart.subtitle || chart.name || chart.id) : safeText(chart.name || chart.subtitle || chart.id);
}
function formatRouteSub(chart) {
  if (!chart) return "";
  return normalizeChartType(chart) === "main" ? safeText(chart.name || "\u4E3B\u7EBF\u5267\u60C5") : safeText(chart.subtitle || "\u4E2A\u4EBA\u8DEF\u7EBF");
}
function chartIsUnlocked(chart, unlockedSet) {
  return chart.nodes.some((node) => unlockedSet.has(nodeKey(chart.id, node.id)));
}
function countUnlocked(chart, unlockedSet) {
  return chart.nodes.reduce((count, node) => count + (unlockedSet.has(nodeKey(chart.id, node.id)) ? 1 : 0), 0);
}
function sceneLabel(sceneName) {
  const normalized = normalizeSceneName(sceneName);
  return normalized || "\u672A\u7ED1\u5B9A\u573A\u666F";
}
function nodeLabel(node, showLockedLabel) {
  const label = safeText(node.data && node.data.label) || safeText(node.id);
  if (showLockedLabel) return label;
  return "\uFF1F\uFF1F\uFF1F";
}
function compareChartOrder(a, b) {
  const orderA = Number.isFinite(Number(a.order)) ? Number(a.order) : Number.MAX_SAFE_INTEGER;
  const orderB = Number.isFinite(Number(b.order)) ? Number(b.order) : Number.MAX_SAFE_INTEGER;
  return orderA - orderB;
}
function Icon({ name, size = 22, className = "", filled = false }) {
  const path = EMPTY_ICON[name] || EMPTY_ICON.event;
  return /* @__PURE__ */ React.createElement(
    "svg",
    {
      className: `YFlow_icon ${className}`,
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: filled ? "currentColor" : "none",
      stroke: "currentColor",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true"
    },
    /* @__PURE__ */ React.createElement("path", { d: path })
  );
}
function Avatar({ src, name, locked, accent, size = "card" }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);
  return /* @__PURE__ */ React.createElement(
    "div",
    {
      className: `YFlow_avatar YFlow_avatar-${size}${locked ? " is-locked" : ""}`,
      style: { "--avatar-accent": accent || "#ffd45c" }
    },
    src && !failed ? /* @__PURE__ */ React.createElement(
      "img",
      {
        className: "YFlow_avatarImage",
        src,
        alt: name ? `${name} \u5934\u50CF` : "\u89D2\u8272\u5934\u50CF",
        draggable: false,
        onError: () => setFailed(true)
      }
    ) : /* @__PURE__ */ React.createElement("div", { className: "YFlow_avatarFallback", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_avatarHair" }), /* @__PURE__ */ React.createElement("span", { className: "YFlow_avatarFace" }), /* @__PURE__ */ React.createElement("span", { className: "YFlow_avatarInitials" }, initialsOf(name))),
    locked ? /* @__PURE__ */ React.createElement("span", { className: "YFlow_avatarLock", "aria-label": "\u5C1A\u672A\u89E3\u9501" }, /* @__PURE__ */ React.createElement(Icon, { name: "lock", size: 28 })) : null
  );
}
function computeNodeWidth(node, unlocked, showLockedLabel) {
  if (!unlocked && !showLockedLabel) return NODE_MIN_WIDTH;
  const label = safeText(node.data && node.data.label) || safeText(node.id);
  const width = 142 + textWidth(label);
  return Math.max(NODE_MIN_WIDTH, Math.min(NODE_MAX_WIDTH, width));
}
function computeLayout(chart, unlockedSet, lockedNodeVisibility) {
  if (!chart) {
    return { nodes: [], edges: [], width: 0, height: 0, hiddenCount: 0 };
  }
  const allNodes = Array.isArray(chart.nodes) ? chart.nodes : [];
  const visibleNodes = lockedNodeVisibility === "none" ? allNodes.filter((node) => unlockedSet.has(nodeKey(chart.id, node.id))) : allNodes;
  const hiddenCount = allNodes.length - visibleNodes.length;
  if (visibleNodes.length === 0) {
    return { nodes: [], edges: [], width: 0, height: 0, hiddenCount };
  }
  const showLockedLabel = lockedNodeVisibility === "all";
  const nodeById = new Map(visibleNodes.map((node) => [node.id, node]));
  const validEdges = (Array.isArray(chart.edges) ? chart.edges : []).filter(
    (edge) => nodeById.has(edge.source) && nodeById.has(edge.target)
  );
  const incoming = new Map(visibleNodes.map((node) => [node.id, 0]));
  const adjacency = /* @__PURE__ */ new Map();
  const parents = /* @__PURE__ */ new Map();
  validEdges.forEach((edge) => {
    incoming.set(edge.target, (incoming.get(edge.target) || 0) + 1);
    if (!adjacency.has(edge.source)) adjacency.set(edge.source, []);
    adjacency.get(edge.source).push(edge);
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
    (adjacency.get(sourceId) || []).forEach((edge) => {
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
  const widthMap = new Map(
    visibleNodes.map((node) => [
      node.id,
      computeNodeWidth(node, unlockedSet.has(nodeKey(chart.id, node.id)), showLockedLabel)
    ])
  );
  const layerWidths = layers.map(
    (layer) => layer.reduce((sum, node) => sum + (widthMap.get(node.id) || NODE_MIN_WIDTH), 0) + (layer.length - 1) * NODE_GAP_X
  );
  const width = CANVAS_MARGIN_X * 2 + Math.max(NODE_MIN_WIDTH, ...layerWidths);
  const positioned = /* @__PURE__ */ new Map();
  layers.forEach((layer, levelIndex) => {
    const layerWidth = layerWidths[levelIndex];
    let cursor = (width - layerWidth) / 2;
    layer.forEach((node) => {
      const nodeWidth = widthMap.get(node.id) || NODE_MIN_WIDTH;
      const parentCenters = (parents.get(node.id) || []).map((parentId) => positioned.get(parentId)).filter(Boolean).map((parent) => parent.x + parent.width / 2);
      const x = layer.length === 1 && parentCenters.length > 0 ? parentCenters.reduce((sum, center) => sum + center, 0) / parentCenters.length - nodeWidth / 2 : cursor;
      positioned.set(node.id, {
        ...node,
        x,
        y: CANVAS_MARGIN_Y + levelIndex * LEVEL_GAP_Y,
        width: nodeWidth
      });
      cursor += nodeWidth + NODE_GAP_X;
    });
  });
  const layoutNodes = [...positioned.values()];
  const layoutEdges = validEdges.map((edge) => ({
    ...edge,
    sourceNode: positioned.get(edge.source),
    targetNode: positioned.get(edge.target)
  })).filter((edge) => edge.sourceNode && edge.targetNode);
  const height = CANVAS_MARGIN_Y * 2 + NODE_HEIGHT + (layers.length - 1) * LEVEL_GAP_Y;
  return { nodes: layoutNodes, edges: layoutEdges, width, height, hiddenCount };
}
function buildConnectors(edges, chartId, unlockedSet) {
  if (!edges.length) return [];
  const groups = /* @__PURE__ */ new Map();
  edges.forEach((edge) => {
    if (!groups.has(edge.source)) groups.set(edge.source, []);
    groups.get(edge.source).push(edge);
  });
  const segments = [];
  groups.forEach((groupEdges) => {
    const source = groupEdges[0].sourceNode;
    const sourceUnlocked = unlockedSet.has(nodeKey(chartId, source.id));
    const sx = source.x + source.width / 2;
    const sy = source.y + NODE_HEIGHT;
    if (groupEdges.length === 1) {
      const edge = groupEdges[0];
      const target = edge.targetNode;
      const tx = target.x + target.width / 2;
      const ty = target.y - CONNECTOR_GAP;
      const bendY = sy + Math.max(46, Math.min(90, (ty - sy) / 2));
      const d = Math.abs(tx - sx) < 1 ? `M ${sx} ${sy} V ${ty}` : ty > sy ? `M ${sx} ${sy} V ${bendY} H ${tx} V ${ty}` : `M ${sx} ${sy} C ${sx} ${sy + 60}, ${tx} ${ty - 60}, ${tx} ${ty}`;
      segments.push({
        id: edge.id,
        d,
        unlocked: sourceUnlocked && unlockedSet.has(nodeKey(chartId, edge.target)),
        arrow: true,
        arrowUnlocked: sourceUnlocked && unlockedSet.has(nodeKey(chartId, edge.target))
      });
      return;
    }
    const targetXs = groupEdges.map((edge) => edge.targetNode.x + edge.targetNode.width / 2);
    const targetY = Math.min(...groupEdges.map((edge) => edge.targetNode.y)) - CONNECTOR_GAP;
    const busY = sy + Math.max(40, Math.min(120, (targetY - sy) / 2));
    const hasUnlockedTarget = groupEdges.some((edge) => unlockedSet.has(nodeKey(chartId, edge.target)));
    segments.push({
      id: `${source.id}-trunk`,
      d: `M ${sx} ${sy} V ${busY}`,
      unlocked: sourceUnlocked && hasUnlockedTarget,
      arrow: false
    });
    segments.push({
      id: `${source.id}-bus`,
      d: `M ${Math.min(...targetXs)} ${busY} H ${Math.max(...targetXs)}`,
      unlocked: sourceUnlocked && hasUnlockedTarget,
      arrow: false
    });
    groupEdges.forEach((edge) => {
      const target = edge.targetNode;
      const tx = target.x + target.width / 2;
      const ty = target.y - CONNECTOR_GAP;
      const unlocked = sourceUnlocked && unlockedSet.has(nodeKey(chartId, edge.target));
      segments.push({
        id: edge.id,
        d: `M ${tx} ${busY} V ${ty}`,
        unlocked,
        arrow: true,
        arrowUnlocked: unlocked
      });
    });
  });
  return segments;
}
function ProgressRing({ value, total, accent, label }) {
  const safeTotal = Math.max(1, total || 0);
  const percent = Math.max(0, Math.min(1, (value || 0) / safeTotal));
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * percent;
  return /* @__PURE__ */ React.createElement("div", { className: "YFlow_ring", style: { "--ring-accent": accent || "#ffd45c" }, "aria-label": label || "\u8FDB\u5EA6" }, /* @__PURE__ */ React.createElement("svg", { width: "152", height: "152", viewBox: "0 0 152 152" }, /* @__PURE__ */ React.createElement("circle", { cx: "76", cy: "76", r: radius, fill: "none", stroke: "rgba(255,255,255,0.10)", strokeWidth: "9" }), /* @__PURE__ */ React.createElement(
    "circle",
    {
      cx: "76",
      cy: "76",
      r: radius,
      fill: "none",
      stroke: "url(#yf-ring-gradient)",
      strokeWidth: "9",
      strokeLinecap: "round",
      strokeDasharray: `${dash} ${circumference - dash}`,
      transform: "rotate(-90 76 76)"
    }
  ), /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement("linearGradient", { id: "yf-ring-gradient", x1: "0%", y1: "0%", x2: "100%", y2: "100%" }, /* @__PURE__ */ React.createElement("stop", { offset: "0%", stopColor: accent || "#ffd45c" }), /* @__PURE__ */ React.createElement("stop", { offset: "100%", stopColor: "#ff9d4d" })))), /* @__PURE__ */ React.createElement("div", { className: "YFlow_ringText" }, /* @__PURE__ */ React.createElement("strong", null, value || 0), /* @__PURE__ */ React.createElement("span", null, "/ ", total || 0)));
}
function FlowchartYususoftScreen(props) {
  const {
    visible,
    flowcharts = [],
    unlockedNodeKeys = [],
    lockedNodeVisibility = "node",
    onJumpToNode,
    t,
    playSe
  } = props;
  const { rootProps } = useScreenParts("flowchart", PARTS, DEFAULT_CSS);
  const [rawCharts, setRawCharts] = useState([]);
  const [appearance, setAppearance] = useState(DEFAULT_APPEARANCE);
  const [customCss, setCustomCss] = useState("");
  const [activeId, setActiveId] = useState("");
  const [hoveredNode, setHoveredNode] = useState(null);
  const [toast, setToast] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [shakingId, setShakingId] = useState("");
  const toastTimerRef = useRef(null);
  const shakeTimerRef = useRef(null);
  const scrollRef = useRef(null);
  const dragStateRef = useRef({ moved: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 });
  const blockClickRef = useRef(false);
  const unlockedSet = useMemo(() => new Set(unlockedNodeKeys), [unlockedNodeKeys]);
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
      if (normalizeChartType(a) === "main" && normalizeChartType(b) !== "main") return -1;
      if (normalizeChartType(b) === "main" && normalizeChartType(a) !== "main") return 1;
      return compareChartOrder(a, b);
    });
  }, [rawCharts, flowcharts]);
  const mainChart = allCharts.find((chart) => normalizeChartType(chart) === "main") || allCharts[0] || null;
  const characterCharts = allCharts.filter((chart) => normalizeChartType(chart) === "character");
  const activeChart = allCharts.find((chart) => chart.id === activeId) || mainChart || null;
  useEffect(() => {
    if (!allCharts.length) {
      setActiveId("");
      return;
    }
    if (!activeId || !allCharts.some((chart) => chart.id === activeId)) {
      const fallback = mainChart || allCharts[0];
      setActiveId(fallback ? fallback.id : "");
    }
  }, [allCharts, activeId, mainChart]);
  useEffect(() => {
    if (!activeChart) return;
    if (normalizeChartType(activeChart) !== "main" && !chartIsUnlocked(activeChart, unlockedSet)) {
      const fallback = mainChart || allCharts[0];
      if (fallback) setActiveId(fallback.id);
    }
  }, [activeChart, allCharts, mainChart, unlockedSet]);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
      scrollRef.current.scrollLeft = 0;
    }
    setHoveredNode(null);
  }, [activeId]);
  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(""), 2600);
  }, []);
  const queueShake = useCallback((id) => {
    setShakingId(id);
    if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = window.setTimeout(() => setShakingId(""), 460);
  }, []);
  const lockedVisibility = ["all", "node", "none"].includes(lockedNodeVisibility) ? lockedNodeVisibility : "node";
  const layout = useMemo(
    () => computeLayout(activeChart, unlockedSet, lockedVisibility),
    [activeChart, lockedVisibility, unlockedSet]
  );
  const connectors = useMemo(
    () => buildConnectors(layout.edges, activeChart ? activeChart.id : "", unlockedSet),
    [layout.edges, activeChart, unlockedSet]
  );
  const activeAccent = activeChart ? activeChart.accent || activeChart.color || ROUTE_PALETTE[allCharts.indexOf(activeChart) % ROUTE_PALETTE.length] || appearance.accent : appearance.accent;
  const activeUnlockedCount = activeChart ? countUnlocked(activeChart, unlockedSet) : 0;
  const activeTotal = activeChart ? activeChart.nodes.length : 0;
  const activeKeyTotal = activeChart ? activeChart.nodes.filter((node) => node.data && node.data.key).length : 0;
  const activeKeyUnlocked = activeChart ? activeChart.nodes.filter(
    (node) => node.data && node.data.key && unlockedSet.has(nodeKey(activeChart.id, node.id))
  ).length : 0;
  const rootStyle = useMemo(
    () => ({
      "--yf-accent": appearance.accent || DEFAULT_APPEARANCE.accent,
      "--yf-accent-2": appearance.accent2 || DEFAULT_APPEARANCE.accent2,
      "--yf-route-accent": activeAccent,
      "--yf-panel": withAlpha(appearance.panel, Number(appearance.panelAlpha ?? 0.82)),
      "--yf-panel-solid": appearance.panel || DEFAULT_APPEARANCE.panel,
      "--yf-panel-soft": withAlpha(appearance.panel, Number(appearance.panelAlpha ?? 0.82) * 0.62),
      "--yf-text": appearance.text || DEFAULT_APPEARANCE.text,
      "--yf-muted": appearance.muted || DEFAULT_APPEARANCE.muted,
      "--yf-radius": `${Number(appearance.radius ?? 18)}px`,
      "--yf-node-radius": `${Number(appearance.radius ?? 18) * 0.72}px`,
      "--yf-font": appearance.fontFamily || '"WebgalUI", "Microsoft YaHei", sans-serif',
      "--yf-title-font": appearance.titleFontFamily || '"\u601D\u6E90\u5B8B\u4F53", "SimSun", serif'
    }),
    [activeAccent, appearance]
  );
  const backdropStyle = useMemo(() => {
    const image = assetUrl(appearance.backdrop);
    const dim = Math.max(0, Math.min(0.94, Number(appearance.backdropDim ?? 0.72)));
    const gradient = `linear-gradient(180deg, rgba(4, 10, 22, ${Math.min(0.96, dim + 0.1)}) 0%, rgba(4, 10, 22, ${dim}) 48%, rgba(4, 10, 22, ${Math.min(0.97, dim + 0.1)}) 100%)`;
    if (image) {
      return { backgroundImage: `${gradient}, url("${image}")` };
    }
    return {};
  }, [appearance.backdrop, appearance.backdropDim]);
  const handleNodeClick = (node) => {
    if (blockClickRef.current) {
      blockClickRef.current = false;
      return;
    }
    if (!activeChart) return;
    const unlocked = unlockedSet.has(nodeKey(activeChart.id, node.id));
    if (!unlocked) {
      queueShake(`node-${node.id}`);
      showToast("\u8FD9\u6BB5\u5267\u60C5\u5C1A\u672A\u89E3\u9501\uFF0C\u7EE7\u7EED\u6E38\u73A9\u540E\u518D\u56DE\u6765\u770B\u770B\u5427\u3002");
      return;
    }
    if (typeof playSe.click === "function") playSe.click();
    onJumpToNode(activeChart.id, node.id);
  };
  const selectRoute = (chart) => {
    if (!chart) return;
    if (normalizeChartType(chart) !== "main" && !chartIsUnlocked(chart, unlockedSet)) {
      queueShake(chart.id);
      showToast(
        appearance.maskLockedNames ? "\u8FD8\u6CA1\u6709\u8FDB\u5165\u8FC7\u8FD9\u6761\u4E2A\u4EBA\u7EBF\u3002\u63A8\u8FDB\u5230\u5979\u7684\u5267\u60C5\u540E\u5373\u53EF\u89E3\u9501\u3002" : `\u300C${formatRouteSubtitle(chart)}\u300D\u5C1A\u672A\u89E3\u9501\uFF0C\u63A8\u8FDB\u5230\u5979\u7684\u5267\u60C5\u540E\u5373\u53EF\u67E5\u770B\u3002`
      );
      return;
    }
    if (activeChart && activeChart.id === chart.id) return;
    if (typeof playSe.switch === "function") playSe.switch();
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
  const hovered = useMemo(() => {
    if (!hoveredNode || !activeChart || hoveredNode.chartId !== activeChart.id) return null;
    return layout.nodes.find((node) => node.id === hoveredNode.nodeId) || null;
  }, [activeChart, hoveredNode, layout.nodes]);
  if (!visible) return null;
  if (!anyUnlocked) {
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        ...rootProps,
        className: `${rootProps.className} YFlow_screen YFlow_backdrop ${appearance.grid ? "has-grid" : ""}`,
        style: rootStyle
      },
      customCss ? /* @__PURE__ */ React.createElement("style", null, customCss) : null,
      /* @__PURE__ */ React.createElement("div", { className: "YFlow_bgImage", style: backdropStyle }),
      /* @__PURE__ */ React.createElement("div", { className: "YFlow_aurora YFlow_auroraOne" }),
      /* @__PURE__ */ React.createElement("div", { className: "YFlow_aurora YFlow_auroraTwo" }),
      /* @__PURE__ */ React.createElement("div", { className: "YFlow_header" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_brand" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_brandMark" }, /* @__PURE__ */ React.createElement(Icon, { name: "branch", size: 38 })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "YFlow_brandTitle" }, safeText(appearance.title) || DEFAULT_APPEARANCE.title), /* @__PURE__ */ React.createElement("div", { className: "YFlow_brandSub" }, safeText(appearance.brand) || DEFAULT_APPEARANCE.brand))), /* @__PURE__ */ React.createElement("div", { className: "YFlow_headerMeta" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_headerPill" }, /* @__PURE__ */ React.createElement("i", { className: "YFlow_dot" }), "MEMORY LOG"))),
      /* @__PURE__ */ React.createElement("div", { className: "YFlow_lockedStage" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_lockedCard" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_lockedHalo" }, /* @__PURE__ */ React.createElement(Icon, { name: "sparkle", size: 64 })), /* @__PURE__ */ React.createElement("div", { className: "YFlow_lockedEyebrow" }, "UNKNOWN MEMORY"), /* @__PURE__ */ React.createElement("div", { className: "YFlow_lockedTitle" }, "\u6545\u4E8B\u5C1A\u672A\u542F\u7A0B"), /* @__PURE__ */ React.createElement("div", { className: "YFlow_lockedText" }, "\u5F53\u7B2C\u4E00\u6BB5\u5267\u60C5\u88AB\u70B9\u4EAE\uFF0C\u6D41\u7A0B\u56FE\u4F1A\u5728\u8FD9\u91CC\u8BB0\u5F55\u4F60\u7684\u8DB3\u8FF9\u3002", /* @__PURE__ */ React.createElement("br", null), "\u6BCF\u4E00\u7AE0\u3001\u6BCF\u4E00\u4E2A\u91CD\u8981\u9009\u62E9\uFF0C\u90FD\u4F1A\u6210\u4E3A\u53EF\u4EE5\u56DE\u53BB\u7684\u300C\u8BB0\u5FC6\u300D\u3002"), /* @__PURE__ */ React.createElement("div", { className: "YFlow_lockedRule" }), /* @__PURE__ */ React.createElement("div", { className: "YFlow_lockedHint" }, /* @__PURE__ */ React.createElement(Icon, { name: "lock", size: 22 }), "\u4ECE\u4E3B\u7EBF\u7B2C\u4E00\u7AE0\u5F00\u59CB\uFF0C\u70B9\u4EAE\u5C5E\u4E8E\u4F60\u7684\u6545\u4E8B\u5427")))
    );
  }
  const renderRouteCard = (chart, index, isMain) => {
    const locked = !isMain && !chartIsUnlocked(chart, unlockedSet);
    const count = countUnlocked(chart, unlockedSet);
    const total = chart.nodes.length;
    const accent = chart.accent || chart.color || ROUTE_PALETTE[index % ROUTE_PALETTE.length];
    const cardName = locked && appearance.maskLockedNames ? "\uFF1F\uFF1F\uFF1F" : formatRouteSubtitle(chart);
    const subName = locked && appearance.maskLockedNames ? "\u5C1A\u672A\u89E3\u9501\u7684\u4E2A\u4EBA\u7EBF" : formatRouteSub(chart);
    const cardActive = activeChart && activeChart.id === chart.id;
    const percent = total > 0 ? Math.max(0, Math.min(100, count / total * 100)) : 0;
    return /* @__PURE__ */ React.createElement(
      "button",
      {
        key: chart.id,
        type: "button",
        className: `YFlow_routeCard${cardActive ? " is-active" : ""}${locked ? " is-locked" : ""}${shakingId === chart.id ? " is-shaking" : ""}${isMain ? " is-main" : ""}`,
        style: { "--route-accent": accent, animationDelay: `${Math.min(index, 8) * 55}ms` },
        onClick: () => selectRoute(chart),
        onMouseEnter: locked ? void 0 : playSe.enter,
        "aria-disabled": locked || void 0,
        "aria-pressed": cardActive,
        title: locked ? "\u63A8\u8FDB\u5230\u5979\u7684\u5267\u60C5\u540E\u89E3\u9501" : `\u67E5\u770B\u300C${formatRouteSubtitle(chart)}\u300D\u7684\u5267\u60C5\u8DEF\u7EBF`
      },
      /* @__PURE__ */ React.createElement(
        Avatar,
        {
          src: assetUrl(chart.avatar || chart.data && chart.data.avatar),
          name: formatRouteSubtitle(chart),
          locked,
          accent,
          size: "card"
        }
      ),
      /* @__PURE__ */ React.createElement("span", { className: "YFlow_routeInfo" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_routeKicker" }, isMain ? "MAIN STORY" : locked ? "LOCKED ROUTE" : "CHARACTER ROUTE", !locked && total > 0 ? /* @__PURE__ */ React.createElement("span", { className: "YFlow_routeCount" }, count, "/", total) : null), /* @__PURE__ */ React.createElement("span", { className: "YFlow_routeName" }, cardName), /* @__PURE__ */ React.createElement("span", { className: "YFlow_routeSub" }, subName), /* @__PURE__ */ React.createElement("span", { className: "YFlow_routeBar", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("i", { style: { width: `${percent}%` } }))),
      /* @__PURE__ */ React.createElement("span", { className: "YFlow_routeArrow", "aria-hidden": "true" }, locked ? /* @__PURE__ */ React.createElement(Icon, { name: "lock", size: 24 }) : cardActive ? /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 24 }) : /* @__PURE__ */ React.createElement(Icon, { name: "arrow", size: 22 }))
    );
  };
  const nodeType = (node) => node.type && NODE_TYPE_LABEL[node.type] ? node.type : node.data && node.data.isRoot ? "root" : "chapter";
  return /* @__PURE__ */ React.createElement(
    "div",
    {
      ...rootProps,
      className: `${rootProps.className} YFlow_screen YFlow_backdrop${appearance.grid ? " has-grid" : ""}${isDragging ? " is-dragging" : ""}`,
      style: rootStyle
    },
    customCss ? /* @__PURE__ */ React.createElement("style", null, customCss) : null,
    /* @__PURE__ */ React.createElement("div", { className: "YFlow_bgImage", style: backdropStyle }),
    /* @__PURE__ */ React.createElement("div", { className: "YFlow_aurora YFlow_auroraOne" }),
    /* @__PURE__ */ React.createElement("div", { className: "YFlow_aurora YFlow_auroraTwo" }),
    /* @__PURE__ */ React.createElement("div", { className: "YFlow_header" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_brand" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_brandMark" }, /* @__PURE__ */ React.createElement(Icon, { name: "branch", size: 38 })), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "YFlow_brandTitle" }, safeText(appearance.title) || DEFAULT_APPEARANCE.title), /* @__PURE__ */ React.createElement("div", { className: "YFlow_brandSub" }, safeText(appearance.brand) || DEFAULT_APPEARANCE.brand))), /* @__PURE__ */ React.createElement("div", { className: "YFlow_headerCenter" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_headerLine" }), /* @__PURE__ */ React.createElement("span", { className: "YFlow_headerSub" }, safeText(appearance.subtitle) || DEFAULT_APPEARANCE.subtitle), /* @__PURE__ */ React.createElement("span", { className: "YFlow_headerLine" })), /* @__PURE__ */ React.createElement("div", { className: "YFlow_headerMeta" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_headerPill" }, /* @__PURE__ */ React.createElement("i", { className: "YFlow_dot" }), "\u81EA\u52A8\u8BB0\u5F55\u4E2D"), /* @__PURE__ */ React.createElement("span", { className: "YFlow_headerPill YFlow_headerPill--quiet" }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 18 }), unlockedNodeKeys.length, " \u4E2A\u8BB0\u5FC6\u70B9"))),
    /* @__PURE__ */ React.createElement("div", { className: "YFlow_body" }, /* @__PURE__ */ React.createElement("aside", { className: "YFlow_detailPanel" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_panelGlow" }), /* @__PURE__ */ React.createElement("div", { className: "YFlow_detailKicker" }, /* @__PURE__ */ React.createElement("span", null, hovered ? "NODE RECORD" : "ROUTE OVERVIEW"), /* @__PURE__ */ React.createElement("span", { className: "YFlow_detailKickerLine" })), hovered ? /* @__PURE__ */ React.createElement("div", { className: "YFlow_nodeDetail" }, /* @__PURE__ */ React.createElement(
      "div",
      {
        className: `YFlow_detailIcon YFlow_type--${nodeType(hovered)}${unlockedSet.has(nodeKey(activeChart.id, hovered.id)) ? "" : " is-locked"}`
      },
      /* @__PURE__ */ React.createElement(
        Icon,
        {
          name: unlockedSet.has(nodeKey(activeChart.id, hovered.id)) ? nodeType(hovered) : "lock",
          size: 34
        }
      )
    ), /* @__PURE__ */ React.createElement("div", { className: "YFlow_detailBadges" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_badge YFlow_badge--type" }, NODE_TYPE_LABEL[nodeType(hovered)] || "NODE"), hovered.data && hovered.data.key ? /* @__PURE__ */ React.createElement("span", { className: "YFlow_badge YFlow_badge--key" }, /* @__PURE__ */ React.createElement(Icon, { name: "key", size: 17 }), "\u5173\u952E\u9009\u62E9") : null, unlockedSet.has(nodeKey(activeChart.id, hovered.id)) ? /* @__PURE__ */ React.createElement("span", { className: "YFlow_badge YFlow_badge--unlocked" }, /* @__PURE__ */ React.createElement(Icon, { name: "check", size: 16 }), "\u5DF2\u89E3\u9501") : /* @__PURE__ */ React.createElement("span", { className: "YFlow_badge YFlow_badge--locked" }, /* @__PURE__ */ React.createElement(Icon, { name: "lock", size: 16 }), "\u672A\u89E3\u9501")), /* @__PURE__ */ React.createElement("h2", { className: "YFlow_detailTitle" }, unlockedSet.has(nodeKey(activeChart.id, hovered.id)) || lockedVisibility === "all" ? safeText(hovered.data && hovered.data.label) || hovered.id : "\uFF1F\uFF1F\uFF1F"), /* @__PURE__ */ React.createElement("div", { className: "YFlow_detailScene" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_detailSceneLabel" }, "SCENE"), /* @__PURE__ */ React.createElement("span", null, sceneLabel(hovered.data && hovered.data.sceneName))), /* @__PURE__ */ React.createElement("p", { className: "YFlow_detailDesc" }, safeText(hovered.data && hovered.data.summary) || (unlockedSet.has(nodeKey(activeChart.id, hovered.id)) ? "\u8FD9\u6BB5\u8BB0\u5FC6\u5DF2\u7ECF\u88AB\u8BB0\u5F55\u3002\u70B9\u51FB\u753B\u5E03\u4E2D\u7684\u8282\u70B9\u5373\u53EF\u56DE\u5230\u5F53\u65F6\u7684\u8FDB\u5EA6\u3002" : "\u7EE7\u7EED\u63A8\u8FDB\u5267\u60C5\uFF0C\u70B9\u4EAE\u8FD9\u6BB5\u672A\u77E5\u7684\u8BB0\u5FC6\u3002")), hovered.data && hovered.data.key ? /* @__PURE__ */ React.createElement("div", { className: "YFlow_keyNote" }, /* @__PURE__ */ React.createElement(Icon, { name: "sparkle", size: 22 }), "\u8FD9\u662F\u4E00\u4E2A\u5173\u952E\u9009\u62E9\u70B9\uFF0C\u89E3\u9501\u540E\u4F1A\u7559\u4E0B\u53EF\u56DE\u6EAF\u7684\u8BB0\u5FC6\u951A\u70B9\u3002") : null, /* @__PURE__ */ React.createElement("div", { className: "YFlow_detailJumpHint" }, unlockedSet.has(nodeKey(activeChart.id, hovered.id)) ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "YFlow_mouseGlyph" }, /* @__PURE__ */ React.createElement(Icon, { name: "arrow", size: 20 })), "\u70B9\u51FB\u8282\u70B9\uFF0C\u56DE\u5230\u8FD9\u4E00\u523B") : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Icon, { name: "lock", size: 20 }), "\u89E3\u9501\u540E\u53EF\u4EE5\u56DE\u5230\u8FD9\u4E00\u523B"))) : /* @__PURE__ */ React.createElement("div", { className: "YFlow_routeOverview" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_overviewTop" }, /* @__PURE__ */ React.createElement(ProgressRing, { value: activeUnlockedCount, total: activeTotal, accent: activeAccent }), /* @__PURE__ */ React.createElement("div", { className: "YFlow_overviewNumbers" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_overviewPercent" }, activeTotal > 0 ? Math.round(activeUnlockedCount / activeTotal * 100) : 0, /* @__PURE__ */ React.createElement("small", null, "%")), /* @__PURE__ */ React.createElement("div", { className: "YFlow_overviewCap" }, "MEMORY RECORDED"))), /* @__PURE__ */ React.createElement("h2", { className: "YFlow_routeTitle" }, formatRouteSubtitle(activeChart)), /* @__PURE__ */ React.createElement("div", { className: "YFlow_routeChipRow" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_badge YFlow_badge--type" }, normalizeChartType(activeChart) === "main" ? "\u4E3B\u7EBF\u5267\u60C5" : "\u4E2A\u4EBA\u8DEF\u7EBF"), /* @__PURE__ */ React.createElement("span", { className: "YFlow_badge YFlow_badge--quiet" }, /* @__PURE__ */ React.createElement(Icon, { name: "chapter", size: 16 }), activeUnlockedCount, "/", activeTotal, " \u8282\u70B9")), /* @__PURE__ */ React.createElement("p", { className: "YFlow_routeDescription" }, safeText(activeChart.description) || "\u6CBF\u7740\u5267\u60C5\u63A8\u8FDB\uFF0C\u6D41\u7A0B\u56FE\u4F1A\u8BB0\u5F55\u4F60\u8D70\u8FC7\u7684\u6BCF\u4E00\u6B65\u3002\u90A3\u4E9B\u88AB\u70B9\u4EAE\u7684\u7AE0\u8282\u4E0E\u9009\u62E9\uFF0C\u968F\u65F6\u90FD\u53EF\u4EE5\u56DE\u6765\u3002"), /* @__PURE__ */ React.createElement("div", { className: "YFlow_statGrid" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_statCard" }, /* @__PURE__ */ React.createElement(Icon, { name: "chapter", size: 28 }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, activeUnlockedCount), /* @__PURE__ */ React.createElement("span", null, "\u5DF2\u8BB0\u5F55\u7AE0\u8282"))), /* @__PURE__ */ React.createElement("div", { className: "YFlow_statCard" }, /* @__PURE__ */ React.createElement(Icon, { name: "key", size: 28 }), /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("strong", null, activeKeyUnlocked, /* @__PURE__ */ React.createElement("small", null, "/", activeKeyTotal)), /* @__PURE__ */ React.createElement("span", null, "\u5173\u952E\u9009\u62E9")))), /* @__PURE__ */ React.createElement("div", { className: "YFlow_legend" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_legendItem" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_legendNode is-unlocked" }), "\u5DF2\u89E3\u9501"), /* @__PURE__ */ React.createElement("div", { className: "YFlow_legendItem" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_legendNode is-locked" }), "\u672A\u89E3\u9501"), /* @__PURE__ */ React.createElement("div", { className: "YFlow_legendItem" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_legendNode is-key" }, /* @__PURE__ */ React.createElement(Icon, { name: "key", size: 14 })), "\u5173\u952E\u9009\u62E9")), /* @__PURE__ */ React.createElement("div", { className: "YFlow_overviewHint" }, /* @__PURE__ */ React.createElement(Icon, { name: "eye", size: 21 }), "\u60AC\u505C\u8282\u70B9\u67E5\u770B\u8BB0\u5F55\uFF0C\u70B9\u51FB\u5DF2\u89E3\u9501\u8282\u70B9\u53EF\u56DE\u5230\u8BE5\u8FDB\u5EA6"))), /* @__PURE__ */ React.createElement("section", { className: "YFlow_mapArea" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_mapTop" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_mapTitle" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_mapAccent" }), /* @__PURE__ */ React.createElement("span", null, formatRouteSubtitle(activeChart)), /* @__PURE__ */ React.createElement("span", { className: "YFlow_mapKind" }, normalizeChartType(activeChart) === "main" ? "MAIN ROUTE" : "ROUTE")), /* @__PURE__ */ React.createElement("div", { className: "YFlow_mapTools" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_mapToolHint" }, /* @__PURE__ */ React.createElement(Icon, { name: "sparkle", size: 18 }), "\u62D6\u52A8\u7A7A\u767D\u5904\u6D4F\u89C8 \xB7 \u70B9\u51FB\u8282\u70B9\u56DE\u6EAF"), /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        className: "YFlow_iconButton",
        onClick: () => {
          if (scrollRef.current) {
            scrollRef.current.scrollTop = 0;
            scrollRef.current.scrollLeft = 0;
          }
        },
        title: "\u56DE\u5230\u6D41\u7A0B\u56FE\u9876\u90E8",
        "aria-label": "\u56DE\u5230\u6D41\u7A0B\u56FE\u9876\u90E8"
      },
      /* @__PURE__ */ React.createElement(Icon, { name: "arrow", size: 20, className: "YFlow_arrowUp" })
    ))), /* @__PURE__ */ React.createElement(
      "div",
      {
        className: `YFlow_canvas${isDragging ? " is-dragging" : ""}`,
        onMouseDown: onCanvasMouseDown,
        ref: scrollRef
      },
      layout.nodes.length === 0 ? /* @__PURE__ */ React.createElement("div", { className: "YFlow_mapEmpty" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_mapEmptyIcon" }, /* @__PURE__ */ React.createElement(Icon, { name: "lock", size: 48 })), /* @__PURE__ */ React.createElement("div", { className: "YFlow_mapEmptyTitle" }, "\u6682\u65E0\u5DF2\u89E3\u9501\u7684\u8282\u70B9"), /* @__PURE__ */ React.createElement("div", { className: "YFlow_mapEmptyText" }, lockedVisibility === "none" ? "\u7EE7\u7EED\u63A8\u8FDB\u5F53\u524D\u8DEF\u7EBF\uFF0C\u5DF2\u89E3\u9501\u7684\u7AE0\u8282\u4F1A\u9010\u4E00\u4EAE\u8D77\u3002" : "\u8FD9\u6761\u8DEF\u7EBF\u8FD8\u6CA1\u6709\u88AB\u70B9\u4EAE\u3002\u7EE7\u7EED\u6E38\u73A9\uFF0C\u6545\u4E8B\u4F1A\u5728\u8FD9\u91CC\u7559\u4E0B\u75D5\u8FF9\u3002")) : /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "YFlow_chartCanvas",
          style: { width: `${layout.width}px`, height: `${layout.height}px` }
        },
        /* @__PURE__ */ React.createElement(
          "svg",
          {
            className: "YFlow_edges",
            width: layout.width,
            height: layout.height,
            viewBox: `0 0 ${layout.width} ${layout.height}`,
            "aria-hidden": "true"
          },
          /* @__PURE__ */ React.createElement("defs", null, /* @__PURE__ */ React.createElement("filter", { id: "yf-line-glow", x: "-20%", y: "-40%", width: "140%", height: "180%" }, /* @__PURE__ */ React.createElement("feGaussianBlur", { stdDeviation: "4", result: "blur" }), /* @__PURE__ */ React.createElement("feMerge", null, /* @__PURE__ */ React.createElement("feMergeNode", { in: "blur" }), /* @__PURE__ */ React.createElement("feMergeNode", { in: "SourceGraphic" }))), /* @__PURE__ */ React.createElement(
            "marker",
            {
              id: "yf-arrow-on",
              viewBox: "0 0 10 10",
              refX: "8",
              refY: "5",
              markerWidth: "5",
              markerHeight: "5",
              orient: "auto-start-reverse"
            },
            /* @__PURE__ */ React.createElement("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "var(--yf-route-accent)" })
          ), /* @__PURE__ */ React.createElement(
            "marker",
            {
              id: "yf-arrow-off",
              viewBox: "0 0 10 10",
              refX: "8",
              refY: "5",
              markerWidth: "5",
              markerHeight: "5",
              orient: "auto-start-reverse"
            },
            /* @__PURE__ */ React.createElement("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "rgba(162, 181, 208, 0.45)" })
          )),
          connectors.map((segment) => /* @__PURE__ */ React.createElement(
            "path",
            {
              key: segment.id,
              d: segment.d,
              className: `YFlow_edge${segment.unlocked ? " is-unlocked" : ""}`,
              markerEnd: segment.arrow ? `url(#${segment.arrowUnlocked ? "yf-arrow-on" : "yf-arrow-off"})` : void 0
            }
          ))
        ),
        layout.nodes.map((node) => {
          const unlocked = unlockedSet.has(nodeKey(activeChart.id, node.id));
          const type = nodeType(node);
          const keyNode = Boolean(node.data && node.data.key);
          const label = unlocked || lockedVisibility === "all" ? nodeLabel(node, true) : "\uFF1F\uFF1F\uFF1F";
          const isHovered = hovered && hovered.id === node.id;
          const summary = safeText(node.data && node.data.summary);
          return /* @__PURE__ */ React.createElement(
            "button",
            {
              key: node.id,
              type: "button",
              className: `YFlow_node YFlow_type--${type}${unlocked ? " is-unlocked" : " is-locked"}${keyNode ? " is-key" : ""}${isHovered ? " is-hovered" : ""}${shakingId === `node-${node.id}` ? " is-shaking" : ""}`,
              style: {
                left: `${node.x}px`,
                top: `${node.y}px`,
                width: `${node.width}px`,
                height: `${NODE_HEIGHT}px`
              },
              onClick: () => handleNodeClick(node),
              onMouseEnter: () => {
                if (playSe.enter && unlocked) playSe.enter();
                setHoveredNode({ chartId: activeChart.id, nodeId: node.id });
              },
              onMouseLeave: () => {
                setHoveredNode(
                  (current) => current && current.nodeId === node.id && current.chartId === activeChart.id ? null : current
                );
              },
              onFocus: () => setHoveredNode({ chartId: activeChart.id, nodeId: node.id }),
              onBlur: () => setHoveredNode(null),
              "aria-label": `${label}${unlocked ? "\uFF0C\u70B9\u51FB\u56DE\u5230\u6B64\u8FDB\u5EA6" : "\uFF0C\u5C1A\u672A\u89E3\u9501"}`,
              "aria-disabled": !unlocked || void 0,
              title: summary ? `${label}
${summary}` : label
            },
            /* @__PURE__ */ React.createElement("span", { className: "YFlow_nodeRail", "aria-hidden": "true" }),
            /* @__PURE__ */ React.createElement("span", { className: "YFlow_nodeIcon" }, /* @__PURE__ */ React.createElement(Icon, { name: unlocked ? type : "lock", size: 30, filled: type === "ending" && unlocked })),
            /* @__PURE__ */ React.createElement("span", { className: "YFlow_nodeContent" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_nodeMeta" }, /* @__PURE__ */ React.createElement("span", { className: "YFlow_nodeType" }, NODE_TYPE_LABEL[type] || "NODE"), keyNode ? /* @__PURE__ */ React.createElement("span", { className: "YFlow_nodeKey" }, /* @__PURE__ */ React.createElement(Icon, { name: "key", size: 14 }), "\u5173\u952E\u9009\u62E9") : null, unlocked ? /* @__PURE__ */ React.createElement("span", { className: "YFlow_nodeUnlockedDot", title: "\u5DF2\u89E3\u9501" }) : /* @__PURE__ */ React.createElement("span", { className: "YFlow_nodeLockedTag" }, /* @__PURE__ */ React.createElement(Icon, { name: "lock", size: 13 }), "\u672A\u89E3\u9501")), /* @__PURE__ */ React.createElement("span", { className: "YFlow_nodeLabel" }, label), /* @__PURE__ */ React.createElement("span", { className: "YFlow_nodeScene" }, unlocked || lockedVisibility === "all" ? sceneLabel(node.data && node.data.sceneName) : "\u672A\u77E5\u7684\u8BB0\u5FC6")),
            /* @__PURE__ */ React.createElement("span", { className: "YFlow_nodeArrow", "aria-hidden": "true" }, unlocked ? /* @__PURE__ */ React.createElement(Icon, { name: "arrow", size: 22 }) : null)
          );
        })
      )
    )), /* @__PURE__ */ React.createElement("aside", { className: "YFlow_routeRail" }, /* @__PURE__ */ React.createElement("div", { className: "YFlow_railHeader" }, /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "YFlow_railKicker" }, "ROUTE COLLECTION"), /* @__PURE__ */ React.createElement("div", { className: "YFlow_railTitle" }, "\u5267\u60C5\u8DEF\u7EBF")), /* @__PURE__ */ React.createElement("div", { className: "YFlow_railCount" }, unlockedNodeKeys.length, /* @__PURE__ */ React.createElement("small", null, " \u8BB0\u5FC6"))), /* @__PURE__ */ React.createElement("div", { className: "YFlow_routeList" }, mainChart ? renderRouteCard(mainChart, 0, true) : null, characterCharts.length > 0 ? /* @__PURE__ */ React.createElement("div", { className: "YFlow_railDivider" }, /* @__PURE__ */ React.createElement("span", null, "CHARACTERS"), /* @__PURE__ */ React.createElement("i", null)) : null, characterCharts.filter((chart) => appearance.showLockedCharacters || chartIsUnlocked(chart, unlockedSet)).map((chart, index) => renderRouteCard(chart, index + 1, false))), /* @__PURE__ */ React.createElement("div", { className: "YFlow_railFooter" }, /* @__PURE__ */ React.createElement("div", { className: `YFlow_railTip${toast ? " is-toast" : ""}`, role: "status", "aria-live": "polite" }, toast ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Icon, { name: "sparkle", size: 20 }), /* @__PURE__ */ React.createElement("span", null, toast)) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Icon, { name: "eye", size: 20 }), /* @__PURE__ */ React.createElement("span", null, "\u70B9\u51FB\u5934\u50CF\u67E5\u770B\u4E2A\u4EBA\u7EBF\uFF0C\u89E3\u9501\u540E\u624D\u4F1A\u663E\u793A\u5979\u7684\u6545\u4E8B\u3002")))))),
    layout.hiddenCount > 0 && lockedVisibility === "none" ? /* @__PURE__ */ React.createElement("div", { className: "YFlow_hiddenNotice" }, /* @__PURE__ */ React.createElement(Icon, { name: "sparkle", size: 18 }), "\u8FD8\u6709 ", layout.hiddenCount, " \u4E2A\u672A\u89E3\u9501\u8282\u70B9\u7B49\u5F85\u4F60\u70B9\u4EAE") : null
  );
}
const PARTS = [
  { id: "backdrop", name: "\u6D41\u7A0B\u56FE\u80CC\u666F", selector: ".YFlow_screen", kind: "container", allowLayoutEdit: false },
  { id: "header", name: "\u9876\u90E8\u680F", selector: ".YFlow_header", kind: "container", allowLayoutEdit: true },
  { id: "brandTitle", name: "\u9876\u90E8\u6807\u9898\u6587\u5B57", selector: ".YFlow_brandTitle", kind: "text", allowLayoutEdit: false },
  { id: "detailPanel", name: "\u5DE6\u4FA7\u4FE1\u606F\u9762\u677F", selector: ".YFlow_detailPanel", kind: "container", allowLayoutEdit: true },
  { id: "mapArea", name: "\u6D41\u7A0B\u56FE\u533A\u57DF", selector: ".YFlow_mapArea", kind: "container", allowLayoutEdit: true },
  { id: "canvas", name: "\u6D41\u7A0B\u56FE\u753B\u5E03", selector: ".YFlow_canvas", kind: "container", allowLayoutEdit: true },
  { id: "node", name: "\u7AE0\u8282\u8282\u70B9", selector: ".YFlow_node", kind: "container", allowLayoutEdit: false },
  { id: "nodeLabel", name: "\u8282\u70B9\u6807\u9898", selector: ".YFlow_nodeLabel", kind: "text", stateHostSelector: ".YFlow_node", allowLayoutEdit: false },
  { id: "routeRail", name: "\u89D2\u8272\u8DEF\u7EBF\u680F", selector: ".YFlow_routeRail", kind: "container", allowLayoutEdit: true },
  { id: "routeCard", name: "\u89D2\u8272\u8DEF\u7EBF\u5361\u7247", selector: ".YFlow_routeCard", kind: "container", allowLayoutEdit: false },
  { id: "routeName", name: "\u89D2\u8272\u540D\u79F0", selector: ".YFlow_routeName", kind: "text", stateHostSelector: ".YFlow_routeCard", allowLayoutEdit: false }
];
const DEFAULT_CSS = `
/* Base styles are bundled in style.scss so they can be themed in WebGAL Terre's template editor. */
`.trim();
var FlowchartYususoft_default = FlowchartYususoftScreen;
export {
  FlowchartYususoft_default as default,
  DEFAULT_CSS as defaultCssText,
  PARTS as parts
};

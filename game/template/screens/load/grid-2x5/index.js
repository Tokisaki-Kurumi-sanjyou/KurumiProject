const __WEBGAL_SDK__ = globalThis.__WEBGAL_UI_SDK__;
if (!__WEBGAL_SDK__) {
  throw new Error("WebGAL UI SDK is not initialized.");
}
const { jsx: _jsx, jsxs: _jsxs, Fragment: _Fragment } = __WEBGAL_SDK__.jsxRuntime;
const { useEffect, useMemo, useState } = __WEBGAL_SDK__.react;
const { renderRichText, resolveScreenAssetUrl, useScreenParts } = __WEBGAL_SDK__;
const SLOTS_PER_PAGE = 10;
const BASE_PAGE_COUNT = 20;
const ROUTE_FALLBACK_COLORS = ['#a987dd', '#c35d76', '#6d9fe8', '#e4b437'];
function sceneKey(value) {
    const text = String(value || '').trim().replace(/\\/g, '/').toLowerCase();
    if (!text) return '';
    const clean = text.replace(/[?#].*$/, '');
    return clean.slice(clean.lastIndexOf('/') + 1);
}
function collectSaveScenes(save) {
    const sceneData = save && save.sceneData;
    if (!sceneData || typeof sceneData !== 'object') return [];
    const keys = new Set();
    const add = (value) => {
        if (!value) return;
        if (typeof value === 'string') {
            const key = sceneKey(value);
            if (key) keys.add(key);
            return;
        }
        if (typeof value === 'object') {
            add(value.sceneName);
            add(value.sceneUrl);
            add(value.currentScene);
        }
    };
    add(sceneData.sceneName);
    add(sceneData.sceneUrl);
    add(sceneData.currentScene);
    if (Array.isArray(sceneData.sceneStack)) sceneData.sceneStack.forEach(add);
    return [...keys];
}
function gameAssetUrl(value) {
    let text = String(value || '').trim();
    if (!text) return '';
    if (/^(data|blob):/i.test(text) || /^(https?:)?\/\//i.test(text) || text.startsWith('/') || text.startsWith('#')) return text;
    if (text.startsWith('./game/') || text.startsWith('game/')) return resolveScreenAssetUrl(text);
    text = text.replace(/^\.\//, '');
    return resolveScreenAssetUrl('./game/' + text);
}
function makeRouteBadge(chart, index) {
    const id = String(chart.id || 'route-' + index);
    const rawName = String(chart.name || chart.subtitle || chart.id || '未命名路线').trim();
    const label = String(chart.saveLabel || '').trim() || (/线$/.test(rawName) ? rawName : rawName + '线');
    const sceneKeys = new Set();
    const explicitScenes = Array.isArray(chart.saveScenes)
        ? chart.saveScenes.map(sceneKey).filter(Boolean)
        : [];
    if (explicitScenes.length) {
        explicitScenes.forEach((key) => sceneKeys.add(key));
    } else {
        (Array.isArray(chart.nodes) ? chart.nodes : []).forEach((node) => {
            const data = node && node.data;
            if (!data) return;
            if (data.sceneName) sceneKeys.add(sceneKey(data.sceneName));
            if (data.sceneUrl) sceneKeys.add(sceneKey(data.sceneUrl));
        });
    }
    const avatar = chart.saveAvatar || chart.avatar || (chart.data && chart.data.avatar) || '';
    return {
        id,
        name: rawName,
        label,
        avatar,
        avatarSrc: gameAssetUrl(avatar),
        initial: rawName.slice(0, 1) || '?',
        color: chart.accent || chart.color || ROUTE_FALLBACK_COLORS[index % ROUTE_FALLBACK_COLORS.length],
        sceneKeys: [...sceneKeys],
    };
}
function getSaveRouteBadge(save, routeCharts) {
    if (!Array.isArray(routeCharts) || routeCharts.length === 0) return null;
    const sceneKeys = collectSaveScenes(save);
    if (sceneKeys.length === 0) return null;
    const saveKeys = new Set(sceneKeys);
    return routeCharts.find((route) => route.sceneKeys.some((key) => saveKeys.has(key))) || null;
}

const LOAD_GRID_PARTS = [
    { id: 'backdrop', name: '页面背景', selector: '.Save_Load_backdrop', kind: 'container', allowLayoutEdit: false },
    { id: 'main', name: '读档页面容器', selector: '.Save_Load_main', kind: 'container', allowLayoutEdit: true },
    { id: 'top', name: '顶部栏', selector: '.Save_Load_top', kind: 'container', allowLayoutEdit: true },
    { id: 'title', name: '水印标题容器', selector: '.Save_Load_title', kind: 'container', allowLayoutEdit: true },
    { id: 'titleText', name: '水印标题文字', selector: '.Load_title_text', kind: 'text', allowLayoutEdit: false },
    { id: 'pageList', name: '页码栏', selector: '.Save_Load_top_buttonList', kind: 'container', allowLayoutEdit: true },
    { id: 'pageButton', name: '页码按钮', selector: '.Save_Load_top_button', kind: 'container', allowLayoutEdit: false },
    {
        id: 'pageButtonText',
        name: '页码按钮文字',
        selector: '.Save_Load_top_button_text',
        kind: 'text',
        stateHostSelector: '.Save_Load_top_button',
        allowLayoutEdit: false,
    },
    { id: 'content', name: '读档网格区', selector: '.Save_Load_content', kind: 'container', allowLayoutEdit: true },
    {
        id: 'slotCard',
        name: '读档卡片',
        selector: '.Save_Load_content_element',
        kind: 'container',
        allowLayoutEdit: false,
    },
    {
        id: 'slotIndex',
        name: '档位序号底框',
        selector: '.Save_Load_content_element_top_index',
        kind: 'container',
        allowLayoutEdit: false,
    },
    {
        id: 'slotIndexText',
        name: '档位序号文字',
        selector: '.Save_Load_content_element_top_index_text',
        kind: 'text',
        allowLayoutEdit: false,
    },
    {
        id: 'slotTime',
        name: '存档时间底框',
        selector: '.Save_Load_content_element_top_date',
        kind: 'container',
        allowLayoutEdit: false,
    },
    {
        id: 'slotTimeText',
        name: '存档时间文字',
        selector: '.Save_Load_content_element_top_date_text',
        kind: 'text',
        allowLayoutEdit: false,
    },
    {
        id: 'slotPreview',
        name: '存档缩略图',
        selector: '.Save_Load_content_miniPic',
        kind: 'container',
        allowLayoutEdit: false,
    },
    {
        id: 'slotBody',
        name: '文本区底框',
        selector: '.Save_Load_content_text',
        kind: 'container',
        allowLayoutEdit: false,
    },
    {
        id: 'slotSpeaker',
        name: '角色名文本',
        selector: '.Save_Load_content_speaker',
        kind: 'text',
        allowLayoutEdit: false,
    },
    {
        id: 'slotText',
        name: '对话摘要文本',
        selector: '.Save_Load_content_text_padding',
        kind: 'text',
        allowLayoutEdit: false,
    },
];
const LOAD_GRID_DEFAULT_CSS = `
@keyframes Load_Grid_Elements_in {
  0% { opacity: 0; }
  100% { opacity: 1; }
}

@keyframes Load_Grid_Elements_in_transform {
  0% {
    transform: scale(1.05, 1.05) translate(-25px, -20px) rotateY(15deg) rotateX(-15deg);
  }
  100% {
    transform: scale(1, 1) translate(0px, 0px);
  }
}

.Save_Load_backdrop {
  position: absolute;
  left: 0px;
  top: 0px;
  width: 2560px;
  height: 1440px;
  z-index: 15;
  padding-bottom: 144px; /* 底部 144px 预留给 MenuPanel 浮层 */
  box-sizing: border-box;
  background-image: linear-gradient(to top, #accbee 0%, #e7f0fd 100%);
  backdrop-filter: blur(50px);
}

.Save_Load_main {
  position: relative;
  width: 100%;
  height: 100%;
  cursor: default;
}

.Save_Load_top {
  position: relative;
  width: 100%;
  height: 129.6px;
  display: flex;
  justify-content: center;
  animation: Load_Grid_Elements_in 1s ease-out forwards;
}

.Save_Load_title {
  font-family: "思源宋体", serif;
  letter-spacing: 0.1em;
  width: auto;
  font-size: 128px;
  min-width: 350px;
  box-sizing: border-box;
  display: flex;
  justify-content: center;
  align-items: center;
  position: absolute;
  left: 20px;
  top: 0px;
  z-index: 0;
  opacity: 0.2;
  transform: translateY(-10px);
  pointer-events: none;
}

.Load_title_text {
  font-weight: bold;
  color: transparent;
  background: linear-gradient(135deg, #005CAF 0%, #2EA9DF 100%);
  text-shadow: 2px 2px 15px rgba(255, 255, 255, 0.5);
  -webkit-background-clip: text;
  background-clip: text;
}

.Save_Load_top_buttonList {
  position: relative;
  z-index: 1;
  height: 100%;
  max-width: 100%;
  display: flex;
  overflow-x: auto;
}

.Save_Load_top_button {
  text-align: center;
  cursor: pointer;
  width: 104.96px;
  border: 0px solid transparent;
  border-bottom: 4px solid rgba(0, 0, 0, 0);
  background: transparent;
  padding: 0px;
  transition: border-bottom-color 0.33s, background-color 0.33s;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.Save_Load_top_button:hover {
  border-bottom: 5px solid #005CAF;
}

.Save_Load_top_button.active {
  border-bottom: 5px solid #005CAF;
  background-color: rgba(0, 92, 175, 0.1);
}

.Save_Load_top_button_text {
  font-size: 51.2px;
  color: rgba(0, 0, 0, 0.5);
  text-align: center;
  width: 100%;
  padding: 0px 0px 3px 0px;
  border-left: 2px solid rgba(0, 0, 0, 0.1);
  transition: color 0.33s;
}

.Save_Load_top_button:hover .Save_Load_top_button_text {
  color: #005CAF;
  font-weight: bold;
}

.Save_Load_top_button.active .Save_Load_top_button_text {
  font-weight: bold;
  color: #005CAF;
}

.Save_Load_top_button:first-child .Save_Load_top_button_text {
  border-left-color: transparent;
}

.Save_Load_content {
  height: 1166.4px;
  width: 100%;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-evenly;
  align-items: center;
}

.Save_Load_content_element {
  cursor: pointer;
  background: linear-gradient(-45deg, rgba(0, 0, 0, 0.05), rgba(0, 0, 0, 0.075));
  width: 448px;
  height: 525px;
  overflow: hidden;
  animation: Load_Grid_Elements_in 1s ease-out forwards, Load_Grid_Elements_in_transform 1s ease-out;
  opacity: 0;
  border-radius: 4px;
  transition: transform 0.25s, box-shadow 0.25s;
  display: flex;
  flex-direction: column;
  border: none;
  padding: 0px;
  text-align: left;
}

.Save_Load_content_element:hover {
  transform: scale(1.05, 1.05) translate(-5.12px, -5.12px);
}

.Save_Load_content_element.Save_Load_content_element_empty {
  cursor: default;
}

.Save_Load_content_element_top {
  width: 100%;
  height: 12%;
  display: flex;
  font-family: "资源圆体", serif;
}

.Save_Load_content_element_top_index {
  text-align: center;
  height: 100%;
  width: 20%;
  padding: 0px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #51A8DD;
}

.Save_Load_content_element_top_index_text {
  color: #ffffff;
  font-size: 39.68px;
}

.Save_Load_content_element_top_date {
  padding: 12.51px 0px 0px 14.72px;
  height: 100%;
  width: 80%;
  box-sizing: border-box;
  background-color: #005CAF;
}

.Save_Load_content_element_top_date_text {
  font-family: "WebgalUI", serif;
  letter-spacing: 0.1em;
  font-size: 29.44px;
  color: #ffffff;
}

.Save_Load_content_miniPic {
  position: relative;
  width: 100%;
  height: 48%;
  overflow: hidden;
}

.Save_Load_content_miniPic_img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.Save_Load_content_route {
  position: absolute;
  right: 12px;
  bottom: 10px;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  pointer-events: none;
}

.Save_Load_content_route_avatar {
  width: 78px;
  height: 78px;
  display: block;
  overflow: hidden;
  border: 4px solid #ffffff;
  border-radius: 50%;
  background: linear-gradient(135deg, #fffaf0, #efe4f6);
  box-shadow: 0 0 0 3px var(--route-color, #a987dd), 0 5px 14px rgba(58, 27, 79, 0.28);
}

.Save_Load_content_route_avatar img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: center 32%;
}

.Save_Load_content_route_initial {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #4b2c63;
  font-family: "资源圆体", sans-serif;
  font-size: 42px;
  font-weight: 800;
}

.Save_Load_content_route_name {
  position: relative;
  z-index: 1;
  margin-top: -10px;
  padding: 2px 11px 3px;
  border-radius: 999px;
  background: var(--route-color, #77428d);
  color: #ffffff;
  font-family: "资源圆体", sans-serif;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.02em;
  white-space: nowrap;
  box-shadow: 0 2px 5px rgba(58, 27, 79, 0.25);
}

.Save_Load_content_text {
  font-family: "WebgalUI", sans-serif;
  width: 100%;
  height: 40%;
  background: linear-gradient(-45deg, rgba(255, 255, 255, 0.75) 0%, rgba(255, 255, 255, 1) 100%);
  display: flex;
  flex-flow: column;
  justify-content: flex-start;
  align-items: flex-start;
}

.Save_Load_content_speaker {
  font-size: 30.72px;
  letter-spacing: 0.05em;
  font-weight: bold;
  color: #005caf;
  padding: 10.75px 24.58px 7.68px 24.58px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.Save_Load_content_text_padding {
  font-size: 30.72px;
  letter-spacing: 0.05em;
  color: #373C38;
  width: 100%;
  padding: 6.14px 23.04px;
  box-sizing: border-box;
  overflow: hidden;
}
`.trim();
function getTotalPages(savesByIndex, currentPage) {
    let maxIndex = BASE_PAGE_COUNT * SLOTS_PER_PAGE;
    for (const [key, value] of Object.entries(savesByIndex)) {
        const idx = Number(key);
        if (value && Number.isInteger(idx) && idx > maxIndex) {
            maxIndex = idx;
        }
    }
    return Math.max(BASE_PAGE_COUNT, currentPage, Math.ceil(maxIndex / SLOTS_PER_PAGE));
}
export function LoadGrid2x5Screen(props) {
    const [routeCharts, setRouteCharts] = useState([]);
    const { visible, slPage, savesByIndex, t, playSe, onSelectPage, onLoadRange, onSlotAction } = props;
    const { rootProps } = useScreenParts('load', LOAD_GRID_PARTS, LOAD_GRID_DEFAULT_CSS);
    const safePage = Math.max(1, props.slSlot ? Math.ceil(props.slSlot / SLOTS_PER_PAGE) : slPage);
    const startIndex = (safePage - 1) * SLOTS_PER_PAGE + 1;
    const endIndex = startIndex + SLOTS_PER_PAGE - 1;
    useEffect(() => {
        if (!visible)
            return;
        onLoadRange(startIndex, endIndex);
    }, [visible, startIndex, endIndex, onLoadRange]);
    useEffect(() => {
        if (!visible) return undefined;
        let cancelled = false;
        const base = document.baseURI || window.location.href;
        fetch(new URL('./game/flowchart.json', base).href, { cache: 'no-store' })
            .then((response) => (response.ok ? response.json() : null))
            .then((file) => {
                if (cancelled) return;
                const charts = file && Array.isArray(file.flowcharts) ? file.flowcharts : [];
                setRouteCharts(
                    charts
                        .filter((chart) => chart && String(chart.id) !== 'main' && String(chart.type || '') !== 'main')
                        .map(makeRouteBadge),
                );
            })
            .catch(() => { if (!cancelled) setRouteCharts([]); });
        return () => { cancelled = true; };
    }, [visible]);
    const totalPages = useMemo(() => getTotalPages(savesByIndex, safePage), [savesByIndex, safePage]);
    const pages = useMemo(() => Array.from({ length: totalPages }, (_, i) => i + 1), [totalPages]);
    const slots = useMemo(() => Array.from({ length: SLOTS_PER_PAGE }, (_, i) => startIndex + i), [startIndex]);
    if (!visible)
        return null;
    return (_jsx("div", { ...rootProps, className: `${rootProps.className} Save_Load_backdrop`, children: _jsxs("div", { className: "Save_Load_main", children: [_jsxs("div", { className: "Save_Load_top", children: [_jsx("div", { className: "Save_Load_title", children: _jsx("div", { className: "Load_title_text", children: t('menu.loadSaving.title') }) }), _jsx("div", { className: "Save_Load_top_buttonList", children: pages.map((page) => {
                                const isActive = page === safePage;
                                return (_jsx("button", { type: "button", className: `Save_Load_top_button${isActive ? ' active' : ''}`, onMouseEnter: playSe.enter, onClick: () => {
                                        playSe.pageChange();
                                        onSelectPage(page, (page - 1) * SLOTS_PER_PAGE + 1);
                                    }, children: _jsx("div", { className: "Save_Load_top_button_text", children: page }) }, page));
                            }) })] }), _jsx("div", { className: "Save_Load_content", children: slots.map((slotIndex, order) => {
                        const save = savesByIndex[slotIndex];
                        const routeBadge = getSaveRouteBadge(save, routeCharts);
                        return (_jsx("button", { type: "button", className: `Save_Load_content_element${save ? '' : ' Save_Load_content_element_empty'}`, style: { animationDelay: `${(order + 1) * 30}ms` }, onMouseEnter: playSe.enter, onClick: () => {
                                if (!save)
                                    return;
                                onSlotAction(slotIndex, safePage);
                            }, children: save ? (_jsxs(_Fragment, { children: [_jsxs("div", { className: "Save_Load_content_element_top", children: [_jsx("div", { className: "Save_Load_content_element_top_index", children: _jsx("span", { className: "Save_Load_content_element_top_index_text", children: save.index }) }), _jsx("div", { className: "Save_Load_content_element_top_date", children: _jsx("span", { className: "Save_Load_content_element_top_date_text", children: save.saveTime }) })] }), _jsxs("div", { className: "Save_Load_content_miniPic", children: [_jsx("img", { className: "Save_Load_content_miniPic_img", src: resolveScreenAssetUrl(save.previewImage), alt: "preview" }), routeBadge ? _jsxs("span", { className: "Save_Load_content_route", style: { "--route-color": routeBadge.color }, title: routeBadge.label, "aria-label": `${routeBadge.name}路线存档`, children: [_jsx("span", { className: "Save_Load_content_route_avatar", children: routeBadge.avatarSrc ? _jsx("img", { src: routeBadge.avatarSrc, alt: "" }) : _jsx("span", { className: "Save_Load_content_route_initial", children: routeBadge.initial }) }), _jsx("span", { className: "Save_Load_content_route_name", children: routeBadge.label })] }) : null] }), _jsxs("div", { className: "Save_Load_content_text", children: [_jsx("div", { className: "Save_Load_content_speaker", children: save.nowStageState.showName === ''
                                                    ? '\u00A0'
                                                    : renderRichText(save.nowStageState.showName, { replaceSpaceWithNbsp: true }) }), _jsx("div", { className: "Save_Load_content_text_padding", children: renderRichText(save.nowStageState.showText, { replaceSpaceWithNbsp: true }) })] })] })) : null }, slotIndex));
                    }) }, `load-grid-page-${safePage}`)] }) }));
}
export const LOAD_GRID_2X5_VARIANT = {
    screen: 'load',
    variantId: 'grid-2x5',
    name: '经典双列网格',
    component: LoadGrid2x5Screen,
    parts: LOAD_GRID_PARTS,
    defaultCssText: LOAD_GRID_DEFAULT_CSS,
};

export { LOAD_GRID_PARTS as parts, LOAD_GRID_DEFAULT_CSS as defaultCssText, LoadGrid2x5Screen as Screen };
export default LoadGrid2x5Screen;

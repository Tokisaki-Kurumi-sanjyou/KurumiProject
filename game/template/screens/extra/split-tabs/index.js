const __WEBGAL_SDK__ = globalThis.__WEBGAL_UI_SDK__;
if (!__WEBGAL_SDK__) {
  throw new Error("WebGAL UI SDK is not initialized.");
}
const { jsx: _jsx, jsxs: _jsxs, Fragment: _Fragment } = __WEBGAL_SDK__.jsxRuntime;
const { useEffect, useMemo, useState } = __WEBGAL_SDK__.react;
const { CloseSmall, GoEnd, GoStart, Left, Music, Picture, PlayOne, Right, SquareSmall } = __WEBGAL_SDK__.icons;
const { resolveScreenAssetUrl, useScreenParts } = __WEBGAL_SDK__;
const CG_PER_PAGE = 8;
/* WEBGAL_EXTRA_NO_TABS_DRAG_V1 */
const EXTRA_SPLIT_PARTS = [
    { id: 'main', name: '鉴赏页面容器', selector: '.Extra_Split_main', kind: 'container', allowLayoutEdit: true },
    { id: 'top', name: '顶部切换栏', selector: '.Extra_Split_top', kind: 'container', allowLayoutEdit: true },
    { id: 'title', name: '顶部标题文字', selector: '.Extra_Split_title', kind: 'text', allowLayoutEdit: false },
    { id: 'tabButton', name: '分类切换按钮', selector: '.Extra_Split_tab', kind: 'container', allowLayoutEdit: false },
    {
        id: 'tabButtonText',
        name: '分类切换文字',
        selector: '.Extra_Split_tabText',
        kind: 'text',
        stateHostSelector: '.Extra_Split_tab',
        allowLayoutEdit: false,
    },
    {
        id: 'cgPageButton',
        name: 'CG 分页按钮',
        selector: '.Extra_Split_pageBtn',
        kind: 'container',
        allowLayoutEdit: false,
    },
    {
        id: 'cgPageButtonText',
        name: 'CG 分页文字',
        selector: '.Extra_Split_pageBtn_text',
        kind: 'text',
        stateHostSelector: '.Extra_Split_pageBtn',
        allowLayoutEdit: false,
    },
    { id: 'cgGrid', name: 'CG 画廊区', selector: '.Extra_Split_cgGrid', kind: 'container', allowLayoutEdit: true },
    { id: 'cgCard', name: 'CG 卡片', selector: '.Extra_Split_cgCard', kind: 'container', allowLayoutEdit: false },
    { id: 'bgmPanel', name: '音乐厅区域', selector: '.Extra_Split_bgmPanel', kind: 'container', allowLayoutEdit: true },
    { id: 'bgmNow', name: '当前曲目文字', selector: '.Extra_Split_bgmNow', kind: 'text', allowLayoutEdit: false },
    { id: 'bgmItem', name: '曲目列表项', selector: '.Extra_Split_bgmItem', kind: 'container', allowLayoutEdit: false },
    {
        id: 'bgmItemText',
        name: '曲目列表文字',
        selector: '.Extra_Split_bgmItem_text',
        kind: 'text',
        stateHostSelector: '.Extra_Split_bgmItem',
        allowLayoutEdit: false,
    },
];
const EXTRA_SPLIT_DEFAULT_CSS = `
@keyframes Extra_Split_cgSoftIn {
  0% {
    opacity: 0;
    transform: scale(1.15, 1.15) translate(-50px, -125px) rotateX(-25deg) rotateY(25deg);
  }
  70% {
    opacity: 1;
    transform: scale(1, 1) translate3d(0px, 0px, 0px);
  }
  100% {
    opacity: 1;
    transform: scale(1, 1) translate3d(0px, 0px, 0px);
  }
}

@keyframes Extra_Split_cgStackIn {
  0% {
    opacity: 0;
    transform: var(--cg-stack-start-transform, translate(0px, 0px));
  }
  20% {
    opacity: 1;
  }
  100% {
    opacity: 1;
    transform: var(--cg-stack-end-transform, translate(0px, 0px));
  }
}

@keyframes Extra_Split_fullCgIn {
  0% {
    opacity: 0;
    transform: scale(1.05, 1.05) translate(-25px, -50px) rotateX(-10deg) rotateY(10deg);
  }
  100% {
    opacity: 1;
    transform: scale(1, 1) translate3d(0px, 0px, 0px);
  }
}

.Extra_Split_main {
  position: absolute;
  left: 0px;
  top: 0px;
  width: 2560px;
  height: 1440px;
  z-index: 14;
  background-image: linear-gradient(135deg, #93a5cf 0%, #e4efe9 100%);
  box-sizing: border-box;
  padding: 51.2px 96px;
  display: flex;
  flex-direction: column;
  cursor: default;
}

.Extra_Split_top {
  height: 124px;
  display: flex;
  align-items: center;
  gap: 20px;
  flex-shrink: 0;
}

.Extra_Split_close {
  cursor: pointer;
  padding: 15.36px;
  border-radius: 1000px;
  border: none;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
  transition: background 0.33s;
}

.Extra_Split_close > span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
}

.Extra_Split_close:hover {
  background: rgba(0, 0, 0, 0.25);
}

.Extra_Split_title {
  font-family: "思源宋体", serif;
  font-size: 83.2px;
  font-weight: bold;
  color: transparent;
  background: linear-gradient(150deg, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 1) 75%, #51A8DD 100%);
  -webkit-background-clip: text;
  background-clip: text;
  letter-spacing: 0.06em;
}

.Extra_Split_tabs {
  margin-left: auto;
  display: flex;
  gap: 20px;
}

.Extra_Split_tab {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 16px 40px;
  border-radius: 7px;
  border: none;
  background: rgba(255, 255, 255, 0.5);
  color: #556270;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.25s, color 0.25s, transform 0.2s;
}

.Extra_Split_tabIcon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
}

.Extra_Split_tabIcon > span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
}

.Extra_Split_tab:hover {
  background: rgba(255, 255, 255, 0.85);
  color: #005CAF;
}

.Extra_Split_tab.active {
  background: rgba(255, 255, 255, 0.85);
  color: #005CAF;
}

.Extra_Split_tabText {
  font-size: 36px;
  font-weight: bold;
  line-height: 1;
}

.Extra_Split_body {
  flex: 1;
  min-height: 0px;
  padding-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.Extra_Split_pages {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.Extra_Split_pageBtn {
  padding: 6px 40px;
  border-radius: 7px;
  border: none;
  background: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  transition: background-color 0.3s;
}

.Extra_Split_pageBtn:hover {
  background: rgba(255, 255, 255, 0.78);
}

.Extra_Split_pageBtn.active {
  background: rgba(255, 255, 255, 0.78);
}

.Extra_Split_pageBtn_text {
  font-size: 40px;
  color: #666666;
  transition: color 0.3s;
}

.Extra_Split_pageBtn:hover .Extra_Split_pageBtn_text,
.Extra_Split_pageBtn.active .Extra_Split_pageBtn_text {
  color: #005CAF;
}

.Extra_Split_cgGrid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 56px 48px;
  align-content: start;
  padding: 40px 16px 24px 16px;
  box-sizing: border-box;
}

.Extra_Split_cgCard {
  width: 100%;
  aspect-ratio: 16 / 9;
  padding: 0px;
  border: none;
  background: transparent;
  cursor: pointer;
  position: relative;
  opacity: 0;
  animation: Extra_Split_cgSoftIn 1.5s ease-out forwards;
}

.Extra_Split_cgCard:hover {
  z-index: 2;
}

.Extra_Split_cgFrame {
  position: absolute;
  inset: 0px;
  background-color: rgba(255, 255, 255, 0.85);
  box-shadow: 0px 0px 15px 5px rgba(0, 0, 0, 0.28);
  padding: 19.2px;
  box-sizing: border-box;
  transform: rotate(var(--cg-tilt, 0deg));
  transition: transform 0.33s, background-color 0.33s, box-shadow 0.33s;
}

.Extra_Split_cgCard:hover .Extra_Split_cgFrame {
  background-color: #ffffff;
  box-shadow: 0px 6px 24px 6px rgba(0, 0, 0, 0.32);
  transform: scale(1.04) rotate(0deg);
}

.Extra_Split_cgStackItem {
  position: absolute;
  inset: 0px;
  background-color: rgba(255, 255, 255, 0.85);
  box-shadow: 0px 0px 15px 5px rgba(0, 0, 0, 0.28);
  padding: 19.2px;
  box-sizing: border-box;
  transform-origin: center 70%;
  opacity: 0;
  animation: Extra_Split_cgStackIn 1.5s ease-out both;
  transition: background-color 0.33s, box-shadow 0.33s;
}

.Extra_Split_cgCard:hover .Extra_Split_cgStackItem {
  background-color: #ffffff;
  box-shadow: 0px 6px 24px 6px rgba(0, 0, 0, 0.32);
}

.Extra_Split_cgMediaBg {
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
}

.Extra_Split_cgMediaVideo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.Extra_Split_bgmPanel {
  flex: 1;
  min-height: 0px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.Extra_Split_bgmPlayer {
  display: flex;
  align-items: center;
  padding: 25.6px 51.2px;
  border-radius: 4px;
  background-image: linear-gradient(315deg, rgba(163, 189, 237, 0.95) 0%, rgba(105, 145, 199, 0.95) 100%);
  color: #ffffff;
}

.Extra_Split_bgmCtrl {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.5);
  padding: 12px 28px;
  margin: 0px 5px;
  cursor: pointer;
  border-radius: 4px;
  flex-shrink: 0;
  line-height: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.33s, color 0.33s, box-shadow 0.33s;
}

.Extra_Split_bgmCtrl > span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
}

.Extra_Split_bgmCtrl:hover {
  box-shadow: 0px 0px 10px 5px rgba(255, 255, 255, 0.35);
}

.Extra_Split_bgmNow {
  color: rgba(255, 255, 255, 0.85);
  font-family: "资源圆体", serif;
  font-size: 39.68px;
  font-weight: normal;
  margin: 0px 5px 0px 20px;
  padding: 0px;
  min-width: 0px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.Extra_Split_bgmList {
  flex: 1;
  min-height: 0px;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px 28px;
  align-content: start;
  padding: 24px 32px;
  border-radius: 4px;
  background-image: linear-gradient(315deg, rgba(163, 189, 237, 0.55) 0%, rgba(105, 145, 199, 0.55) 100%);
  box-sizing: border-box;
}

.Extra_Split_bgmItem {
  font-family: "资源圆体", serif;
  background-color: rgba(0, 0, 0, 0.1);
  padding: 18px 32px;
  cursor: pointer;
  border: none;
  border-radius: 5px;
  text-align: left;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: background-color 0.5s;
}

.Extra_Split_bgmItem:hover {
  background-color: rgba(255, 255, 255, 0.65);
}

.Extra_Split_bgmItem.active {
  background-color: rgba(255, 255, 255, 0.85);
}

.Extra_Split_bgmItem_text {
  font-size: 32px;
  color: #ffffff;
  transition: color 0.5s;
}

.Extra_Split_bgmItem:hover .Extra_Split_bgmItem_text,
.Extra_Split_bgmItem.active .Extra_Split_bgmItem_text {
  color: #666666;
}

.Extra_Split_modal {
  position: fixed;
  z-index: 25;
  inset: 0px;
  width: 2560px;
  height: 1440px;
  padding: 96px;
  box-sizing: border-box;
  background: rgba(0, 0, 0, 0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32px;
}

.Extra_Split_modalCard {
  width: 1920px;
  height: 1080px;
  background-color: rgba(255, 255, 255, 0.95);
  padding: 51.2px;
  cursor: pointer;
  box-sizing: border-box;
  box-shadow: 0px 0px 25px rgba(0, 0, 0, 0.35);
  animation: Extra_Split_fullCgIn 0.5s ease-out forwards;
  opacity: 0;
}

.Extra_Split_modalCard img,
.Extra_Split_modalCard video {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.Extra_Split_modalStep {
  width: 84px;
  height: 84px;
  border-radius: 999px;
  border: none;
  background: rgba(255, 255, 255, 0.22);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
  cursor: pointer;
}

.Extra_Split_modalStep > span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 0;
}

.Extra_Split_modalStep:hover {
  background: rgba(255, 255, 255, 0.4);
}
`.trim();
function isVideoUrl(url) {
    const ext = url.split('.').pop()?.toLowerCase() ?? '';
    return ext === 'mp4' || ext === 'webm' || ext === 'mkv';
}
function isImageUrl(url) {
    const ext = url.split('.').pop()?.toLowerCase() ?? '';
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'].includes(ext);
}
function getDeterministicTiltDeg(index) {
    return ((index * 7 + 3) % 11) - 5;
}
function renderCgMedia(url) {
    const resolved = resolveScreenAssetUrl(url);
    if (isVideoUrl(url)) {
        return _jsx("video", { className: "Extra_Split_cgMediaVideo", src: resolved, autoPlay: true, loop: true, muted: true, playsInline: true });
    }
    return _jsx("div", { className: "Extra_Split_cgMediaBg", style: { backgroundImage: `url('${resolved}')` } });
}
export function ExtraSplitTabsScreen(props) {
    const { visible, cgGroups, bgmList, currentBgmUrl, isBgmPlaying, t, playSe, onSelectBgm, onToggleBgmPlay, onPrevBgm, onNextBgm, onClose, } = props;
    const { rootProps } = useScreenParts('extra', EXTRA_SPLIT_PARTS, EXTRA_SPLIT_DEFAULT_CSS);
    const [activeTab, setActiveTab] = useState('cg');
    const [cgPage, setCgPage] = useState(1);
    const [activeGroupKey, setActiveGroupKey] = useState(null);
    const [fullIndex, setFullIndex] = useState(0);
    const pageCount = Math.max(1, Math.ceil(cgGroups.length / CG_PER_PAGE));
    const safePage = Math.min(cgPage, pageCount);
    const pageGroups = useMemo(() => {
        const start = (safePage - 1) * CG_PER_PAGE;
        return cgGroups.slice(start, start + CG_PER_PAGE);
    }, [cgGroups, safePage]);
    const activeGroup = activeGroupKey ? cgGroups.find((g) => g.key === activeGroupKey) : undefined;
    const activeAsset = activeGroup ? activeGroup.resources[fullIndex] ?? activeGroup.resources[0] : undefined;
    const currentTrackName = bgmList.find((item) => item.url === currentBgmUrl)?.name ?? 'Title_BGM';
    if (!visible)
        return null;
    return (_jsxs("div", { ...rootProps, className: `${rootProps.className} Extra_Split_main`, children: [_jsxs("div", { className: "Extra_Split_top", children: [_jsx("button", { type: "button", className: "Extra_Split_close", onMouseEnter: playSe.click, onClick: () => {
                            playSe.click();
                            onClose();
                        }, children: _jsx(CloseSmall, { theme: "outline", size: 92, fill: "#fff", strokeWidth: 3 }) }), _jsx("div", { className: "Extra_Split_title", children: t('extra.title') }), _jsxs("div", { className: "Extra_Split_tabs", children: [_jsxs("button", { type: "button", className: `Extra_Split_tab${activeTab === 'cg' ? ' active' : ''}`, onMouseEnter: playSe.enter, onClick: () => {
                                    playSe.switch();
                                    setActiveTab('cg');
                                }, children: [_jsx("span", { className: "Extra_Split_tabIcon", children: _jsx(Picture, { theme: "outline", size: 34, fill: "currentColor" }) }), _jsx("span", { className: "Extra_Split_tabText", children: "CG" })] }), _jsxs("button", { type: "button", className: `Extra_Split_tab${activeTab === 'bgm' ? ' active' : ''}`, onMouseEnter: playSe.enter, onClick: () => {
                                    playSe.switch();
                                    setActiveTab('bgm');
                                }, children: [_jsx("span", { className: "Extra_Split_tabIcon", children: _jsx(Music, { theme: "outline", size: 34, fill: "currentColor" }) }), _jsx("span", { className: "Extra_Split_tabText", children: "BGM" })] })] })] }), _jsx("div", { className: "Extra_Split_body", children: activeTab === 'cg' ? (_jsxs(_Fragment, { children: [cgGroups.length > 0 && (_jsx("div", { className: "Extra_Split_pages", children: Array.from({ length: pageCount }, (_, i) => i + 1).map((page) => (_jsx("button", { type: "button", className: `Extra_Split_pageBtn${safePage === page ? ' active' : ''}`, onMouseEnter: playSe.enter, onClick: () => {
                                    playSe.pageChange();
                                    setCgPage(page);
                                }, children: _jsx("span", { className: "Extra_Split_pageBtn_text", children: page }) }, page))) })), _jsx("div", { className: "Extra_Split_cgGrid", children: pageGroups.map((group, idx) => {
                                const asset = group.resources[0];
                                if (!asset)
                                    return null;
                                const isStackPreview = group.resources.length > 1 && isImageUrl(asset.url);
                                const animationDelay = 100 + idx * 100;
                                const tiltDeg = getDeterministicTiltDeg(idx);
                                const stackResources = isStackPreview ? [...group.resources].reverse() : [];
                                return (_jsx("button", { type: "button", title: group.name, className: "Extra_Split_cgCard", style: { animationDelay: `${animationDelay}ms` }, onMouseEnter: playSe.enter, onClick: () => {
                                        playSe.click();
                                        setFullIndex(0);
                                        setActiveGroupKey(group.key);
                                    }, children: isStackPreview ? (stackResources.map((resource, stackIdx) => {
                                        const offset = stackIdx - (stackResources.length - 1) / 2;
                                        return (_jsx("div", { className: "Extra_Split_cgStackItem", style: {
                                                zIndex: stackIdx,
                                                animationDelay: `${animationDelay + stackIdx * 140}ms`,
                                                '--cg-stack-start-transform': `translate(${offset * 1.5}%, ${offset * -0.8}%) rotate(${offset * 2}deg)`,
                                                '--cg-stack-end-transform': `translate(${offset * 5.5}%, ${offset * -2.8}%) rotate(${offset * 5.5}deg)`,
                                            }, children: renderCgMedia(resource.url) }, `${resource.url}_${stackIdx}`));
                                    })) : (_jsx("div", { className: "Extra_Split_cgFrame", style: { '--cg-tilt': `${tiltDeg}deg` }, children: renderCgMedia(asset.url) })) }, group.key));
                            }) }, `split-cg-page-${safePage}`)] })) : (_jsxs("div", { className: "Extra_Split_bgmPanel", children: [_jsxs("div", { className: "Extra_Split_bgmPlayer", children: [_jsx("button", { type: "button", className: "Extra_Split_bgmCtrl", onMouseEnter: playSe.enter, onClick: () => {
                                        playSe.click();
                                        onPrevBgm();
                                    }, children: _jsx(GoStart, { theme: "filled", size: 39, fill: "#fff", strokeWidth: 3, strokeLinejoin: "miter" }) }), _jsx("button", { type: "button", className: "Extra_Split_bgmCtrl", onMouseEnter: playSe.enter, onClick: () => {
                                        playSe.click();
                                        if (!isBgmPlaying)
                                            onToggleBgmPlay();
                                    }, children: _jsx(PlayOne, { theme: "filled", size: 39, fill: "#fff", strokeWidth: 3, strokeLinejoin: "miter" }) }), _jsx("button", { type: "button", className: "Extra_Split_bgmCtrl", onMouseEnter: playSe.enter, onClick: () => {
                                        playSe.click();
                                        onNextBgm();
                                    }, children: _jsx(GoEnd, { theme: "filled", size: 39, fill: "#fff", strokeWidth: 3, strokeLinejoin: "miter" }) }), _jsx("button", { type: "button", className: "Extra_Split_bgmCtrl", onMouseEnter: playSe.enter, onClick: () => {
                                        playSe.click();
                                        if (isBgmPlaying)
                                            onToggleBgmPlay();
                                    }, children: _jsx(SquareSmall, { theme: "filled", size: 39, fill: "#fff", strokeWidth: 3, strokeLinejoin: "miter" }) }), _jsx("div", { className: "Extra_Split_bgmNow", children: currentTrackName })] }), _jsx("div", { className: "Extra_Split_bgmList", children: bgmList.map((bgm, idx) => (_jsx("button", { type: "button", className: `Extra_Split_bgmItem${bgm.url === currentBgmUrl ? ' active' : ''}`, onMouseEnter: playSe.enter, onClick: () => {
                                    playSe.click();
                                    onSelectBgm(bgm.url);
                                }, children: _jsx("span", { className: "Extra_Split_bgmItem_text", children: bgm.name }) }, `${bgm.url}-${idx}`))) })] })) }), activeGroup && activeAsset && (_jsxs("div", { className: "Extra_Split_modal", onClick: () => {
                    playSe.click();
                    setActiveGroupKey(null);
                    setFullIndex(0);
                }, children: [activeGroup.resources.length > 1 && (_jsx("button", { type: "button", className: "Extra_Split_modalStep", onClick: (e) => {
                            e.stopPropagation();
                            playSe.click();
                            setFullIndex((i) => (i - 1 + activeGroup.resources.length) % activeGroup.resources.length);
                        }, children: _jsx(Left, { theme: "outline", size: 44, fill: "#fff", strokeWidth: 3 }) })), _jsx("div", { className: "Extra_Split_modalCard", onClick: (e) => {
                            e.stopPropagation();
                            playSe.click();
                            if (fullIndex >= activeGroup.resources.length - 1) {
                                setActiveGroupKey(null);
                                setFullIndex(0);
                            }
                            else {
                                setFullIndex((i) => i + 1);
                            }
                        }, children: isVideoUrl(activeAsset.url) ? (_jsx("video", { src: resolveScreenAssetUrl(activeAsset.url), autoPlay: true, loop: true, muted: true, playsInline: true })) : (_jsx("img", { src: resolveScreenAssetUrl(activeAsset.url), alt: activeGroup.name })) }), activeGroup.resources.length > 1 && (_jsx("button", { type: "button", className: "Extra_Split_modalStep", onClick: (e) => {
                            e.stopPropagation();
                            playSe.click();
                            setFullIndex((i) => (i + 1) % activeGroup.resources.length);
                        }, children: _jsx(Right, { theme: "outline", size: 44, fill: "#fff", strokeWidth: 3 }) }))] }))] }));
}
export const EXTRA_SPLIT_TABS_VARIANT = {
    screen: 'extra',
    variantId: 'split-tabs',
    name: 'Yuzu 侧栏音乐厅',
    component: ExtraShowcaseScreen,
    parts: EXTRA_SPLIT_PARTS,
    defaultCssText: EXTRA_SPLIT_DEFAULT_CSS,
};

export { EXTRA_SPLIT_PARTS as parts, EXTRA_SPLIT_DEFAULT_CSS as defaultCssText, ExtraShowcaseScreen as Screen };
export default ExtraShowcaseScreen;

function ExtraShowcaseH(type, props, ...children) {
    const merged = { ...(props || {}) };
    if (children.length === 1) merged.children = children[0];
    else if (children.length > 1) merged.children = children;
    return _jsx(type, merged);
}

function extraBgmKey(value) {
    return String(value || '').split(/[?#]/)[0].replace(/\\/g, '/').split('/').pop().toLowerCase();
}

function sameExtraBgm(a, b) {
    if (!a || !b) return false;
    return a === b || extraBgmKey(a) === extraBgmKey(b);
}

function formatExtraTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
    const total = Math.floor(seconds);
    const minutes = Math.floor(total / 60);
    const rest = String(total % 60).padStart(2, '0');
    return `${String(minutes).padStart(2, '0')}:${rest}`;
}

function ExtraShowcaseScreen(props) {
    const {
        visible,
        cgGroups,
        bgmList,
        currentBgmUrl,
        isBgmPlaying,
        t,
        playSe,
        onSelectBgm,
        onToggleBgmPlay,
        onPrevBgm,
        onNextBgm,
        onClose,
    } = props;
    const h = ExtraShowcaseH;
    const { rootProps } = useScreenParts('extra', EXTRA_SPLIT_PARTS, EXTRA_SPLIT_DEFAULT_CSS);
    const [cgPage, setCgPage] = useState(1);
    const [activeGroupKey, setActiveGroupKey] = useState(null);
    const [fullIndex, setFullIndex] = useState(0);
    const [bgmProgress, setBgmProgress] = useState(0);
    const [bgmTime, setBgmTime] = useState(0);
    const [bgmDuration, setBgmDuration] = useState(0);
    const pageSize = 16;
    const pageCount = Math.max(1, Math.ceil(cgGroups.length / pageSize));
    const safePage = Math.min(cgPage, pageCount);
    const pageGroups = useMemo(() => {
        const start = (safePage - 1) * pageSize;
        return cgGroups.slice(start, start + pageSize);
    }, [cgGroups, safePage]);
    const activeGroup = activeGroupKey ? cgGroups.find((group) => group.key === activeGroupKey) : undefined;
    const activeAsset = activeGroup ? activeGroup.resources[fullIndex] ?? activeGroup.resources[0] : undefined;
    const currentTrack = bgmList.find((item) => sameExtraBgm(item.url, currentBgmUrl));
    const currentTrackName = currentTrack?.name ?? (extraBgmKey(currentBgmUrl) || 'Title_BGM');

    useEffect(() => {
        if (!visible) return undefined;
        const audio = document.getElementById('currentBgm');
        if (!audio) {
            setBgmProgress(0);
            setBgmTime(0);
            setBgmDuration(0);
            return undefined;
        }
        const update = () => {
            const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
            const time = Number.isFinite(audio.currentTime) ? audio.currentTime : 0;
            setBgmDuration(duration);
            setBgmTime(time);
            setBgmProgress(duration > 0 ? Math.min(1, Math.max(0, time / duration)) : 0);
        };
        update();
        const timer = window.setInterval(update, 250);
        return () => window.clearInterval(timer);
    }, [visible, currentBgmUrl, isBgmPlaying]);

    const seekBgm = (event) => {
        const audio = document.getElementById('currentBgm');
        if (!audio) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (!rect.width) return;
        const duration = Number.isFinite(audio.duration) ? audio.duration : bgmDuration;
        if (!Number.isFinite(duration) || duration <= 0) return;
        const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
        const target = ratio * duration;
        try {
            audio.currentTime = target;
        } catch (error) {
            return;
        }
        setBgmProgress(ratio);
        setBgmTime(target);
        setBgmDuration(duration);
    };
    const nudgeBgm = (event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        const audio = document.getElementById('currentBgm');
        if (!audio) return;
        const duration = Number.isFinite(audio.duration) ? audio.duration : bgmDuration;
        if (!Number.isFinite(duration) || duration <= 0) return;
        const delta = (event.key === 'ArrowRight' ? 1 : -1) * (event.shiftKey ? 10 : 5);
        const target = Math.min(duration, Math.max(0, audio.currentTime + delta));
        try {
            audio.currentTime = target;
        } catch (error) {
            return;
        }
        setBgmTime(target);
        setBgmProgress(target / duration);
        event.preventDefault();
    };
    if (!visible) return null;

    const cgGrid = h(
        'div',
        { className: 'Extra_Split_cgGrid Extra_Yuzu_cgGrid' },
        ...pageGroups.map((group, idx) => {
            const asset = group.resources[0];
            if (!asset) return null;
            const isStackPreview = group.resources.length > 1 && isImageUrl(asset.url);
            const animationDelay = 80 + idx * 55;
            const tiltDeg = getDeterministicTiltDeg(idx);
            const stackResources = isStackPreview ? [...group.resources].reverse() : [];
            return h(
                'button',
                {
                    type: 'button',
                    title: group.name,
                    key: group.key,
                    className: 'Extra_Split_cgCard Extra_Yuzu_cgCard',
                    style: { animationDelay: `${animationDelay}ms` },
                    onMouseEnter: playSe.enter,
                    onClick: () => {
                        playSe.click();
                        setFullIndex(0);
                        setActiveGroupKey(group.key);
                    },
                },
                isStackPreview
                    ? stackResources.map((resource, stackIdx) => {
                          const offset = stackIdx - (stackResources.length - 1) / 2;
                          return h('div', {
                              key: `${resource.url}_${stackIdx}`,
                              className: 'Extra_Split_cgStackItem Extra_Yuzu_cgStackItem',
                              style: {
                                  zIndex: stackIdx,
                                  animationDelay: `${animationDelay + stackIdx * 110}ms`,
                                  '--cg-stack-start-transform': `translate(${offset * 1.5}%, ${offset * -0.8}%) rotate(${offset * 2}deg)`,
                                  '--cg-stack-end-transform': `translate(${offset * 5.5}%, ${offset * -2.8}%) rotate(${offset * 5.5}deg)`,
                              },
                          }, renderCgMedia(resource.url));
                      })
                    : h(
                          'div',
                          { className: 'Extra_Split_cgFrame Extra_Yuzu_cgFrame', style: { '--cg-tilt': `${tiltDeg}deg` } },
                          renderCgMedia(asset.url),
                      ),
            );
        }),
    );

    const modal = activeGroup && activeAsset
        ? h(
              'div',
              {
                  className: 'Extra_Split_modal Extra_Yuzu_modal',
                  onClick: () => {
                      playSe.click();
                      setActiveGroupKey(null);
                      setFullIndex(0);
                  },
              },
              activeGroup.resources.length > 1
                  ? h('button', {
                        type: 'button',
                        className: 'Extra_Split_modalStep Extra_Yuzu_modalStep',
                        onClick: (event) => {
                            event.stopPropagation();
                            playSe.click();
                            setFullIndex((value) => (value - 1 + activeGroup.resources.length) % activeGroup.resources.length);
                        },
                    }, h(Left, { theme: 'outline', size: 48, fill: '#fff', strokeWidth: 3 }))
                  : null,
              h(
                  'div',
                  {
                      className: 'Extra_Split_modalCard Extra_Yuzu_modalCard',
                      onClick: (event) => {
                          event.stopPropagation();
                          playSe.click();
                          if (fullIndex >= activeGroup.resources.length - 1) {
                              setActiveGroupKey(null);
                              setFullIndex(0);
                          } else {
                              setFullIndex((value) => value + 1);
                          }
                      },
                  },
                  isVideoUrl(activeAsset.url)
                      ? h('video', {
                            src: resolveScreenAssetUrl(activeAsset.url),
                            autoPlay: true,
                            loop: true,
                            muted: true,
                            playsInline: true,
                        })
                      : h('img', { src: resolveScreenAssetUrl(activeAsset.url), alt: activeGroup.name }),
              ),
              activeGroup.resources.length > 1
                  ? h('button', {
                        type: 'button',
                        className: 'Extra_Split_modalStep Extra_Yuzu_modalStep',
                        onClick: (event) => {
                            event.stopPropagation();
                            playSe.click();
                            setFullIndex((value) => (value + 1) % activeGroup.resources.length);
                        },
                    }, h(Right, { theme: 'outline', size: 48, fill: '#fff', strokeWidth: 3 }))
                  : null,
          )
        : null;

    return h(
        'div',
        { ...rootProps, className: `${rootProps.className} Extra_Split_main Extra_Yuzu_main` },
        h(
            'div',
            { className: 'Extra_Split_top Extra_Yuzu_top' },
            h('button', {
                type: 'button',
                className: 'Extra_Split_close Extra_Yuzu_close',
                onMouseEnter: playSe.enter,
                onClick: () => {
                    playSe.click();
                    onClose();
                },
                'aria-label': t('extra.title'),
            }, h(CloseSmall, { theme: 'outline', size: 86, fill: '#fff', strokeWidth: 3 })),
            h(
                'div',
                { className: 'Extra_Yuzu_brand' },
                h('span', { className: 'Extra_Yuzu_brandBadge' }, 'EXTRA'),
                h('div', { className: 'Extra_Split_title Extra_Yuzu_title' }, t('extra.title')),
            ),
        ),
        h(
            'div',
            { className: 'Extra_Yuzu_showcase' },
            h(
                'section',
                { className: 'Extra_Yuzu_gallery' },
                h(
                    'div',
                    { className: 'Extra_Yuzu_panelHead' },
                    h(
                        'div',
                        { className: 'Extra_Yuzu_panelTitle' },
                        h('span', { className: 'Extra_Yuzu_eyebrow' }, 'CG GALLERY'),
                        h('h2', null, 'CG 鉴赏'),
                        h('small', null, `已解锁 ${cgGroups.length} 张 CG`),
                    ),
                    cgGroups.length > 0
                        ? h(
                              'div',
                              { className: 'Extra_Split_pages Extra_Yuzu_pages' },
                              ...Array.from({ length: pageCount }, (_, index) => index + 1).map((page) =>
                                  h(
                                      'button',
                                      {
                                          key: page,
                                          type: 'button',
                                          className: `Extra_Split_pageBtn Extra_Yuzu_pageBtn${safePage === page ? ' active' : ''}`,
                                          onMouseEnter: playSe.enter,
                                          onClick: () => {
                                              playSe.pageChange();
                                              setCgPage(page);
                                          },
                                      },
                                      h('span', { className: 'Extra_Split_pageBtn_text' }, String(page).padStart(2, '0')),
                                  ),
                              ),
                          )
                        : null,
                ),
                cgGroups.length > 0
                    ? cgGrid
                    : h('div', { className: 'Extra_Yuzu_empty' }, h(Picture, { theme: 'outline', size: 78, fill: 'currentColor', strokeWidth: 1.6 }), h('span', null, '暂未解锁 CG')),
            ),
            h(
                'aside',
                { className: 'Extra_Split_bgmPanel Extra_Yuzu_bgmPanel' },
                h(
                    'div',
                    { className: 'Extra_Yuzu_bgmHead' },
                    h('div', { className: 'Extra_Yuzu_musicBadge' }, h('svg', { viewBox: '0 0 48 48', width: 54, height: 54, fill: 'none', 'aria-hidden': 'true' }, h('g', { fill: 'currentColor' }, h('path', { d: 'M18 10.5 37 6.5v6.2L18 16.7v-6.2Z' }), h('rect', { x: 18, y: 10.5, width: 3, height: 25, rx: 1.5 }), h('rect', { x: 34, y: 6.5, width: 3, height: 25, rx: 1.5 }), h('ellipse', { cx: 15.5, cy: 36, rx: 7, ry: 4.8, transform: 'rotate(-22 15.5 36)' }), h('ellipse', { cx: 31.5, cy: 32, rx: 7, ry: 4.8, transform: 'rotate(-22 31.5 32)' })))),
                    h(
                        'div',
                        { className: 'Extra_Yuzu_panelTitle' },
                        h('span', { className: 'Extra_Yuzu_eyebrow' }, 'MUSIC ROOM'),
                        h('h2', null, '音乐鉴赏'),
                        h('small', null, `已解锁 ${bgmList.length} 首曲目`),
                    ),
                ),
                h(
                    'div',
                    { className: 'Extra_Yuzu_nowPlaying' },
                    h('span', { className: 'Extra_Yuzu_nowTag' }, isBgmPlaying ? 'NOW PLAYING' : 'READY'),
                    h('strong', { className: 'Extra_Split_bgmNow Extra_Yuzu_bgmNow' }, currentTrackName),
                    h(
                        'div',
                        {
                            className: 'Extra_Yuzu_progress',
                            role: 'slider',
                            tabIndex: 0,
                            'aria-label': '音乐进度',
                            'aria-valuemin': 0,
                            'aria-valuemax': Math.round(bgmDuration || 0),
                            'aria-valuenow': Math.round(bgmTime || 0),
                            onPointerDown: (event) => {
                                if (event.button !== 0) return;
                                event.preventDefault();
                                try {
                                    event.currentTarget.setPointerCapture(event.pointerId);
                                } catch (error) {}
                                seekBgm(event);
                            },
                            onPointerMove: (event) => {
                                if (event.currentTarget.hasPointerCapture && event.currentTarget.hasPointerCapture(event.pointerId))
                                    seekBgm(event);
                            },
                            onPointerUp: (event) => {
                                if (event.currentTarget.hasPointerCapture && event.currentTarget.hasPointerCapture(event.pointerId)) {
                                    seekBgm(event);
                                    try {
                                        event.currentTarget.releasePointerCapture(event.pointerId);
                                    } catch (error) {}
                                }
                            },
                            onPointerCancel: (event) => {
                                try {
                                    event.currentTarget.releasePointerCapture(event.pointerId);
                                } catch (error) {}
                            },
                            onKeyDown: nudgeBgm,
                        },
                        h('span', { style: { width: `${Math.round(bgmProgress * 1000) / 10}%` } }),
                    ),
                    h(
                        'div',
                        { className: 'Extra_Yuzu_times' },
                        h('span', null, formatExtraTime(bgmTime)),
                        h('span', null, formatExtraTime(bgmDuration)),
                    ),
                ),
                h(
                    'div',
                    { className: 'Extra_Split_bgmList Extra_Yuzu_bgmList' },
                    bgmList.length > 0
                        ? bgmList.map((bgm, index) =>
                              h(
                                  'button',
                                  {
                                      key: `${bgm.url}-${index}`,
                                      type: 'button',
                                      className: `Extra_Split_bgmItem Extra_Yuzu_bgmItem${sameExtraBgm(bgm.url, currentBgmUrl) ? ' active' : ''}`,
                                      onMouseEnter: playSe.enter,
                                      onClick: () => {
                                          playSe.click();
                                          onSelectBgm(bgm.url);
                                      },
                                  },
                                  h('span', { className: 'Extra_Yuzu_bgmPlay' }, h(PlayOne, { theme: 'outline', size: 28, fill: 'currentColor', strokeWidth: 2.6 })),
                                  h('span', { className: 'Extra_Split_bgmItem_text' }, bgm.name),
                                  h('span', { className: 'Extra_Yuzu_bgmIndex' }, String(index + 1).padStart(2, '0')),
                              ),
                          )
                        : h('div', { className: 'Extra_Yuzu_empty Extra_Yuzu_emptyDark' }, h(Music, { theme: 'outline', size: 64, fill: 'currentColor', strokeWidth: 1.6 }), h('span', null, '暂未解锁音乐')),
                ),
                h(
                    'div',
                    { className: 'Extra_Split_bgmPlayer Extra_Yuzu_player' },
                    h('button', {
                        type: 'button',
                        className: 'Extra_Split_bgmCtrl Extra_Yuzu_ctrl',
                        onMouseEnter: playSe.enter,
                        onClick: () => {
                            playSe.click();
                            onPrevBgm();
                        },
                        'aria-label': '上一首',
                    }, h(GoStart, { theme: 'filled', size: 36, fill: '#fff', strokeWidth: 3 })),
                    h('button', {
                        type: 'button',
                        className: 'Extra_Split_bgmCtrl Extra_Yuzu_ctrl Extra_Yuzu_ctrlPlay',
                        onMouseEnter: playSe.enter,
                        onClick: () => {
                            playSe.click();
                            if (!isBgmPlaying) onToggleBgmPlay();
                        },
                        'aria-label': '播放',
                    }, h(PlayOne, { theme: 'filled', size: 40, fill: '#fff', strokeWidth: 3 })),
                    h('button', {
                        type: 'button',
                        className: 'Extra_Split_bgmCtrl Extra_Yuzu_ctrl',
                        onMouseEnter: playSe.enter,
                        onClick: () => {
                            playSe.click();
                            onNextBgm();
                        },
                        'aria-label': '下一首',
                    }, h(GoEnd, { theme: 'filled', size: 36, fill: '#fff', strokeWidth: 3 })),
                    h('button', {
                        type: 'button',
                        className: 'Extra_Split_bgmCtrl Extra_Yuzu_ctrl',
                        onMouseEnter: playSe.enter,
                        onClick: () => {
                            playSe.click();
                            if (isBgmPlaying) onToggleBgmPlay();
                        },
                        'aria-label': '停止',
                    }, h(SquareSmall, { theme: 'filled', size: 34, fill: '#fff', strokeWidth: 3 })),
                ),
            ),
        ),
        modal,
    );
}


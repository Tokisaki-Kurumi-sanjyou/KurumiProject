const __WEBGAL_SDK__ = globalThis.__WEBGAL_UI_SDK__;
if (!__WEBGAL_SDK__) {
  throw new Error("WebGAL UI SDK is not initialized.");
}
const { jsx: _jsx, jsxs: _jsxs } = __WEBGAL_SDK__.jsxRuntime;
const { FolderOpen, Picture, SettingTwo, TreeDiagram } = __WEBGAL_SDK__.icons;
const installGlobalUiSdk = () => __WEBGAL_SDK__;
function getUiSdk() {
    return (typeof window !== 'undefined' ? window.__WEBGAL_UI_SDK__ : undefined) ?? installGlobalUiSdk();
}
const TITLE_PARTS = [
    { id: 'main', name: '标题主容器', selector: '.Title_main', kind: 'container', allowLayoutEdit: true },
    { id: 'buttonList', name: '按钮列表', selector: '.Title_buttonList', kind: 'container', allowLayoutEdit: true },
    { id: 'button', name: '标题按钮', selector: '.Title_button', kind: 'container', allowLayoutEdit: false },
    {
        id: 'buttonText',
        name: '按钮文字',
        selector: '.Title_button_text',
        kind: 'text',
        stateHostSelector: '.Title_button',
        allowLayoutEdit: false,
    },
];
const TITLE_DEFAULT_CSS = `
.Title_main {
  position: absolute;
  left: 0px;
  top: 0px;
  width: 2560px;
  height: 1440px;
  z-index: 13;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.Title_buttonList {
  font-family: "资源圆体", serif;
  position: absolute;
  left: 0px;
  top: 0px;
  min-width: 640px;
  height: 1440px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  padding-left: 120px;
  transition: background 0.75s;
  box-sizing: border-box;
}

.Title_button {
  flex: 0 1 auto;
  text-align: left;
  cursor: pointer;
  padding: 17.92px 0px;
  margin: 18px 0px;
  transition: transform 0.22s ease, opacity 0.22s ease;
  background: transparent;
  backdrop-filter: none;
  border: 0px solid transparent;
  border-radius: 0px;
  transform: none;
  overflow: visible;
}

.Title_button:hover {
  transform: translate3d(0px, -3px, 0px) scale(1.01);
  padding: 17.92px 0px;
  filter: drop-shadow(0px 6px 8px rgba(6, 10, 18, 0.06)) drop-shadow(0px 3px 4px rgba(6, 10, 18, 0.04));
}

.Title_button:disabled,
.Title_button.Title_button_disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.Title_button:disabled:hover,
.Title_button.Title_button_disabled:hover {
  transform: none;
  filter: none;
  padding: 17.92px 0px;
}

.Title_button_text {
  display: block;
  padding: 0.08em 0.55em 0.12em 0.35em;
  font-size: 51.2px;
  font-weight: bold;
  font-family: "资源圆体", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  letter-spacing: 0.16em;
  line-height: 1.2;
  white-space: nowrap;
  color: #ffffff;
  paint-order: stroke fill;
  -webkit-text-stroke: 0.09em rgba(12, 20, 32, 0.7);
  text-shadow:
    0px 2px 6px rgba(7, 12, 20, 0.15),
    0px 1px 2px rgba(7, 12, 20, 0.1);
}
`.trim();
const TITLE_FLOWER_ANGLES = [0, 60, 120, 180, 240, 300];
function TitleFlowerIcon({ size = 48 }) {
    return _jsx("svg", {
        width: size,
        height: size,
        viewBox: "0 0 48 48",
        fill: "none",
        "aria-hidden": "true",
        children: _jsxs("g", {
            fill: "currentColor",
            children: [
                ...TITLE_FLOWER_ANGLES.map((angle) => _jsx("ellipse", {
                    cx: 24,
                    cy: 13.8,
                    rx: 4.4,
                    ry: 10.4,
                    transform: `rotate(${angle} 24 24)`,
                }, angle)),
                _jsx("circle", { cx: 24, cy: 24, r: 4.8, fill: "#fff8e8" }),
            ],
        }),
    });
}
function TitleBookmarkIcon({ size = 46 }) {
    return _jsx("svg", {
        width: size,
        height: size,
        viewBox: "0 0 48 48",
        fill: "none",
        "aria-hidden": "true",
        children: _jsx("path", {
            d: "M12 6h24a2 2 0 0 1 2 2v34L24 33.5 10 42V8a2 2 0 0 1 2-2Z",
            fill: "currentColor",
        }),
    });
}
function TitlePowerIcon({ size = 46 }) {
    return _jsx("svg", {
        width: size,
        height: size,
        viewBox: "0 0 48 48",
        fill: "none",
        "aria-hidden": "true",
        children: _jsxs("g", {
            stroke: "currentColor",
            strokeWidth: 3,
            strokeLinecap: "round",
            strokeLinejoin: "round",
            children: [
                _jsx("path", { d: "M24 7v17" }),
                _jsx("path", { d: "M15.5 13a16 16 0 1 0 17 0" }),
            ],
        }),
    });
}
export function TitleScreen(props) {
    const sdk = getUiSdk();
    const { rootProps } = sdk.useScreenParts('title', TITLE_PARTS, TITLE_DEFAULT_CSS);
    if (!props.visible)
        return null;
    const backgroundStyle = props.backgroundUrl === ''
        ? { background: 'linear-gradient(135deg, #fdfbfb 0%, #dcddde 100%)' }
        : {
            backgroundImage: `url("${props.backgroundUrl}"), linear-gradient(135deg, #fdfbfb 0%, #dcddde 100%)`,
            backgroundSize: 'cover',
        };
    const renderButton = (key, label, subtitle, icon, onClick, disabled = false) => {
        const copy = _jsxs("span", {
            className: "Title_button_copy",
            children: [
                _jsx("span", { className: "Title_button_text", children: label }),
                _jsx("span", { className: "Title_button_sub", children: subtitle }),
            ],
        });
        const inner = _jsx("span", {
            className: "Title_button_inner",
            children: [
                _jsx("span", { className: "Title_button_icon", children: icon }),
                copy,
            ],
        });
        return _jsx("button", {
            type: "button",
            "data-action": key,
            disabled: disabled,
            className: `Title_button${disabled ? ' Title_button_disabled' : ''}`,
            onClick: () => {
                if (disabled)
                    return;
                props.playSe.click();
                onClick();
            },
            onMouseEnter: disabled ? undefined : props.playSe.enter,
            children: inner,
        }, key);
    };
    return _jsx("div", {
        ...rootProps,
        children: _jsx("div", {
            className: "Title_main",
            style: backgroundStyle,
            children: _jsxs("div", {
                className: "Title_buttonList",
                children: [
                    renderButton('start', props.t('title.start.title'), 'NEW GAME', _jsx(TitleFlowerIcon, { size: 56 }), props.onStart),
                    props.enableContinue && renderButton('continue', props.t('title.continue.title'), 'CONTINUE', _jsx(TitleBookmarkIcon, { size: 54 }), props.onContinue, !props.canContinue),
                    renderButton('options', props.t('title.options.title'), 'SYSTEM CONFIG', _jsx(SettingTwo, { theme: "filled", size: 52, fill: "currentColor" }), props.onOpenOptions),
                    renderButton('load', props.t('title.load.title'), 'DATA LOAD', _jsx(FolderOpen, { theme: "filled", size: 52, fill: "currentColor" }), props.onOpenLoad),
                    props.enableFlowchart && renderButton('flowchart', props.t('menu.flowchart.title'), 'FLOWCHART', _jsx(TreeDiagram, { theme: "filled", size: 52, fill: "currentColor" }), props.onOpenFlowchart),
                    props.enableExtra && renderButton('extra', props.t('title.extra.title'), 'EXTRA MODE', _jsx(Picture, { theme: "filled", size: 52, fill: "currentColor" }), props.onOpenExtra, !props.hasAppreciationItems),
                    renderButton('exit', props.t('title.exit.title'), 'EXIT', _jsx(TitlePowerIcon, { size: 54 }), props.onExit),
                ],
            }),
        }),
    });
}
export const TITLE_DEFAULT_VARIANT = {
    screen: 'title',
    variantId: 'default',
    name: '默认样式 (Refine 2026)',
    component: TitleScreen,
    parts: TITLE_PARTS,
    defaultCssText: TITLE_DEFAULT_CSS,
};

export { TITLE_PARTS as parts, TITLE_DEFAULT_CSS as defaultCssText, TitleScreen as Screen };
export default TitleScreen;

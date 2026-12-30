const __SDK__ = globalThis.__WEBGAL_UI_SDK__;
if (!__SDK__) throw new Error("WebGAL UI SDK is not initialized.");
const React = __SDK__.react;
const { useScreenParts } = __SDK__;
const MENU_TAG_SAVE = 0;
const MENU_TAG_LOAD = 1;
const MENU_TAG_OPTION = 2;
const MENU_TAG_FLOWCHART = 3;
const PARTS = [
  { id: "main", name: "\u83DC\u5355\u5E95\u680F\u5BB9\u5668", selector: ".MenuL_main", kind: "container", allowLayoutEdit: true },
  { id: "button", name: "\u83DC\u5355\u6309\u94AE", selector: ".MenuL_button", kind: "container", allowLayoutEdit: false },
  {
    id: "buttonText",
    name: "\u83DC\u5355\u6309\u94AE\u6587\u5B57",
    selector: ".MenuL_buttonText",
    kind: "text",
    stateHostSelector: ".MenuL_button",
    allowLayoutEdit: false
  }
];
const DEFAULT_CSS = `
/* The complete stylesheet lives in style.scss for easy template-editor theming. */
`.trim();
function MenuIcon({ name }) {
  const icons = __SDK__.icons || {};
  const match = icons[name];
  if (typeof match === "function") {
    return React.createElement(match, { theme: "outline", size: "1.08em", fill: "currentColor", strokeWidth: 2 });
  }
  const fallback = { TreeDiagram: "\u2318", Save: "\u25A3", FolderOpen: "\u25A4", Home: "\u2302", SettingTwo: "\u2699", Logout: "\u21A9" }[name] || "\u2022";
  return React.createElement("span", { className: "MenuL_fallbackIcon" }, fallback);
}
function MenuPanelLumiere(props) {
  const { rootProps } = useScreenParts("menuPanel", PARTS, DEFAULT_CSS);
  if (!props.visible) return null;
  const button = (key, tag, roleClass, label, icon, options = {}) => {
    const active = tag !== null && props.activeTag === tag;
    const disabled = Boolean(options.disabled);
    return React.createElement(
      "button",
      {
        key,
        type: "button",
        disabled,
        className: `MenuL_button ${roleClass}${active ? " is-active" : ""}${disabled ? " is-disabled" : ""}`,
        onClick: () => {
          if (props.playSe && typeof props.playSe.pageChange === "function") props.playSe.pageChange();
          if (disabled) return;
          if (typeof options.onClick === "function") options.onClick();
          else if (tag !== null) props.onSelectTag(tag);
        },
        onMouseEnter: disabled ? void 0 : () => props.playSe && props.playSe.enter && props.playSe.enter()
      },
      React.createElement("span", { className: "MenuL_buttonIcon" }, React.createElement(MenuIcon, { name: icon })),
      React.createElement("span", { className: "MenuL_buttonText" }, label)
    );
  };
  return React.createElement(
    "div",
    rootProps,
    React.createElement(
      "div",
      { className: "MenuL_main" },
      React.createElement("span", { className: "MenuL_glow" }),
      props.enableFlowchart ? button("flowchart", MENU_TAG_FLOWCHART, "MenuL_buttonFlowchart", props.t("menu.flowchart.title"), "TreeDiagram") : null,
      button("save", MENU_TAG_SAVE, "MenuL_buttonSave", props.t("menu.saving.title"), "Save", { disabled: !props.canSave }),
      button("load", MENU_TAG_LOAD, "MenuL_buttonLoad", props.t("menu.loadSaving.title"), "FolderOpen"),
      button("title", null, "MenuL_buttonTitle", props.t("menu.title.title"), "Home", { onClick: props.onBackToTitle }),
      button("options", MENU_TAG_OPTION, "MenuL_buttonOptions", props.t("menu.options.title"), "SettingTwo"),
      button("exit", null, "MenuL_buttonExit", props.t("menu.exit.title"), "Logout", { onClick: props.onClose })
    )
  );
}
var MenuPanelLumiere_default = MenuPanelLumiere;
export {
  MenuPanelLumiere_default as default,
  DEFAULT_CSS as defaultCssText,
  PARTS as parts
};

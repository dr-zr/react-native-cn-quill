"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ToolSet = void 0;
var _react = _interopRequireDefault(require("react"));
var _reactNative = require("react-native");
var _listButton = require("./list-button");
var _toggleIconButton = require("./toggle-icon-button");
var _colorListButton = require("./color-list-button");
var _formats = require("../../constants/formats");
var _toolbarContext = require("./toolbar-context");
var _jsxRuntime = require("react/jsx-runtime");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const ToolSet = props => {
  const {
    tools
  } = props;
  const {
    styles
  } = (0, _toolbarContext.useToolbar)();
  const renderToggle = (index, data) => /*#__PURE__*/(0, _jsxRuntime.jsx)(_toggleIconButton.ToggleIconButton, {
    name: data.name,
    source: data.source,
    valueOff: data.valueOff,
    valueOn: data.valueOn
  }, index);
  const renderTextList = (index, data) => /*#__PURE__*/(0, _jsxRuntime.jsx)(_listButton.ListButton, {
    name: data.name,
    items: data.values
  }, index);
  const renderColorList = (index, data) => /*#__PURE__*/(0, _jsxRuntime.jsx)(_colorListButton.ColorListButton, {
    name: data.name,
    items: data.values,
    source: data.source
  }, index);
  const rootStyle = styles?.toolbar?.toolset?.root ? styles.toolbar?.toolset?.root(defaultStyles.toolset) : defaultStyles.toolset;
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.View, {
    style: rootStyle,
    children: tools.map((tool, index) => {
      const {
        type
      } = tool;
      if (type === _formats.formatType.select) {
        return renderTextList(index, tool);
      } else if (type === _formats.formatType.color) {
        return renderColorList(index, tool);
      } else {
        return renderToggle(index, tool);
      }
    })
  });
};
exports.ToolSet = ToolSet;
const defaultStyles = _reactNative.StyleSheet.create({
  toolset: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    paddingTop: 2,
    paddingBottom: 2,
    paddingLeft: 3,
    paddingRight: 3,
    marginRight: 1
  }
});
//# sourceMappingURL=tool-set.js.map
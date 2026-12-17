"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ToggleTextButton = void 0;
var _react = _interopRequireDefault(require("react"));
var _reactNative = require("react-native");
var _toolbarContext = require("./toolbar-context");
var _jsxRuntime = require("react/jsx-runtime");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const ToggleTextButton = props => {
  const {
    apply,
    isSelected,
    theme,
    styles
  } = (0, _toolbarContext.useToolbar)();
  const {
    name,
    valueOff = false,
    valueOn,
    valueName
  } = props;
  const selected = isSelected(name, valueOn);
  const handlePresss = () => apply(name, selected ? valueOff : valueOn);
  const defaultStyles = makeStyles(theme);
  const toolStyle = styles?.selection?.iconToggle?.tool ? styles.selection.iconToggle.tool(defaultStyles.tool) : defaultStyles.tool;
  const overlayStyle = styles?.selection?.iconToggle?.overlay ? styles.selection.iconToggle.overlay(defaultStyles.overlay) : defaultStyles.overlay;
  const textStyle = styles?.selection?.iconToggle?.image ? styles.selection.iconToggle.image(defaultStyles.text) : defaultStyles.text;
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.TouchableWithoutFeedback, {
    onPress: handlePresss,
    children: /*#__PURE__*/(0, _jsxRuntime.jsxs)(_reactNative.View, {
      style: toolStyle,
      children: [/*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.Text, {
        style: textStyle,
        children: valueName
      }), selected && /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.View, {
        style: overlayStyle
      })]
    })
  });
};
exports.ToggleTextButton = ToggleTextButton;
const makeStyles = theme => _reactNative.StyleSheet.create({
  overlay: {
    ..._reactNative.StyleSheet.absoluteFillObject,
    backgroundColor: theme.overlay,
    borderRadius: 3
  },
  tool: {
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    marginRight: 4,
    marginLeft: 4,
    height: Math.round(theme.size)
  },
  text: {
    color: theme.color,
    fontWeight: 'bold'
  }
});
//# sourceMappingURL=toggle-text-button.js.map
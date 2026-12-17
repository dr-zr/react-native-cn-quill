"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ToggleIconButton = void 0;
var _react = _interopRequireDefault(require("react"));
var _reactNative = require("react-native");
var _toolbarContext = require("./toolbar-context");
var _jsxRuntime = require("react/jsx-runtime");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const ToggleIconButton = props => {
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
    source
  } = props;
  const selected = isSelected(name, valueOn);
  const handlePresss = () => apply(name, selected ? valueOff : valueOn);
  const defaultStyles = makeStyles(theme);
  const toolStyle = styles?.selection?.iconToggle?.tool ? styles.selection.iconToggle.tool(defaultStyles.tool) : defaultStyles.tool;
  const overlayStyle = styles?.selection?.iconToggle?.overlay ? styles.selection.iconToggle.overlay(defaultStyles.overlay) : defaultStyles.overlay;
  const imageStyle = styles?.selection?.iconToggle?.image ? styles.selection.iconToggle.image(defaultStyles.image) : defaultStyles.image;
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.TouchableWithoutFeedback, {
    onPress: handlePresss,
    children: /*#__PURE__*/(0, _jsxRuntime.jsxs)(_reactNative.View, {
      style: toolStyle,
      children: [/*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.Image, {
        source: source,
        style: imageStyle
      }), selected && /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.View, {
        style: overlayStyle
      })]
    })
  });
};
exports.ToggleIconButton = ToggleIconButton;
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
    padding: 2,
    marginRight: 4,
    marginLeft: 4,
    height: Math.round(theme.size),
    width: Math.round(theme.size)
  },
  image: {
    height: Math.round(theme.size * 0.6),
    width: Math.round(theme.size * 0.6),
    tintColor: theme.color
  }
});
//# sourceMappingURL=toggle-icon-button.js.map
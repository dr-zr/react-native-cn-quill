"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ToggleColorButton = void 0;
var _react = _interopRequireDefault(require("react"));
var _reactNative = require("react-native");
var _toolbarContext = require("./toolbar-context");
var _jsxRuntime = require("react/jsx-runtime");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const ToggleColorButton = props => {
  const {
    apply,
    isSelected,
    theme,
    styles
  } = (0, _toolbarContext.useToolbar)();
  const {
    name,
    valueOff = false,
    valueOn
  } = props;
  const selected = isSelected(name, valueOn);
  const handlePresss = () => apply(name, selected ? valueOff : valueOn);
  const defaultStyles = makeStyles(theme);
  const toolStyle = styles?.selection?.colorToggle?.tool ? styles.selection.colorToggle.tool(defaultStyles.tool) : defaultStyles.tool;
  const overlayStyle = styles?.selection?.colorToggle?.overlay ? styles.selection.colorToggle.overlay(defaultStyles.overlay) : defaultStyles.overlay;
  const noColorStyle = styles?.selection?.colorToggle?.noColor ? styles.selection.colorToggle.noColor(defaultStyles.noColor) : defaultStyles.noColor;
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.TouchableWithoutFeedback, {
    onPress: handlePresss,
    children: /*#__PURE__*/(0, _jsxRuntime.jsxs)(_reactNative.View, {
      style: [toolStyle, {
        backgroundColor: valueOn !== false ? valueOn : theme.overlay
      }],
      children: [selected && /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.View, {
        style: overlayStyle
      }), valueOn === false && /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.View, {
        style: noColorStyle
      })]
    })
  });
};
exports.ToggleColorButton = ToggleColorButton;
const makeStyles = theme => _reactNative.StyleSheet.create({
  overlay: {
    ..._reactNative.StyleSheet.absoluteFillObject,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: theme.color
  },
  tool: {
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
    marginLeft: 4,
    height: Math.round(theme.size - 2),
    width: Math.round(theme.size - 2)
  },
  noColor: {
    borderTopWidth: 1,
    backgroundColor: theme.overlay,
    borderColor: theme.color,
    width: '100%',
    transform: [{
      rotate: '45deg'
    }]
  }
});
//# sourceMappingURL=toggle-color-button.js.map
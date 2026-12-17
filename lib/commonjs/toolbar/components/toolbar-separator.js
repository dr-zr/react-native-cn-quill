"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ToolbarSeparator = void 0;
var _react = _interopRequireDefault(require("react"));
var _reactNative = require("react-native");
var _jsxRuntime = require("react/jsx-runtime");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const defaultColor = '#737373';
const ToolbarSeparator = ({
  color
}) => {
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.View, {
    style: [styles.separator, {
      backgroundColor: color || defaultColor
    }]
  });
};
exports.ToolbarSeparator = ToolbarSeparator;
const styles = _reactNative.StyleSheet.create({
  separator: {
    width: 1,
    marginTop: 4,
    marginBottom: 4
  }
});
//# sourceMappingURL=toolbar-separator.js.map
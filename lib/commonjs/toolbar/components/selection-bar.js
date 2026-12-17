"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.SelectionBar = void 0;
var _react = _interopRequireDefault(require("react"));
var _reactNative = require("react-native");
var _toolbarContext = require("./toolbar-context");
var _toggleTextButton = require("./toggle-text-button");
var _toggleColorButton = require("./toggle-color-button");
var _toggleIconButton = require("./toggle-icon-button");
var _formats = require("../../constants/formats");
var _jsxRuntime = require("react/jsx-runtime");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { default: e }; }
const SelectionBar = ({}) => {
  const {
    theme,
    options,
    hide,
    selectionName,
    styles
  } = (0, _toolbarContext.useToolbar)();
  const defaultStyles = useStyles(theme);
  const rootStyle = styles?.selection?.root ? styles.selection.root(defaultStyles.selection) : defaultStyles.selection;
  const scrollStyle = styles?.selection?.scroll ? styles.selection.scroll(defaultStyles.scroll) : defaultStyles.scroll;
  const closeViewStyle = styles?.selection?.close?.view ? styles.selection.close.view(defaultStyles.close) : defaultStyles.close;
  const closeTextStyle = styles?.selection?.close?.text ? styles.selection.close.text(defaultStyles.text) : defaultStyles.text;
  return /*#__PURE__*/(0, _jsxRuntime.jsxs)(_reactNative.View, {
    style: rootStyle,
    children: [/*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.ScrollView, {
      horizontal: true,
      bounces: false,
      showsHorizontalScrollIndicator: false,
      contentContainerStyle: scrollStyle,
      children: options && options.map((item, index) => {
        if (item.type === _formats.formatType.color && item.valueOn !== true && typeof item.valueOn !== 'number') {
          return /*#__PURE__*/(0, _jsxRuntime.jsx)(_toggleColorButton.ToggleColorButton, {
            name: selectionName,
            valueOff: false,
            valueOn: item.valueOn
          }, index);
        } else if (item.type === _formats.formatType.icon) {
          return /*#__PURE__*/(0, _jsxRuntime.jsx)(_toggleIconButton.ToggleIconButton, {
            source: item.source,
            name: selectionName,
            valueOff: false,
            valueOn: item.valueOn
          }, index);
        } else return /*#__PURE__*/(0, _jsxRuntime.jsx)(_toggleTextButton.ToggleTextButton, {
          name: selectionName,
          valueOff: false,
          valueOn: item.valueOn,
          valueName: item.name
        }, index);
      })
    }), /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.TouchableOpacity, {
      onPress: () => hide(),
      children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.View, {
        style: closeViewStyle,
        children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.Text, {
          style: closeTextStyle,
          children: "\xD7"
        })
      })
    })]
  });
};
exports.SelectionBar = SelectionBar;
const useStyles = theme => _reactNative.StyleSheet.create({
  overlay: {
    ..._reactNative.StyleSheet.absoluteFillObject,
    backgroundColor: theme.overlay,
    borderRadius: 3
  },
  selection: {
    padding: 2,
    position: 'absolute',
    top: 0,
    backgroundColor: theme.overlay,
    //'=rgba(0,0,0,.1)',
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: theme.size + 4
  },
  scroll: {
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center'
  },
  text: {
    color: theme.color,
    fontWeight: 'bold'
  },
  close: {
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.overlay,
    paddingHorizontal: 10,
    marginRight: 2,
    marginLeft: 4,
    height: Math.round(theme.size - 6)
  }
});
//# sourceMappingURL=selection-bar.js.map
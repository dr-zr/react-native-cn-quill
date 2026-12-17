"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.ColorListButton = ColorListButton;
var _reactNative = require("react-native");
var _toolbarContext = require("./toolbar-context");
var _jsxRuntime = require("react/jsx-runtime");
function ColorListButton({
  name,
  items,
  source
}) {
  const {
    theme,
    show,
    hide,
    open,
    selectionName,
    getSelected,
    styles
  } = (0, _toolbarContext.useToolbar)();
  const defaultStyles = makeStyles(theme);
  const toolStyle = styles?.toolbar?.toolset?.colorListButton?.tool ? styles.toolbar?.toolset?.colorListButton.tool(defaultStyles.tool) : defaultStyles.tool;
  const overlayStyle = styles?.toolbar?.toolset?.colorListButton?.overlay ? styles.toolbar?.toolset?.colorListButton.overlay(defaultStyles.overlay) : defaultStyles.overlay;
  const imageStyle = styles?.toolbar?.toolset?.colorListButton?.image ? styles.toolbar?.toolset?.colorListButton.image(defaultStyles.image) : defaultStyles.image;
  const showMenu = () => {
    if (open && selectionName === name) hide();else show(name, items);
  };
  const selectedValue = getSelected(name);
  const selectedItem = items.find(x => x.valueOn === selectedValue);
  const isOpen = selectionName === name;
  return /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.TouchableOpacity, {
    onPress: showMenu,
    children: /*#__PURE__*/(0, _jsxRuntime.jsxs)(_reactNative.View, {
      style: toolStyle,
      children: [/*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.Image, {
        source: source,
        style: [imageStyle, {
          tintColor: selectedItem && selectedItem.valueOn !== false && typeof selectedItem.valueOn === 'string' ? selectedItem.valueOn : theme.color
        }]
      }), isOpen && /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.View, {
        style: overlayStyle
      })]
    })
  });
}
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
//# sourceMappingURL=color-list-button.js.map
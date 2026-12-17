"use strict";

import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useToolbar } from './toolbar-context';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export function ListButton({
  name,
  items
}) {
  const {
    theme,
    show,
    hide,
    open,
    selectionName,
    getSelected,
    styles
  } = useToolbar();
  const defaultStyles = makeStyles(theme);
  const toolStyle = styles?.toolbar?.toolset?.listButton?.tool ? styles.toolbar?.toolset?.listButton.tool(defaultStyles.tool) : defaultStyles.tool;
  const overlayStyle = styles?.toolbar?.toolset?.listButton?.overlay ? styles.toolbar?.toolset?.listButton.overlay(defaultStyles.overlay) : defaultStyles.overlay;
  const textStyle = styles?.toolbar?.toolset?.listButton?.text ? styles.toolbar?.toolset?.listButton.text(defaultStyles.text) : defaultStyles.text;
  const imageStyle = styles?.toolbar?.toolset?.listButton?.image ? styles.toolbar?.toolset?.listButton.image(defaultStyles.image) : defaultStyles.image;
  const showMenu = () => {
    if (open && selectionName === name) hide();else show(name, items);
  };
  const selectedValue = getSelected(name);
  const selectedItem = items.find(x => x.valueOn === selectedValue);
  const isOpen = selectionName === name;
  return /*#__PURE__*/_jsx(TouchableOpacity, {
    onPress: showMenu,
    children: /*#__PURE__*/_jsxs(View, {
      style: toolStyle,
      children: [selectedItem?.source ? /*#__PURE__*/_jsx(Image, {
        source: selectedItem.source,
        style: imageStyle
      }) : /*#__PURE__*/_jsx(Text, {
        style: textStyle,
        children: selectedItem ? selectedItem.name : name
      }), isOpen && /*#__PURE__*/_jsx(View, {
        style: [overlayStyle]
      })]
    })
  });
}
const makeStyles = theme => StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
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
    height: Math.round(theme.size)
  },
  image: {
    height: Math.round(theme.size * 0.6),
    width: Math.round(theme.size * 0.6),
    tintColor: theme.color
  },
  text: {
    color: theme.color,
    fontWeight: 'bold'
  }
});
//# sourceMappingURL=list-button.js.map
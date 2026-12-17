"use strict";

import React from 'react';
import { TouchableWithoutFeedback, View, Text, StyleSheet } from 'react-native';
import { useToolbar } from './toolbar-context';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const ToggleTextButton = props => {
  const {
    apply,
    isSelected,
    theme,
    styles
  } = useToolbar();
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
  return /*#__PURE__*/_jsx(TouchableWithoutFeedback, {
    onPress: handlePresss,
    children: /*#__PURE__*/_jsxs(View, {
      style: toolStyle,
      children: [/*#__PURE__*/_jsx(Text, {
        style: textStyle,
        children: valueName
      }), selected && /*#__PURE__*/_jsx(View, {
        style: overlayStyle
      })]
    })
  });
};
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
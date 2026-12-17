"use strict";

import React from 'react';
import { TouchableWithoutFeedback, View, StyleSheet } from 'react-native';
import { useToolbar } from './toolbar-context';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const ToggleColorButton = props => {
  const {
    apply,
    isSelected,
    theme,
    styles
  } = useToolbar();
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
  return /*#__PURE__*/_jsx(TouchableWithoutFeedback, {
    onPress: handlePresss,
    children: /*#__PURE__*/_jsxs(View, {
      style: [toolStyle, {
        backgroundColor: valueOn !== false ? valueOn : theme.overlay
      }],
      children: [selected && /*#__PURE__*/_jsx(View, {
        style: overlayStyle
      }), valueOn === false && /*#__PURE__*/_jsx(View, {
        style: noColorStyle
      })]
    })
  });
};
const makeStyles = theme => StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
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
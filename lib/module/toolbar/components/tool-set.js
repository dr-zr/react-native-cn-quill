"use strict";

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ListButton } from './list-button';
import { ToggleIconButton } from './toggle-icon-button';
import { ColorListButton } from './color-list-button';
import { formatType } from '../../constants/formats';
import { useToolbar } from './toolbar-context';
import { jsx as _jsx } from "react/jsx-runtime";
export const ToolSet = props => {
  const {
    tools
  } = props;
  const {
    styles
  } = useToolbar();
  const renderToggle = (index, data) => /*#__PURE__*/_jsx(ToggleIconButton, {
    name: data.name,
    source: data.source,
    valueOff: data.valueOff,
    valueOn: data.valueOn
  }, index);
  const renderTextList = (index, data) => /*#__PURE__*/_jsx(ListButton, {
    name: data.name,
    items: data.values
  }, index);
  const renderColorList = (index, data) => /*#__PURE__*/_jsx(ColorListButton, {
    name: data.name,
    items: data.values,
    source: data.source
  }, index);
  const rootStyle = styles?.toolbar?.toolset?.root ? styles.toolbar?.toolset?.root(defaultStyles.toolset) : defaultStyles.toolset;
  return /*#__PURE__*/_jsx(View, {
    style: rootStyle,
    children: tools.map((tool, index) => {
      const {
        type
      } = tool;
      if (type === formatType.select) {
        return renderTextList(index, tool);
      } else if (type === formatType.color) {
        return renderColorList(index, tool);
      } else {
        return renderToggle(index, tool);
      }
    })
  });
};
const defaultStyles = StyleSheet.create({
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
"use strict";

import React, { Component } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { darkTheme, lightTheme } from '../constants/themes';
import { basicOptions, fullOptions } from '../constants/toolbar-options';
import { getToolbarData } from '../utils/toolbar-utils';
import { SelectionBar } from './components/selection-bar';
import { ToolSet } from './components/tool-set';
import { ToolbarProvider } from './components/toolbar-context';
import { ToolbarSeparator } from './components/toolbar-separator';
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export class QuillToolbar extends Component {
  static defaultProps = {
    theme: 'dark',
    separator: false
  };
  constructor(props) {
    super(props);
    this.state = {
      toolSets: [],
      formats: {},
      theme: lightTheme,
      defaultFontFamily: undefined
    };
  }
  mounted = false;
  componentDidMount() {
    this.mounted = true;
    this.listenToEditor();
    this.prepareIconset();
    this.changeTheme();
  }
  componentDidUpdate(prevProps, prevState) {
    this.listenToEditor();
    if (prevProps.custom?.icons !== this.props.custom?.icons || prevProps.options !== this.props.options || prevState.defaultFontFamily !== this.state.defaultFontFamily) {
      this.prepareIconset();
    }
    if (prevProps.theme !== this.props.theme) {
      this.changeTheme();
    }
  }
  changeTheme() {
    let theme = lightTheme;
    if (this.props.theme === 'dark') {
      theme = darkTheme;
    } else if (this.props.theme !== 'light') {
      theme = this.props.theme;
    }
    this.setState({
      theme
    });
  }
  prepareIconset = () => {
    const {
      options,
      custom
    } = this.props;
    let toolbarOptions = [];
    if (options === 'full') {
      toolbarOptions = fullOptions;
    } else if (options === 'basic') {
      toolbarOptions = basicOptions;
    } else {
      toolbarOptions = options;
    }
    const toolSets = getToolbarData(toolbarOptions, custom?.icons, this.state.defaultFontFamily);
    this.setState({
      toolSets
    });
  };
  componentWillUnmount() {
    this.mounted = false;
    this.editor?.off('format-change', this.onFormatChange);
    this.editor = undefined;
  }
  listenToEditor() {
    // A sibling editor's ref may be attached later in the same React commit.
    Promise.resolve().then(() => {
      if (!this.mounted) return;
      const current = this.props.editor.current ?? undefined;
      if (this.editor === current) return;
      this.editor?.off('format-change', this.onFormatChange);
      this.editor = current;
      current?.on('format-change', this.onFormatChange);
      this.setState({
        formats: {},
        defaultFontFamily: current?.props.defaultFontFamily
      });
    });
  }
  onFormatChange = data => {
    this.setState({
      formats: data.formats
    });
  };
  format = (name, value) => {
    this.props.editor.current?.format(name, value);
  };
  renderToolbar = () => {
    const {
      styles,
      custom,
      showSelectionBar,
      scrollEnabled,
      separator
    } = this.props;
    const {
      toolSets,
      theme,
      formats
    } = this.state;
    const defaultStyles = makeStyles(theme);
    const toolbarStyle = styles?.toolbar?.root ? styles?.toolbar?.root(defaultStyles.toolbar) : defaultStyles.toolbar;
    return /*#__PURE__*/_jsxs(ToolbarProvider, {
      theme: theme,
      format: this.format,
      selectedFormats: formats,
      custom: custom,
      styles: styles,
      children: [showSelectionBar && /*#__PURE__*/_jsx(SelectionBar, {}), /*#__PURE__*/_jsx(View, {
        style: toolbarStyle,
        children: /*#__PURE__*/_jsx(ScrollView, {
          horizontal: true,
          bounces: false,
          showsHorizontalScrollIndicator: false,
          scrollEnabled: scrollEnabled,
          children: toolSets.map((object, index) => {
            return object.length > 0 && /*#__PURE__*/_jsxs(React.Fragment, {
              children: [/*#__PURE__*/_jsx(ToolSet, {
                tools: object
              }), separator && index < toolSets.length - 1 && /*#__PURE__*/_jsx(ToolbarSeparator, {
                color: theme.color
              })]
            }, index);
          })
        })
      })]
    });
  };
  render() {
    const {
      container = 'avoiding-view'
    } = this.props;
    if (container === 'avoiding-view') return /*#__PURE__*/_jsx(KeyboardAvoidingView, {
      onTouchStart: e => e.stopPropagation(),
      behavior: Platform.OS === 'ios' ? 'padding' : 'height',
      children: this.renderToolbar()
    });else if (container === false) return this.renderToolbar();else {
      const ContainerComponent = container;
      return /*#__PURE__*/_jsx(ContainerComponent, {
        children: this.renderToolbar()
      });
    }
  }
}
const makeStyles = theme => StyleSheet.create({
  toolbar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
    padding: 2,
    backgroundColor: theme.background,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    height: theme.size + 8
  }
});
//# sourceMappingURL=quill-toolbar.js.map
"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.QuillToolbar = void 0;
var _react = _interopRequireWildcard(require("react"));
var _reactNative = require("react-native");
var _themes = require("../constants/themes");
var _toolbarOptions = require("../constants/toolbar-options");
var _toolbarUtils = require("../utils/toolbar-utils");
var _selectionBar = require("./components/selection-bar");
var _toolSet = require("./components/tool-set");
var _toolbarContext = require("./components/toolbar-context");
var _toolbarSeparator = require("./components/toolbar-separator");
var _jsxRuntime = require("react/jsx-runtime");
function _getRequireWildcardCache(e) { if ("function" != typeof WeakMap) return null; var r = new WeakMap(), t = new WeakMap(); return (_getRequireWildcardCache = function (e) { return e ? t : r; })(e); }
function _interopRequireWildcard(e, r) { if (!r && e && e.__esModule) return e; if (null === e || "object" != typeof e && "function" != typeof e) return { default: e }; var t = _getRequireWildcardCache(r); if (t && t.has(e)) return t.get(e); var n = { __proto__: null }, a = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var u in e) if ("default" !== u && {}.hasOwnProperty.call(e, u)) { var i = a ? Object.getOwnPropertyDescriptor(e, u) : null; i && (i.get || i.set) ? Object.defineProperty(n, u, i) : n[u] = e[u]; } return n.default = e, t && t.set(e, n), n; }
class QuillToolbar extends _react.Component {
  static defaultProps = {
    theme: 'dark',
    separator: false
  };
  constructor(props) {
    super(props);
    this.state = {
      toolSets: [],
      formats: {},
      theme: _themes.lightTheme,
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
    let theme = _themes.lightTheme;
    if (this.props.theme === 'dark') {
      theme = _themes.darkTheme;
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
      toolbarOptions = _toolbarOptions.fullOptions;
    } else if (options === 'basic') {
      toolbarOptions = _toolbarOptions.basicOptions;
    } else {
      toolbarOptions = options;
    }
    const toolSets = (0, _toolbarUtils.getToolbarData)(toolbarOptions, custom?.icons, this.state.defaultFontFamily);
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
    return /*#__PURE__*/(0, _jsxRuntime.jsxs)(_toolbarContext.ToolbarProvider, {
      theme: theme,
      format: this.format,
      selectedFormats: formats,
      custom: custom,
      styles: styles,
      children: [showSelectionBar && /*#__PURE__*/(0, _jsxRuntime.jsx)(_selectionBar.SelectionBar, {}), /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.View, {
        style: toolbarStyle,
        children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.ScrollView, {
          horizontal: true,
          bounces: false,
          showsHorizontalScrollIndicator: false,
          scrollEnabled: scrollEnabled,
          children: toolSets.map((object, index) => {
            return object.length > 0 && /*#__PURE__*/(0, _jsxRuntime.jsxs)(_react.default.Fragment, {
              children: [/*#__PURE__*/(0, _jsxRuntime.jsx)(_toolSet.ToolSet, {
                tools: object
              }), separator && index < toolSets.length - 1 && /*#__PURE__*/(0, _jsxRuntime.jsx)(_toolbarSeparator.ToolbarSeparator, {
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
    if (container === 'avoiding-view') return /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.KeyboardAvoidingView, {
      onTouchStart: e => e.stopPropagation(),
      behavior: _reactNative.Platform.OS === 'ios' ? 'padding' : 'height',
      children: this.renderToolbar()
    });else if (container === false) return this.renderToolbar();else {
      const ContainerComponent = container;
      return /*#__PURE__*/(0, _jsxRuntime.jsx)(ContainerComponent, {
        children: this.renderToolbar()
      });
    }
  }
}
exports.QuillToolbar = QuillToolbar;
const makeStyles = theme => _reactNative.StyleSheet.create({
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
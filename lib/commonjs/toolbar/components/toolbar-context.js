"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.withToolbar = exports.useToolbar = exports.ToolbarProvider = exports.ToolbarConsumer = void 0;
var _react = _interopRequireWildcard(require("react"));
var _reactNative = require("react-native");
var _themes = require("../../constants/themes");
var _jsxRuntime = require("react/jsx-runtime");
function _getRequireWildcardCache(e) { if ("function" != typeof WeakMap) return null; var r = new WeakMap(), t = new WeakMap(); return (_getRequireWildcardCache = function (e) { return e ? t : r; })(e); }
function _interopRequireWildcard(e, r) { if (!r && e && e.__esModule) return e; if (null === e || "object" != typeof e && "function" != typeof e) return { default: e }; var t = _getRequireWildcardCache(r); if (t && t.has(e)) return t.get(e); var n = { __proto__: null }, a = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var u in e) if ("default" !== u && {}.hasOwnProperty.call(e, u)) { var i = a ? Object.getOwnPropertyDescriptor(e, u) : null; i && (i.get || i.set) ? Object.defineProperty(n, u, i) : n[u] = e[u]; } return n.default = e, t && t.set(e, n), n; }
const ToolbarContext = /*#__PURE__*/_react.default.createContext({
  apply: () => {},
  show: () => {},
  hide: () => {},
  selectedFormats: {},
  open: false,
  isSelected: () => false,
  theme: _themes.lightTheme,
  options: [],
  selectionName: '',
  getSelected: () => false
});
const ToolbarConsumer = exports.ToolbarConsumer = ToolbarContext.Consumer;
class ToolbarProvider extends _react.Component {
  constructor(props) {
    super(props);
    this.state = {
      open: false,
      isAnimating: false,
      options: [],
      name: ''
    };
    this.animatedValue = new _reactNative.Animated.Value(0);
  }
  show = (name, options) => {
    if (this.state.isAnimating) return;
    const {
      theme
    } = this.props;
    if (theme) {
      this.setState({
        options,
        name,
        isAnimating: true
      }, () => {
        _reactNative.Animated.timing(this.animatedValue, {
          toValue: 2 * theme.size + 14,
          duration: 200,
          easing: _reactNative.Easing.sin,
          useNativeDriver: false
        }).start(() => this.setState({
          open: true,
          isAnimating: false
        }));
      });
    }
  };
  hide = () => {
    if (this.state.isAnimating) return;
    const {
      theme
    } = this.props;
    if (theme) {
      this.setState({
        isAnimating: true
      }, () => {
        _reactNative.Animated.timing(this.animatedValue, {
          toValue: theme.size + 10,
          duration: 200,
          easing: _reactNative.Easing.linear,
          useNativeDriver: false
        }).start(() => {
          this.setState({
            name: '',
            open: false,
            options: [],
            isAnimating: false
          });
        });
      });
    }
  };
  componentDidMount() {
    const {
      theme
    } = this.props;
    this.animatedValue = new _reactNative.Animated.Value(theme.size + 10);
  }
  isSelected = (name, value = true) => {
    const {
      selectedFormats
    } = this.props;
    const selected = selectedFormats[name];
    return selected ? selected === value : value === false;
  };
  getSelected = name => {
    const {
      selectedFormats
    } = this.props;
    const selected = selectedFormats[name];
    return selected ? selected : false;
  };
  apply = (name, value) => {
    const {
      format,
      custom
    } = this.props;
    if (custom?.actions) custom.actions.find(x => x === name);
    if (custom?.actions && custom?.actions?.indexOf(name) > -1) {
      if (custom?.handler) custom.handler(name, value);
    } else {
      format(name, value);
    }
  };
  render() {
    const {
      selectedFormats,
      children,
      theme,
      styles
    } = this.props;
    const {
      open,
      options,
      name
    } = this.state;
    const defaultStyles = makeStyles(theme);
    const rootStyle = styles?.toolbar?.provider ? styles?.toolbar?.provider(defaultStyles.root) : defaultStyles.root;
    return /*#__PURE__*/(0, _jsxRuntime.jsx)(ToolbarContext.Provider, {
      value: {
        selectedFormats,
        apply: this.apply,
        isSelected: this.isSelected,
        theme,
        open,
        show: this.show,
        hide: this.hide,
        getSelected: this.getSelected,
        selectionName: name,
        options,
        styles
      },
      children: /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.Animated.View, {
        style: [rootStyle, {
          height: this.animatedValue
        }],
        children: children
      })
    });
  }
}
exports.ToolbarProvider = ToolbarProvider;
const makeStyles = theme => _reactNative.StyleSheet.create({
  root: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.color,
    position: 'relative',
    backgroundColor: theme.background,
    width: '100%'
  }
});
const withToolbar = MyComponent => {
  const WrappedComponent = /*#__PURE__*/_react.default.forwardRef((props, ref) => /*#__PURE__*/(0, _jsxRuntime.jsx)(ToolbarContext.Consumer, {
    children: context => /*#__PURE__*/(0, _jsxRuntime.jsx)(MyComponent, {
      ...props,
      ref: ref,
      apply: context.apply,
      selectedFormats: context.selectedFormats
    })
  }));
  return WrappedComponent;
};
exports.withToolbar = withToolbar;
const useToolbar = () => (0, _react.useContext)(ToolbarContext);
exports.useToolbar = useToolbar;
//# sourceMappingURL=toolbar-context.js.map
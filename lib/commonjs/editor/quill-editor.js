"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.default = void 0;
var React = _interopRequireWildcard(require("react"));
var _reactNative = require("react-native");
var _reactNativeWebview = require("react-native-webview");
var _editorUtils = require("../utils/editor-utils");
var _loading = require("./loading");
var _jsxRuntime = require("react/jsx-runtime");
function _getRequireWildcardCache(e) { if ("function" != typeof WeakMap) return null; var r = new WeakMap(), t = new WeakMap(); return (_getRequireWildcardCache = function (e) { return e ? t : r; })(e); }
function _interopRequireWildcard(e, r) { if (!r && e && e.__esModule) return e; if (null === e || "object" != typeof e && "function" != typeof e) return { default: e }; var t = _getRequireWildcardCache(r); if (t && t.has(e)) return t.get(e); var n = { __proto__: null }, a = Object.defineProperty && Object.getOwnPropertyDescriptor; for (var u in e) if ("default" !== u && {}.hasOwnProperty.call(e, u)) { var i = a ? Object.getOwnPropertyDescriptor(e, u) : null; i && (i.get || i.set) ? Object.defineProperty(n, u, i) : n[u] = e[u]; } return n.default = e, t && t.set(e, n), n; }
const dataDetectorTypes = ['none'];
class QuillEditor extends React.Component {
  _webview = /*#__PURE__*/React.createRef();
  ready = false;
  queued = [];
  requestId = 0;
  pending = new Map();
  constructor(props) {
    super(props);
    this.state = {
      webviewContent: this.getInitialHtml()
    };
    this._handlers = [];
    // Read props at dispatch time so rerenders don't leave stale callbacks.
    this.on('selection-change', data => this.props.onSelectionChange?.(data));
    this.on('editor-change', data => this.props.onEditorChange?.(data));
    this.on('text-change', data => this.props.onTextChange?.(data));
    this.on('html-change', data => this.props.onHtmlChange?.(data));
    this.on('dimensions-change', data => this.props.onDimensionsChange?.(data));
    this.on('blur', () => this.props.onBlur?.());
    this.on('focus', () => this.props.onFocus?.());
    this.on('composition-update', data => this.props.onCompositionUpdate?.(data));
  }
  getInitialHtml = () => {
    const {
      initialHtml = '',
      containerId = 'standalone-container',
      theme = {
        background: 'white',
        color: 'rgb(32, 35, 42)',
        placeholder: 'rgba(0,0,0,0.6)'
      },
      quill = {
        id: 'editor-container',
        placeholder: 'write here!',
        modules: {
          toolbar: false
        },
        theme: 'snow'
      },
      customFonts = [],
      customStyles = [],
      defaultFontFamily = undefined,
      customJS = '',
      readOnly = false
    } = this.props;
    return (0, _editorUtils.createHtml)({
      initialHtml,
      autoSize: this.props.autoSize,
      placeholder: quill.placeholder,
      theme: quill.theme ? quill.theme : 'snow',
      toolbar: JSON.stringify(quill.modules?.toolbar),
      clipboard: quill.modules?.clipboard,
      keyboard: quill.modules?.keyboard,
      editorId: quill.id ? quill.id : 'editor-container',
      defaultFontFamily,
      containerId,
      color: theme.color,
      fonts: customFonts,
      backgroundColor: theme.background,
      placeholderColor: theme.placeholder,
      customStyles,
      customJS,
      readOnly
    });
  };
  componentWillUnmount() {
    this.resetBridge('Quill editor unmounted');
  }
  resetBridge(reason) {
    this.ready = false;
    this.queued = [];
    for (const request of this.pending.values()) {
      request.reject(new Error(reason));
    }
    this.pending.clear();
  }
  postAwait(data) {
    const key = String(++this.requestId);
    const request = new Promise((resolve, reject) => {
      if (!this._webview.current) {
        reject(new Error('Quill WebView is unavailable'));
        return;
      }
      this.pending.set(key, {
        resolve,
        reject
      });
      this.send({
        ...data,
        key
      }, key);
    });
    const timer = setTimeout(() => {
      this.pending.get(key)?.reject(new Error(`Quill ${data.command} timed out`));
    }, 30000);
    return request.finally(() => {
      clearTimeout(timer);
      this.pending.delete(key);
      if (this.queued.length) {
        this.queued = this.queued.filter(item => item.key !== key);
      }
    });
  }
  post = obj => this.send(obj);

  // A native ref can exist long before the page installs its message listeners.
  send(obj, key) {
    const webview = this._webview.current;
    if (!webview) return;
    const json = JSON.stringify(obj);
    if (this.ready) webview.postMessage(json);else this.queued.push({
      json,
      key
    });
  }
  onMessage = event => {
    let message;
    try {
      message = JSON.parse(event.nativeEvent.data);
    } catch {
      return this.props.webview?.onMessage?.(event);
    }
    if (!message || typeof message.type !== 'string') {
      return this.props.webview?.onMessage?.(event);
    }
    const {
      autoSize
    } = this.props;
    const response = message.key ? this.pending.get(message.key) : undefined;
    switch (message.type) {
      case 'editor-load-error':
        this.resetBridge('Quill WebView could not initialize the editor');
        this.props.webview?.onMessage?.(event);
        break;
      case 'editor-ready':
        this.ready = true;
        for (const item of this.queued.splice(0)) {
          this._webview.current?.postMessage(item.json);
        }
        break;
      case 'dimensions-change':
        if (autoSize === true) this.setState({
          height: message.data.height
        });
        this._handlers.filter(x => x.event === message.type).forEach(item => item.handler(message.data));
        break;
      case 'format-change':
      case 'text-change':
      case 'selection-change':
      case 'html-change':
      case 'editor-change':
      case 'blur':
      case 'focus':
      case 'composition-update':
        this._handlers.filter(x => x.event === message.type).forEach(item => item.handler(message.data));
        break;
      case 'has-focus':
      case 'get-contents':
      case 'set-contents':
      case 'get-text':
      case 'get-length':
      case 'get-bounds':
      case 'get-selection':
      case 'get-dimensions':
      case 'get-html':
      case 'get-format':
      case 'get-leaf':
      case 'get-line':
      case 'get-semantic-html':
      case 'remove-format':
      case 'format-text':
        response?.resolve(message.data);
        break;
      case 'set-contents-error':
      case 'command-error':
        response?.reject(new Error(message.data?.message || 'Quill command failed'));
        this.props.webview?.onMessage?.(event);
        break;
      default:
        // Allow catching messages using the passed webview props
        if (this.props.webview?.onMessage) {
          this.props.webview?.onMessage(event);
        }
    }
  };
  blur = () => {
    this.post({
      command: 'blur'
    });
  };
  focus = () => {
    this.post({
      command: 'focus'
    });
    if (_reactNative.Platform.OS === 'android') {
      this._webview.current?.requestFocus();
    }
  };
  hasFocus = () => {
    return this.postAwait({
      command: 'hasFocus'
    });
  };
  enable = (enable = true) => {
    this.post({
      command: 'enable',
      value: enable
    });
  };
  disable = () => {
    this.post({
      command: 'enable',
      value: false
    });
  };
  update = () => {
    this.post({
      command: 'update'
    });
  };
  format = (name, value) => {
    this.post({
      command: 'format',
      name,
      value
    });
  };
  deleteText = (index, length) => {
    this.post({
      command: 'deleteText',
      index,
      length
    });
  };
  removeFormat = (index, length) => {
    return this.postAwait({
      command: 'removeFormat',
      index,
      length
    });
  };
  getDimensions = () => {
    return this.postAwait({
      command: 'getDimensions'
    });
  };
  getContents = (index, length) => {
    return this.postAwait({
      command: 'getContents',
      index,
      length
    });
  };
  getHtml = () => {
    return this.postAwait({
      command: 'getHtml'
    });
  };
  getLength = () => {
    return this.postAwait({
      command: 'getLength'
    });
  };
  getText = (index, length) => {
    return this.postAwait({
      command: 'getText',
      index,
      length
    });
  };
  getBounds = (index, length) => {
    return this.postAwait({
      command: 'getBounds',
      index,
      length
    });
  };
  getSelection = (focus = false) => {
    return this.postAwait({
      command: 'getSelection',
      focus
    });
  };
  setSelection = (index, length, source) => {
    this.post({
      command: 'setSelection',
      index,
      length,
      source
    });
  };
  insertEmbed = (index, type, value) => {
    this.post({
      command: 'insertEmbed',
      index,
      type,
      value
    });
  };
  insertText = (index, text, formats) => {
    this.post({
      command: 'insertText',
      index,
      text,
      formats
    });
  };
  setContents = delta => {
    return this.postAwait({
      command: 'setContents',
      delta
    });
  };
  setText = text => {
    this.post({
      command: 'setText',
      text
    });
  };
  setPlaceholder = text => {
    this.post({
      command: 'setPlaceholder',
      text
    });
  };
  updateContents = delta => {
    this.post({
      command: 'updateContents',
      delta
    });
  };
  getFormat = (index, length) => {
    return this.postAwait({
      command: 'getFormat',
      index,
      length
    });
  };
  getLeaf = index => {
    return this.postAwait({
      command: 'getLeaf',
      index
    });
  };
  getLine = index => {
    return this.postAwait({
      command: 'getLine',
      index
    });
  };
  getSemanticHTML = (index, length) => {
    return this.postAwait({
      command: 'getSemanticHTML',
      index,
      length
    });
  };
  formatText = (index, length, formats, source = 'api') => {
    return this.postAwait({
      command: 'formatText',
      index,
      length,
      formats,
      source
    });
  };
  on = (event, handler) => {
    this._handlers.push({
      event,
      handler
    });
  };
  off = (event, handler) => {
    const index = this._handlers.findIndex(x => x.event === event && x.handler === handler);
    if (index > -1) {
      this._handlers.splice(index, 1);
    }
  };
  dangerouslyPasteHTML = (index, html) => {
    this.post({
      command: 'dangerouslyPasteHTML',
      index,
      html
    });
  };
  renderWebview = (content, style, props = {}) => /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNativeWebview.WebView, {
    scrollEnabled: false,
    nestedScrollEnabled: true,
    hideKeyboardAccessoryView: true,
    keyboardDisplayRequiresUserAction: false,
    originWhitelist: ['*'],
    style: style,
    allowFileAccess: true,
    domStorageEnabled: false,
    automaticallyAdjustContentInsets: true,
    bounces: false,
    dataDetectorTypes: dataDetectorTypes,
    ...props,
    onLoadStart: event => {
      if (this.ready) this.resetBridge('Quill WebView reloaded');
      props.onLoadStart?.(event);
    },
    onError: event => {
      this.resetBridge('Quill WebView failed to load');
      props.onError?.(event);
    },
    onRenderProcessGone: event => {
      this.resetBridge('Quill WebView render process exited');
      props.onRenderProcessGone?.(event);
    },
    onContentProcessDidTerminate: event => {
      this.resetBridge('Quill WebView content process exited');
      props.onContentProcessDidTerminate?.(event);
    },
    javaScriptEnabled: true,
    source: {
      html: content
    },
    ref: this._webview,
    onMessage: this.onMessage
  });
  render() {
    const {
      webviewContent,
      height
    } = this.state;
    const {
      style,
      webview,
      container = false,
      loading = 'Please Wait ...',
      autoSize = false
    } = this.props;
    if (container === false) {
      if (!webviewContent) return /*#__PURE__*/(0, _jsxRuntime.jsx)(_reactNative.Text, {
        children: "Please wait..."
      });
      return this.renderWebview(webviewContent, style, webview);
    } else {
      const ContainerComponent = container === true ? _reactNative.View : container;
      return /*#__PURE__*/(0, _jsxRuntime.jsx)(ContainerComponent, {
        style: [style, autoSize && height ? {
          height
        } : {}],
        children: webviewContent ? this.renderWebview(webviewContent, styles.webView, webview) : typeof loading === 'string' ? /*#__PURE__*/(0, _jsxRuntime.jsx)(_loading.Loading, {
          text: loading
        }) : loading
      });
    }
  }
}
exports.default = QuillEditor;
let styles = _reactNative.StyleSheet.create({
  webView: {
    flexGrow: 1,
    borderWidth: 0
  }
});
//# sourceMappingURL=quill-editor.js.map
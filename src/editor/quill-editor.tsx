import * as React from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  WebView,
  type WebViewMessageEvent,
  type WebViewProps,
} from 'react-native-webview';
import type {
  CompositionUpdateData,
  DimensionsChangeData,
  EditorChangeData,
  EditorEventHandler,
  EditorEventType,
  HtmlChangeData,
  Range,
  SelectionChangeData,
  TextChangeData,
} from '../constants/editor-event';
import type {
  CustomFont,
  EditorMessage,
  GetLeafResponse,
  GetLineResponse,
  QuillConfig,
} from '../types';
import { createHtml } from '../utils/editor-utils';
import { Loading } from './loading';

const dataDetectorTypes = ['none'] satisfies WebViewProps['dataDetectorTypes'];

export interface EditorState {
  webviewContent: string | null;
  height?: number;
}

export interface EditorProps {
  autoSize?: boolean;
  style?: StyleProp<ViewStyle>;
  quill?: QuillConfig;
  customFonts?: Array<CustomFont>;
  defaultFontFamily?: string;
  initialHtml?: string;
  customStyles?: string[];
  /** @deprecated Both modes use the bundled custom Quill build. */
  import3rdParties?: 'local' | 'cdn';
  containerId?: string;
  theme?: { background: string; color: string; placeholder: string };
  loading?: string | React.ReactNode;
  container?: boolean | React.ComponentType;
  onSelectionChange?: (data: SelectionChangeData) => void;
  onTextChange?: (data: TextChangeData) => void;
  onHtmlChange?: (data: HtmlChangeData) => void;
  onEditorChange?: (data: EditorChangeData) => void;
  onDimensionsChange?: (data: DimensionsChangeData) => void;
  onCompositionUpdate?: (data: CompositionUpdateData) => void;
  webview?: WebViewProps;
  onBlur?: () => void;
  onFocus?: () => void;
  customJS?: string;
  readOnly?: boolean;
}

export default class QuillEditor extends React.Component<
  EditorProps,
  EditorState
> {
  private _webview = React.createRef<WebView>();
  private _handlers: Array<{
    event: EditorEventType;
    handler: EditorEventHandler;
  }>;
  private ready = false;
  private queued: Array<{ json: string; key?: string }> = [];
  private requestId = 0;
  private pending = new Map<
    string,
    {
      resolve: (data: any) => void;
      reject: (error: Error) => void;
    }
  >();

  constructor(props: EditorProps) {
    super(props);
    this.state = {
      webviewContent: this.getInitialHtml(),
    };

    this._handlers = [];
    // Read props at dispatch time so rerenders don't leave stale callbacks.
    this.on('selection-change', (data: SelectionChangeData) =>
      this.props.onSelectionChange?.(data)
    );
    this.on('editor-change', (data: EditorChangeData) =>
      this.props.onEditorChange?.(data)
    );
    this.on('text-change', (data: TextChangeData) =>
      this.props.onTextChange?.(data)
    );
    this.on('html-change', (data: HtmlChangeData) =>
      this.props.onHtmlChange?.(data)
    );
    this.on('dimensions-change', (data: DimensionsChangeData) =>
      this.props.onDimensionsChange?.(data)
    );
    this.on('blur', () => this.props.onBlur?.());
    this.on('focus', () => this.props.onFocus?.());
    this.on('composition-update', (data: CompositionUpdateData) =>
      this.props.onCompositionUpdate?.(data)
    );
  }

  private getInitialHtml = (): string => {
    const {
      initialHtml = '',
      containerId = 'standalone-container',
      theme = {
        background: 'white',
        color: 'rgb(32, 35, 42)',
        placeholder: 'rgba(0,0,0,0.6)',
      },
      quill = {
        id: 'editor-container',
        placeholder: 'write here!',
        modules: {
          toolbar: false,
        },
        theme: 'snow',
      },
      customFonts = [],
      customStyles = [],
      defaultFontFamily = undefined,
      customJS = '',
      readOnly = false,
    } = this.props;

    return createHtml({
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
      readOnly,
    });
  };

  componentWillUnmount() {
    this.resetBridge('Quill editor unmounted');
  }

  private resetBridge(reason: string) {
    this.ready = false;
    this.queued = [];
    for (const request of this.pending.values()) {
      request.reject(new Error(reason));
    }
    this.pending.clear();
  }

  private postAwait<T>(data: {
    command: string;
    [key: string]: unknown;
  }): Promise<T> {
    const key = String(++this.requestId);
    const request = new Promise<T>((resolve, reject) => {
      if (!this._webview.current) {
        reject(new Error('Quill WebView is unavailable'));
        return;
      }
      this.pending.set(key, { resolve, reject });
      this.send({ ...data, key }, key);
    });
    const timer = setTimeout(() => {
      this.pending
        .get(key)
        ?.reject(new Error(`Quill ${data.command} timed out`));
    }, 30000);
    return request.finally(() => {
      clearTimeout(timer);
      this.pending.delete(key);
      if (this.queued.length) {
        this.queued = this.queued.filter((item) => item.key !== key);
      }
    });
  }

  post = (obj: object) => this.send(obj);

  // A native ref can exist long before the page installs its message listeners.
  private send(obj: object, key?: string) {
    const webview = this._webview.current;
    if (!webview) return;
    const json = JSON.stringify(obj);
    if (this.ready) webview.postMessage(json);
    else this.queued.push({ json, key });
  }

  private onMessage = (event: WebViewMessageEvent) => {
    let message: EditorMessage;
    try {
      message = JSON.parse(event.nativeEvent.data);
    } catch {
      return this.props.webview?.onMessage?.(event);
    }
    if (!message || typeof message.type !== 'string') {
      return this.props.webview?.onMessage?.(event);
    }
    const { autoSize } = this.props;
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
        if (autoSize === true) this.setState({ height: message.data.height });
        this._handlers
          .filter((x) => x.event === message.type)
          .forEach((item) => item.handler(message.data));
        break;
      case 'format-change':
      case 'text-change':
      case 'selection-change':
      case 'html-change':
      case 'editor-change':
      case 'blur':
      case 'focus':
      case 'composition-update':
        this._handlers
          .filter((x) => x.event === message.type)
          .forEach((item) => item.handler(message.data));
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
        response?.reject(
          new Error(message.data?.message || 'Quill command failed')
        );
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
    this.post({ command: 'blur' });
  };

  focus = () => {
    this.post({ command: 'focus' });

    if (Platform.OS === 'android') {
      this._webview.current?.requestFocus();
    }
  };

  hasFocus = (): Promise<boolean> => {
    return this.postAwait<any>({ command: 'hasFocus' });
  };

  enable = (enable = true) => {
    this.post({ command: 'enable', value: enable });
  };

  disable = () => {
    this.post({ command: 'enable', value: false });
  };

  update = () => {
    this.post({ command: 'update' });
  };

  format = (name: string, value: any) => {
    this.post({ command: 'format', name, value });
  };

  deleteText = (index: number, length: number) => {
    this.post({ command: 'deleteText', index, length });
  };

  removeFormat = (index: number, length: number) => {
    return this.postAwait({ command: 'removeFormat', index, length });
  };

  getDimensions = (): Promise<any> => {
    return this.postAwait<any>({ command: 'getDimensions' });
  };

  getContents = (index?: number, length?: number): Promise<any> => {
    return this.postAwait<any>({ command: 'getContents', index, length });
  };

  getHtml = (): Promise<string> => {
    return this.postAwait<any>({ command: 'getHtml' });
  };

  getLength = (): Promise<number> => {
    return this.postAwait<any>({ command: 'getLength' });
  };

  getText = (index?: number, length?: number): Promise<string> => {
    return this.postAwait<any>({ command: 'getText', index, length });
  };

  getBounds = (
    index: number,
    length?: number
  ): Promise<{ left: number; top: number; height: number; width: number }> => {
    return this.postAwait<any>({ command: 'getBounds', index, length });
  };

  getSelection = (focus: boolean = false): Promise<Range | null> => {
    return this.postAwait({ command: 'getSelection', focus });
  };

  setSelection = (index: number, length?: number, source?: String) => {
    this.post({ command: 'setSelection', index, length, source });
  };

  insertEmbed = (index: number, type: string, value: any) => {
    this.post({ command: 'insertEmbed', index, type, value });
  };

  insertText = (index: number, text: string, formats?: Record<string, any>) => {
    this.post({ command: 'insertText', index, text, formats });
  };

  setContents = (delta: any): Promise<any> => {
    return this.postAwait<any>({ command: 'setContents', delta });
  };

  setText = (text: string) => {
    this.post({ command: 'setText', text });
  };

  setPlaceholder = (text: string) => {
    this.post({ command: 'setPlaceholder', text });
  };

  updateContents = (delta: any) => {
    this.post({ command: 'updateContents', delta });
  };

  getFormat = (
    index: { index: number; length: number } | number,
    length?: number
  ): Promise<Record<string, unknown>> => {
    return this.postAwait({ command: 'getFormat', index, length });
  };

  getLeaf = (index: number): Promise<GetLeafResponse | null> => {
    return this.postAwait({ command: 'getLeaf', index });
  };

  getLine = (index: number): Promise<GetLineResponse | null> => {
    return this.postAwait({ command: 'getLine', index });
  };

  getSemanticHTML = (
    index: number,
    length?: number
  ): Promise<string | null> => {
    return this.postAwait({ command: 'getSemanticHTML', index, length });
  };

  formatText = (
    index: number,
    length: number,
    formats: Record<string, unknown>,
    source: string = 'api'
  ): Promise<any> => {
    return this.postAwait({
      command: 'formatText',
      index,
      length,
      formats,
      source,
    });
  };

  on = (event: EditorEventType, handler: EditorEventHandler) => {
    this._handlers.push({ event, handler });
  };

  off = (event: EditorEventType, handler: Function) => {
    const index = this._handlers.findIndex(
      (x) => x.event === event && x.handler === handler
    );
    if (index > -1) {
      this._handlers.splice(index, 1);
    }
  };

  dangerouslyPasteHTML = (index: number, html: string) => {
    this.post({ command: 'dangerouslyPasteHTML', index, html });
  };

  renderWebview = (
    content: string,
    style: StyleProp<ViewStyle>,
    props: WebViewProps = {}
  ) => (
    <WebView
      scrollEnabled={false}
      nestedScrollEnabled={true}
      hideKeyboardAccessoryView={true}
      keyboardDisplayRequiresUserAction={false}
      originWhitelist={['*']}
      style={style}
      allowFileAccess={true}
      domStorageEnabled={false}
      automaticallyAdjustContentInsets={true}
      bounces={false}
      dataDetectorTypes={dataDetectorTypes}
      {...props}
      onLoadStart={(event) => {
        if (this.ready) this.resetBridge('Quill WebView reloaded');
        props.onLoadStart?.(event);
      }}
      onError={(event) => {
        this.resetBridge('Quill WebView failed to load');
        props.onError?.(event);
      }}
      onRenderProcessGone={(event) => {
        this.resetBridge('Quill WebView render process exited');
        props.onRenderProcessGone?.(event);
      }}
      onContentProcessDidTerminate={(event) => {
        this.resetBridge('Quill WebView content process exited');
        props.onContentProcessDidTerminate?.(event);
      }}
      javaScriptEnabled={true}
      source={{ html: content }}
      ref={this._webview}
      onMessage={this.onMessage}
    />
  );

  render() {
    const { webviewContent, height } = this.state;
    const {
      style,
      webview,
      container = false,
      loading = 'Please Wait ...',
      autoSize = false,
    } = this.props;
    if (container === false) {
      if (!webviewContent) return <Text>Please wait...</Text>;
      return this.renderWebview(webviewContent, style, webview);
    } else {
      const ContainerComponent = container === true ? View : container;
      return (
        <ContainerComponent
          style={[style, autoSize && height ? { height } : {}]}
        >
          {webviewContent ? (
            this.renderWebview(webviewContent, styles.webView, webview)
          ) : typeof loading === 'string' ? (
            <Loading text={loading} />
          ) : (
            loading
          )}
        </ContainerComponent>
      );
    }
  }
}

let styles = StyleSheet.create({
  webView: {
    flexGrow: 1,
    borderWidth: 0,
  },
});

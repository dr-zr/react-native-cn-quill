import * as React from 'react';
import { Platform, StyleSheet, Text, View, } from 'react-native';
import { WebView, } from 'react-native-webview';
import { createHtml } from '../utils/editor-utils';
import { Loading } from './loading';
export default class QuillEditor extends React.Component {
    _webview;
    _handlers;
    _promises;
    constructor(props) {
        super(props);
        this._webview = React.createRef();
        this.state = {
            webviewContent: this.getInitialHtml(),
        };
        this._handlers = [];
        this._promises = [];
        const { onSelectionChange, onEditorChange, onTextChange, onHtmlChange, onDimensionsChange, onBlur, onFocus, onCompositionUpdate, } = this.props;
        if (onSelectionChange) {
            this.on('selection-change', onSelectionChange);
        }
        if (onEditorChange) {
            this.on('editor-change', onEditorChange);
        }
        if (onTextChange) {
            this.on('text-change', onTextChange);
        }
        if (onHtmlChange) {
            this.on('html-change', onHtmlChange);
        }
        if (onDimensionsChange) {
            this.on('dimensions-change', onDimensionsChange);
        }
        if (onBlur) {
            this.on('blur', onBlur);
        }
        if (onFocus) {
            this.on('focus', onFocus);
        }
        if (onCompositionUpdate) {
            this.on('composition-update', onCompositionUpdate);
        }
    }
    getInitialHtml = () => {
        const { initialHtml = '', import3rdParties = 'local', containerId = 'standalone-container', theme = {
            background: 'white',
            color: 'rgb(32, 35, 42)',
            placeholder: 'rgba(0,0,0,0.6)',
        }, quill = {
            id: 'editor-container',
            placeholder: 'write here!',
            modules: {
                toolbar: false,
            },
            theme: 'snow',
        }, customFonts = [], customStyles = [], defaultFontFamily = undefined, customJS = '', readOnly = false, } = this.props;
        return createHtml({
            initialHtml,
            autoSize: this.props.autoSize,
            placeholder: quill.placeholder,
            theme: quill.theme ? quill.theme : 'snow',
            toolbar: JSON.stringify(quill.modules?.toolbar),
            clipboard: quill.modules?.clipboard,
            keyboard: quill.modules?.keyboard,
            libraries: import3rdParties,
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
    getKey() {
        var timestamp = new Date().getUTCMilliseconds();
        return `${timestamp}${Math.random()}`;
    }
    postAwait(data) {
        const key = this.getKey();
        let resolveFn;
        resolveFn = () => { };
        const promise = new Promise((resolve) => {
            resolveFn = resolve;
        });
        const resp = {
            key,
            resolve: resolveFn,
        };
        this._promises.push(resp);
        this.post({ ...data, key });
        return promise;
    }
    post = (obj) => {
        const jsonString = JSON.stringify(obj);
        this._webview.current?.postMessage(jsonString);
    };
    toMessage = (data) => {
        const message = JSON.parse(data);
        return message;
    };
    onMessage = (event) => {
        const message = this.toMessage(event.nativeEvent.data);
        const { autoSize } = this.props;
        const response = message.key
            ? this._promises.find((x) => x.key === message.key)
            : undefined;
        switch (message.type) {
            case 'dimensions-change':
                if (autoSize === true)
                    this.setState({ height: message.data.height });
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
                if (response) {
                    response.resolve(message.data);
                    this._promises = this._promises.filter((x) => x.key !== message.key);
                }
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
    hasFocus = () => {
        return this.postAwait({ command: 'hasFocus' });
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
    format = (name, value) => {
        this.post({ command: 'format', name, value });
    };
    deleteText = (index, length) => {
        this.post({ command: 'deleteText', index, length });
    };
    removeFormat = (index, length) => {
        return this.postAwait({ command: 'removeFormat', index, length });
    };
    getDimensions = () => {
        return this.postAwait({ command: 'getDimensions' });
    };
    getContents = (index, length) => {
        return this.postAwait({ command: 'getContents', index, length });
    };
    getHtml = () => {
        return this.postAwait({ command: 'getHtml' });
    };
    getLength = () => {
        return this.postAwait({ command: 'getLength' });
    };
    getText = (index, length) => {
        return this.postAwait({ command: 'getText', index, length });
    };
    getBounds = (index, length) => {
        return this.postAwait({ command: 'getBounds', index, length });
    };
    getSelection = (focus = false) => {
        return this.postAwait({ command: 'getSelection', focus });
    };
    setSelection = (index, length, source) => {
        this.post({ command: 'setSelection', index, length, source });
    };
    insertEmbed = (index, type, value) => {
        this.post({ command: 'insertEmbed', index, type, value });
    };
    insertText = (index, text, formats) => {
        this.post({ command: 'insertText', index, text, formats });
    };
    setContents = (delta) => {
        return this.postAwait({ command: 'setContents', delta });
    };
    setText = (text) => {
        this.post({ command: 'setText', text });
    };
    setPlaceholder = (text) => {
        this.post({ command: 'setPlaceholder', text });
    };
    updateContents = (delta) => {
        this.post({ command: 'updateContents', delta });
    };
    getFormat = (index, length) => {
        return this.postAwait({ command: 'getFormat', index, length });
    };
    getLeaf = (index) => {
        return this.postAwait({ command: 'getLeaf', index });
    };
    getLine = (index) => {
        return this.postAwait({ command: 'getLine', index });
    };
    getSemanticHTML = (index, length) => {
        return this.postAwait({ command: 'getSemanticHTML', index, length });
    };
    formatText = (index, length, formats, source = 'api') => {
        return this.postAwait({
            command: 'formatText',
            index,
            length,
            formats,
            source,
        });
    };
    on = (event, handler) => {
        this._handlers.push({ event, handler });
    };
    off = (event, handler) => {
        const index = this._handlers.findIndex((x) => x.event === event && x.handler === handler);
        if (index > -1) {
            this._handlers.splice(index, 1);
        }
    };
    dangerouslyPasteHTML = (index, html) => {
        this.post({ command: 'dangerouslyPasteHTML', index, html });
    };
    renderWebview = (content, style, props = {}) => (<WebView scrollEnabled={false} nestedScrollEnabled={true} hideKeyboardAccessoryView={true} keyboardDisplayRequiresUserAction={false} originWhitelist={['*']} style={style} onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.warn('WebView error: ', nativeEvent);
        }} allowFileAccess={true} domStorageEnabled={false} automaticallyAdjustContentInsets={true} bounces={false} dataDetectorTypes="none" {...props} javaScriptEnabled={true} source={{ html: content }} ref={this._webview} onMessage={this.onMessage}/>);
    render() {
        const { webviewContent, height } = this.state;
        const { style, webview, container = false, loading = 'Please Wait ...', autoSize = false, } = this.props;
        if (container === false) {
            if (!webviewContent)
                return <Text>Please wait...</Text>;
            return this.renderWebview(webviewContent, style, webview);
        }
        else {
            const ContainerComponent = container === true ? View : container;
            return (<ContainerComponent style={[style, autoSize && height ? { height } : {}]}>
          {webviewContent ? (this.renderWebview(webviewContent, styles.webView, webview)) : typeof loading === 'string' ? (<Loading text={loading}/>) : (loading)}
        </ContainerComponent>);
        }
    }
}
let styles = StyleSheet.create({
    webView: {
        flexGrow: 1,
        borderWidth: 0,
    },
});

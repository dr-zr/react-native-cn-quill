import * as React from 'react';
import { type StyleProp, type ViewStyle } from 'react-native';
import { type WebViewProps } from 'react-native-webview';
import type { CompositionUpdateData, DimensionsChangeData, EditorChangeData, EditorEventHandler, EditorEventType, HtmlChangeData, Range, SelectionChangeData, TextChangeData } from '../constants/editor-event';
import type { CustomFont, GetLeafResponse, GetLineResponse, QuillConfig } from '../types';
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
    theme?: {
        background: string;
        color: string;
        placeholder: string;
    };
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
export default class QuillEditor extends React.Component<EditorProps, EditorState> {
    private _webview;
    private _handlers;
    private ready;
    private queued;
    private requestId;
    private pending;
    constructor(props: EditorProps);
    private getInitialHtml;
    componentWillUnmount(): void;
    private resetBridge;
    private postAwait;
    post: (obj: object) => void;
    private send;
    private onMessage;
    blur: () => void;
    focus: () => void;
    hasFocus: () => Promise<boolean>;
    enable: (enable?: boolean) => void;
    disable: () => void;
    update: () => void;
    format: (name: string, value: any) => void;
    deleteText: (index: number, length: number) => void;
    removeFormat: (index: number, length: number) => Promise<unknown>;
    getDimensions: () => Promise<any>;
    getContents: (index?: number, length?: number) => Promise<any>;
    getHtml: () => Promise<string>;
    getLength: () => Promise<number>;
    getText: (index?: number, length?: number) => Promise<string>;
    getBounds: (index: number, length?: number) => Promise<{
        left: number;
        top: number;
        height: number;
        width: number;
    }>;
    getSelection: (focus?: boolean) => Promise<Range | null>;
    setSelection: (index: number, length?: number, source?: String) => void;
    insertEmbed: (index: number, type: string, value: any) => void;
    insertText: (index: number, text: string, formats?: Record<string, any>) => void;
    setContents: (delta: any) => Promise<any>;
    setText: (text: string) => void;
    setPlaceholder: (text: string) => void;
    updateContents: (delta: any) => void;
    getFormat: (index: {
        index: number;
        length: number;
    } | number, length?: number) => Promise<Record<string, unknown>>;
    getLeaf: (index: number) => Promise<GetLeafResponse | null>;
    getLine: (index: number) => Promise<GetLineResponse | null>;
    getSemanticHTML: (index: number, length?: number) => Promise<string | null>;
    formatText: (index: number, length: number, formats: Record<string, unknown>, source?: string) => Promise<any>;
    on: (event: EditorEventType, handler: EditorEventHandler) => void;
    off: (event: EditorEventType, handler: Function) => void;
    dangerouslyPasteHTML: (index: number, html: string) => void;
    renderWebview: (content: string, style: StyleProp<ViewStyle>, props?: WebViewProps) => React.JSX.Element;
    render(): React.JSX.Element;
}
//# sourceMappingURL=quill-editor.d.ts.map
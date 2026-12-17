import React, { Component, type PropsWithChildren } from 'react';
import type QuillEditor from '../editor/quill-editor';
import type { ColorListData, CustomStyles, TextListData, ToggleData, ToolbarCustom, ToolbarTheme } from '../types';
interface QuillToolbarProps {
    options: Array<Array<string | object> | string | object> | 'full' | 'basic';
    styles?: CustomStyles;
    editor: React.RefObject<QuillEditor | null>;
    theme: ToolbarTheme | 'dark' | 'light';
    separator?: boolean;
    custom?: ToolbarCustom;
    container?: false | 'avoiding-view' | React.ComponentType<PropsWithChildren>;
    showSelectionBar?: boolean;
    scrollEnabled?: boolean;
}
interface ToolbarState {
    toolSets: Array<Array<ToggleData | TextListData | ColorListData>>;
    formats: object;
    theme: ToolbarTheme;
    defaultFontFamily?: string;
}
export declare class QuillToolbar extends Component<QuillToolbarProps, ToolbarState> {
    static defaultProps: {
        theme: string;
        separator: boolean;
    };
    constructor(props: QuillToolbarProps);
    editor?: QuillEditor;
    private mounted;
    componentDidMount(): void;
    componentDidUpdate(prevProps: QuillToolbarProps, prevState: ToolbarState): void;
    changeTheme(): void;
    private prepareIconset;
    componentWillUnmount(): void;
    private listenToEditor;
    private onFormatChange;
    private format;
    renderToolbar: () => React.JSX.Element;
    render(): React.JSX.Element;
}
export {};
//# sourceMappingURL=quill-toolbar.d.ts.map
import type { CustomFont } from '../types';
export declare const getFontName: (font: string) => string;
interface CreateHtmlArgs {
    initialHtml?: string;
    placeholder: string;
    toolbar: string;
    clipboard?: string;
    keyboard?: string;
    theme: 'snow' | 'bubble';
    editorId: string;
    autoSize?: boolean;
    containerId: string;
    color: string;
    backgroundColor: string;
    placeholderColor: string;
    customStyles: string[];
    fonts: Array<CustomFont>;
    defaultFontFamily?: string;
    customJS?: string;
    readOnly?: boolean;
}
export declare const createHtml: (args?: CreateHtmlArgs) => string;
export {};
//# sourceMappingURL=editor-utils.d.ts.map
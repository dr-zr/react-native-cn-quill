import React, { Component, type PropsWithChildren } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { FormatChangeData } from '../constants/editor-event';
import { darkTheme, lightTheme } from '../constants/themes';
import { basicOptions, fullOptions } from '../constants/toolbar-options';
import type QuillEditor from '../editor/quill-editor';
import type {
  ColorListData,
  CustomStyles,
  TextListData,
  ToggleData,
  ToolbarCustom,
  ToolbarTheme,
} from '../types';
import { getToolbarData } from '../utils/toolbar-utils';
import { SelectionBar } from './components/selection-bar';
import { ToolSet } from './components/tool-set';
import { ToolbarProvider } from './components/toolbar-context';
import { ToolbarSeparator } from './components/toolbar-separator';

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

export class QuillToolbar extends Component<QuillToolbarProps, ToolbarState> {
  public static defaultProps = {
    theme: 'dark',
    separator: false,
  };

  constructor(props: QuillToolbarProps) {
    super(props);
    this.state = {
      toolSets: [],
      formats: {},
      theme: lightTheme,
      defaultFontFamily: undefined,
    };
  }

  editor?: QuillEditor;
  private mounted = false;

  componentDidMount() {
    this.mounted = true;
    this.listenToEditor();
    this.prepareIconset();
    this.changeTheme();
  }

  componentDidUpdate(prevProps: QuillToolbarProps, prevState: ToolbarState) {
    this.listenToEditor();
    if (
      prevProps.custom?.icons !== this.props.custom?.icons ||
      prevProps.options !== this.props.options ||
      prevState.defaultFontFamily !== this.state.defaultFontFamily
    ) {
      this.prepareIconset();
    }
    if (prevProps.theme !== this.props.theme) {
      this.changeTheme();
    }
  }

  changeTheme() {
    let theme: ToolbarTheme = lightTheme;

    if (this.props.theme === 'dark') {
      theme = darkTheme;
    } else if (this.props.theme !== 'light') {
      theme = this.props.theme;
    }
    this.setState({ theme });
  }

  private prepareIconset = () => {
    const { options, custom } = this.props;
    let toolbarOptions: Array<Array<string | object> | string | object> = [];
    if (options === 'full') {
      toolbarOptions = fullOptions;
    } else if (options === 'basic') {
      toolbarOptions = basicOptions;
    } else {
      toolbarOptions = options;
    }
    const toolSets = getToolbarData(
      toolbarOptions,
      custom?.icons,
      this.state.defaultFontFamily
    );
    this.setState({ toolSets });
  };

  componentWillUnmount() {
    this.mounted = false;
    this.editor?.off('format-change', this.onFormatChange);
    this.editor = undefined;
  }

  private listenToEditor() {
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
        defaultFontFamily: current?.props.defaultFontFamily,
      });
    });
  }

  private onFormatChange = (data: FormatChangeData) => {
    this.setState({ formats: data.formats });
  };

  private format = (name: string, value: any) => {
    this.props.editor.current?.format(name, value);
  };

  renderToolbar = () => {
    const { styles, custom, showSelectionBar, scrollEnabled, separator } =
      this.props;
    const { toolSets, theme, formats } = this.state;
    const defaultStyles = makeStyles(theme);

    const toolbarStyle = styles?.toolbar?.root
      ? styles?.toolbar?.root(defaultStyles.toolbar)
      : defaultStyles.toolbar;
    return (
      <ToolbarProvider
        theme={theme}
        format={this.format}
        selectedFormats={formats}
        custom={custom}
        styles={styles}
      >
        {showSelectionBar && <SelectionBar />}
        <View style={toolbarStyle}>
          <ScrollView
            horizontal={true}
            bounces={false}
            showsHorizontalScrollIndicator={false}
            scrollEnabled={scrollEnabled}
          >
            {toolSets.map((object, index) => {
              return (
                object.length > 0 && (
                  <React.Fragment key={index}>
                    <ToolSet tools={object} />
                    {separator && index < toolSets.length - 1 && (
                      <ToolbarSeparator color={theme.color} />
                    )}
                  </React.Fragment>
                )
              );
            })}
          </ScrollView>
        </View>
      </ToolbarProvider>
    );
  };

  render() {
    const { container = 'avoiding-view' } = this.props;
    if (container === 'avoiding-view')
      return (
        <KeyboardAvoidingView
          onTouchStart={(e) => e.stopPropagation()}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {this.renderToolbar()}
        </KeyboardAvoidingView>
      );
    else if (container === false) return this.renderToolbar();
    else {
      const ContainerComponent = container;
      return <ContainerComponent>{this.renderToolbar()}</ContainerComponent>;
    }
  }
}

const makeStyles = (theme: ToolbarTheme) =>
  StyleSheet.create({
    toolbar: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      width: '100%',
      padding: 2,
      backgroundColor: theme.background,
      flexDirection: 'row',
      justifyContent: 'flex-start',
      height: theme.size + 8,
    },
  });

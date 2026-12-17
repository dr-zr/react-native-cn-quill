import React, { Component } from 'react';
import { Dimensions, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, } from 'react-native';
import { darkTheme, lightTheme } from '../constants/themes';
import { basicOptions, fullOptions } from '../constants/toolbar-options';
import { getToolbarData } from '../utils/toolbar-utils';
import { SelectionBar } from './components/selection-bar';
import { ToolSet } from './components/tool-set';
import { ToolbarProvider } from './components/toolbar-context';
import { ToolbarSeparator } from './components/toolbar-separator';
const WIDTH = Dimensions.get('window').width;
export class QuillToolbar extends Component {
    static defaultProps = {
        theme: 'dark',
        separator: false,
    };
    constructor(props) {
        super(props);
        this.state = {
            toolSets: [],
            formats: {},
            theme: lightTheme,
            defaultFontFamily: undefined,
        };
    }
    editor;
    componentDidMount() {
        this.listenToEditor();
        this.prepareIconset();
        this.changeTheme();
    }
    componentDidUpdate(prevProps, prevState) {
        if (prevProps.options !== this.props.options ||
            prevState.defaultFontFamily !== this.state.defaultFontFamily) {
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
        }
        else if (this.props.theme !== 'light') {
            theme = this.props.theme;
        }
        this.setState({ theme });
    }
    prepareIconset = () => {
        const { options, custom } = this.props;
        let toolbarOptions = [];
        if (options === 'full') {
            toolbarOptions = fullOptions;
        }
        else if (options === 'basic') {
            toolbarOptions = basicOptions;
        }
        else {
            toolbarOptions = options;
        }
        const toolSets = getToolbarData(toolbarOptions, custom?.icons, this.state.defaultFontFamily);
        this.setState({ toolSets });
    };
    listenToEditor = () => {
        setTimeout(() => {
            const { editor: { current }, } = this.props;
            if (current) {
                this.editor = current;
                current.on('format-change', this.onFormatChange);
                if (this.editor?.props.defaultFontFamily) {
                    this.setState({
                        defaultFontFamily: this.editor?.props.defaultFontFamily,
                    });
                }
            }
        }, 200);
    };
    onFormatChange = (data) => {
        this.setState({ formats: data.formats });
    };
    format = (name, value) => {
        this.editor?.format(name, value);
    };
    renderToolbar = () => {
        const { styles, custom, showSelectionBar, scrollEnabled, separator } = this.props;
        const { toolSets, theme, formats } = this.state;
        const defaultStyles = makeStyles(theme);
        const toolbarStyle = styles?.toolbar?.root
            ? styles?.toolbar?.root(defaultStyles.toolbar)
            : defaultStyles.toolbar;
        return (<ToolbarProvider theme={theme} format={this.format} selectedFormats={formats} custom={custom} styles={styles}>
        {showSelectionBar && <SelectionBar />}
        <View style={toolbarStyle}>
          <ScrollView horizontal={true} bounces={false} showsHorizontalScrollIndicator={false} scrollEnabled={scrollEnabled}>
            {toolSets.map((object, index) => {
                return (object.length > 0 && (<React.Fragment key={index}>
                    <ToolSet tools={object}/>
                    {separator && toolSets.length > index && (<ToolbarSeparator color={theme.color}/>)}
                  </React.Fragment>));
            })}
          </ScrollView>
        </View>
      </ToolbarProvider>);
    };
    render() {
        const { container = 'avoiding-view' } = this.props;
        if (container === 'avoiding-view')
            return (<KeyboardAvoidingView onTouchStart={(e) => e.stopPropagation()} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          {this.renderToolbar()}
        </KeyboardAvoidingView>);
        else if (container === false)
            return this.renderToolbar();
        else {
            const ContainerComponent = container;
            return <ContainerComponent>{this.renderToolbar()}</ContainerComponent>;
        }
    }
}
const makeStyles = (theme) => StyleSheet.create({
    toolbar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: WIDTH,
        padding: 2,
        backgroundColor: theme.background,
        flexDirection: 'row',
        justifyContent: 'flex-start',
        height: theme.size + 8,
    },
});

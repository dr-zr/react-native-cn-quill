import { JSDOM, VirtualConsole } from 'jsdom';
import QuillEditor from '../editor/quill-editor';

jest.mock('react-native-webview', () => ({ WebView: 'WebView' }));

function setup(import3rdParties?: 'cdn' | 'local') {
  const onError = jest.fn();
  const editor = new QuillEditor({ import3rdParties });
  const props = editor.renderWebview(
    editor.state.webviewContent!,
    {},
    { onError }
  ).props;
  const postMessage = jest.fn();
  Object.assign(props.ref, { current: { postMessage } });
  const receive = (data: string) => props.onMessage({ nativeEvent: { data } });
  return { editor, props, postMessage, receive, onError };
}

function loadEditor(
  { props, postMessage, receive }: ReturnType<typeof setup>,
  target: 'document' | 'window'
) {
  const errors = jest.fn();
  const dom = new JSDOM(props.source.html, {
    runScripts: 'dangerously',
    virtualConsole: new VirtualConsole().on('jsdomError', errors),
    beforeParse(window) {
      // jsdom has no layout engine or legacy editing commands.
      window.Range.prototype.getBoundingClientRect = () => new window.DOMRect();
      window.document.execCommand = () => false;
      window.ReactNativeWebView = { postMessage: receive };
      postMessage.mockImplementation((data: string) => {
        (target === 'document' ? window.document : window).dispatchEvent(
          new window.MessageEvent('message', { data })
        );
      });
    },
  });
  return { dom, errors };
}

it('preserves early commands and reads real content via document events', async () => {
  const bridge = setup();
  const { editor, postMessage } = bridge;
  editor.setText('Draft');
  editor.insertText(5, '!');
  const text = editor.getText();
  expect(postMessage).not.toHaveBeenCalled();
  const { dom, errors } = loadEditor(bridge, 'document');
  try {
    expect(errors).not.toHaveBeenCalled();
    await expect(text).resolves.toBe('Draft!\n');
    await expect(editor.getLine(0)).resolves.toMatchObject({
      tag: 'P',
      text: 'Draft!',
    });
    await expect(editor.getLeaf(0)).resolves.toMatchObject({
      text: 'Draft!',
      length: 6,
    });
    await expect(editor.getLine(500)).resolves.toBeNull();
    await expect(editor.getLeaf(500)).resolves.toBeNull();
    await editor.formatText(0, 5, { bold: true });
    await expect(editor.getFormat(0, 5)).resolves.toMatchObject({ bold: true });
    await expect(editor.getHtml()).resolves.toContain('<strong>Draft</strong>');
    expect(errors).not.toHaveBeenCalled();
  } finally {
    editor.componentWillUnmount();
    await new Promise((resolve) => setTimeout(resolve, 0));
    dom.window.close();
  }
});

it('does not replay timed-out writes when the editor eventually loads', async () => {
  jest.useFakeTimers();
  try {
    const { editor, postMessage, receive } = setup();
    const write = editor.setContents({ ops: [] });
    jest.advanceTimersByTime(30000);
    await expect(write).rejects.toThrow(/timed out/);
    receive('{"type":"editor-ready"}');
    expect(postMessage).not.toHaveBeenCalled();
  } finally {
    jest.useRealTimers();
  }
});

it('rejects pending reads on load failure and preserves the consumer callback', async () => {
  const { editor, props, onError } = setup();
  const read = editor.getText();
  const event = { nativeEvent: { description: 'Loading failed' } };
  props.onError(event);
  expect(onError).toHaveBeenCalledWith(event);
  await expect(read).rejects.toThrow(/WebView/);
});

it.each(['onRenderProcessGone', 'onContentProcessDidTerminate', 'onLoadStart'])(
  'cancels old requests and accepts new work after %s',
  async (event) => {
    const { editor, props, postMessage, receive } = setup();
    receive('{"type":"editor-ready"}');
    const read = editor.getText();
    props[event]({ nativeEvent: {} });
    await expect(read).rejects.toThrow(/WebView/);
    const next = editor.getText();
    expect(postMessage).toHaveBeenCalledTimes(1);
    receive('{"type":"editor-ready"}');
    const [oldKey, newKey] = postMessage.mock.calls.map(
      ([data]) => JSON.parse(data).key
    );
    receive(JSON.stringify({ type: 'get-text', key: oldKey, data: 'stale' }));
    receive(JSON.stringify({ type: 'get-text', key: newKey, data: 'new' }));
    await expect(next).resolves.toBe('new');
  }
);

it('round trips formatted ranges and cursor queries via window events', async () => {
  const bridge = setup();
  const { editor } = bridge;
  const { dom, errors } = loadEditor(bridge, 'window');
  try {
    expect(errors).not.toHaveBeenCalled();
    await editor.setContents({
      ops: [
        { insert: 'bold', attributes: { bold: true } },
        { insert: ' regular\n' },
      ],
    });
    await expect(
      editor.getFormat({ index: 0, length: 4 })
    ).resolves.toMatchObject({ bold: true });
    await expect(editor.getFormat(2)).resolves.toMatchObject({ bold: true });
    await expect(editor.getFormat(7)).resolves.toEqual({});
  } finally {
    editor.componentWillUnmount();
    await new Promise((resolve) => setTimeout(resolve, 0));
    dom.window.close();
  }
});

it.each(['snow', 'bubble'] as const)(
  'bundles identical %s assets regardless of connectivity',
  (theme) => {
    const html = (import3rdParties?: 'local' | 'cdn') =>
      new QuillEditor({
        import3rdParties,
        quill: { theme, placeholder: 'Draft' },
      }).state.webviewContent!;
    expect(html('cdn') === html('local')).toBe(true);
    expect(html() === html('local')).toBe(true);
    const dom = new JSDOM(html('cdn'));
    try {
      expect(
        dom.window.document.querySelector('script[src], link[rel="stylesheet"]')
      ).toBeNull();
      expect(dom.window.document.querySelector('style')?.textContent).toContain(
        '.ql-' + theme
      );
    } finally {
      dom.window.close();
    }
  }
);

it.each(['local', 'cdn'] as const)(
  'supports custom Quill 2 lists and semantic HTML in %s mode',
  async (mode) => {
    const bridge = setup(mode);
    const { dom, errors } = loadEditor(bridge, 'document');
    try {
      expect(errors).not.toHaveBeenCalled();
      expect(dom.window.Quill.version).toBe('2.0.2');
      await bridge.editor.setContents({
        ops: [
          { insert: 'First' },
          { insert: '\n', attributes: { list: 'bullet' } },
        ],
      });
      await expect(bridge.editor.getLine(0)).resolves.toMatchObject({
        tag: 'LI',
        attributes: { 'data-list': 'bullet' },
      });
      await expect(bridge.editor.getSemanticHTML(0)).resolves.toContain('<ul>');
      expect(errors).not.toHaveBeenCalled();
    } finally {
      bridge.editor.componentWillUnmount();
      await new Promise((resolve) => setTimeout(resolve, 0));
      dom.window.close();
    }
  }
);

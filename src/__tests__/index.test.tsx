import { runInNewContext } from 'node:vm';
import { create_quill } from '../constants/editor/create_quill';
import QuillEditor from '../editor/quill-editor';
import { editor_js } from '../constants/editor/editor_js';

jest.mock('react-native-webview', () => ({ WebView: 'WebView' }));

function setup() {
  const onMessage = jest.fn();
  const editor = new QuillEditor({ webview: { onMessage } });
  const postMessage = jest.fn();
  const { ref, onMessage: receiveMessage } = editor.renderWebview('', {}).props;
  const receive = (data: string) => receiveMessage({ nativeEvent: { data } });
  Object.assign(ref, { current: { postMessage } });
  return { editor, postMessage, receive, onMessage };
}

// Run the actual embedded script with a small Quill and DOM fixture.
function connect({ postMessage, receive }: ReturnType<typeof setup>) {
  const quill = {
    on: jest.fn(),
    update: jest.fn(),
    getText: jest.fn(),
    root: { addEventListener: jest.fn() },
    getFormat: jest.fn(() => ({ bold: true })),
    setContents: jest.fn(() => {
      throw new Error('invalid delta');
    }),
  };
  const document = {
    addEventListener: (_: string, handler: (event: { data: string }) => void) =>
      postMessage.mockImplementation((data: string) => handler({ data })),
  };
  const window = {
    addEventListener: jest.fn(),
    ReactNativeWebView: { postMessage: receive },
  };
  const script = editor_js.replace(/<\/?script>/g, '');
  runInNewContext(script, { quill, document, window, setTimeout: jest.fn() });
  return quill;
}

beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(() => {
  jest.useRealTimers();
});

it('answers both range and cursor format queries without a separate length', async () => {
  const bridge = setup();
  const quill = connect(bridge);
  const range = { index: 3, length: 2 };
  const requests = [bridge.editor.getFormat(range), bridge.editor.getFormat(5)];
  expect(quill.getFormat).toHaveBeenCalledTimes(2);
  await expect(Promise.all(requests)).resolves.toEqual([
    { bold: true },
    { bold: true },
  ]);
  expect(jest.getTimerCount()).toBe(0);
});

it('rejects failed writes instead of reporting an empty success', async () => {
  const bridge = setup();
  connect(bridge);
  await expect(bridge.editor.setContents({})).rejects.toThrow('invalid delta');
  expect(bridge.onMessage).toHaveBeenCalledTimes(1);
});

it('keeps simultaneous reads separate when replies arrive out of order', async () => {
  const { editor, postMessage, receive } = setup();
  receive('{"type":"editor-ready"}');
  const reads = [editor.getText(), editor.getText()];
  const [first, second] = postMessage.mock.calls.map(([data]) =>
    JSON.parse(data)
  );
  for (const [request, data] of [
    [second, 'B'],
    [first, 'A'],
  ]) {
    receive(JSON.stringify({ type: 'get-text', key: request.key, data }));
  }
  await expect(Promise.all(reads)).resolves.toEqual(['A', 'B']);
  expect(jest.getTimerCount()).toBe(0);
});

it('passes non-editor messages through without crashing', () => {
  const { receive, onMessage } = setup();
  for (const data of ['plain text', 'null', '{"type":"custom"}']) receive(data);
  expect(onMessage).toHaveBeenCalledTimes(3);
});

it('rejects unanswered requests and clears timers on unmount', async () => {
  const { editor } = setup();
  const timeout = editor.getText();
  jest.advanceTimersByTime(30000);
  await expect(timeout).rejects.toThrow(/timed out/i);
  const pending = editor.getLength();
  editor.componentWillUnmount();
  await expect(pending).rejects.toThrow(/unmounted/i);
  expect(jest.getTimerCount()).toBe(0);
});

it('rejects reads without a WebView', async () => {
  const editor = new QuillEditor({});
  await expect(editor.getText()).rejects.toThrow(/WebView/);
});

it('propagates command errors immediately and recovers on the next read', async () => {
  const bridge = setup();
  const quill = connect(bridge);
  quill.getText
    .mockImplementationOnce(() => {
      throw new Error('read failed');
    })
    .mockReturnValue('next');
  await expect(bridge.editor.getText()).rejects.toThrow('read failed');
  await expect(bridge.editor.getText()).resolves.toBe('next');
  expect(jest.getTimerCount()).toBe(0);
});

it('dispatches update to the embedded editor', () => {
  const bridge = setup();
  const quill = connect(bridge);
  bridge.editor.update();
  expect(quill.update).toHaveBeenCalledTimes(1);
});

it('uses current props without losing manually registered listeners', () => {
  const { editor, receive } = setup();
  const initial = jest.fn();
  const next = jest.fn();
  const listener = jest.fn();
  const change = JSON.stringify({
    type: 'text-change',
    data: { source: 'user' },
  });
  editor.on('text-change', listener);
  Object.assign(editor, { props: { onTextChange: initial } });
  receive(change);
  Object.assign(editor, { props: { onTextChange: next } });
  receive(change);
  editor.off('text-change', listener);
  receive(change);
  expect(initial).toHaveBeenCalledTimes(1);
  expect(next).toHaveBeenCalledTimes(2);
  expect(listener).toHaveBeenCalledTimes(2);
});

it('preserves quoted placeholders and font names in the generated script', () => {
  const placeholder = 'Choose "reply"\n</script>';
  const customFonts = ["O'Brien"];
  const script = create_quill({
    id: 'editor',
    placeholder,
    customFonts,
    theme: 'snow',
    toolbar: 'false',
    clipboard: '',
    keyboard: '',
    customJS: '',
    readOnly: false,
  });
  const Font = {};
  const Quill = Object.assign(jest.fn(), {
    import: () => Font,
    register: jest.fn(),
  });
  expect(script.match(/<\/script>/g)).toHaveLength(1);
  runInNewContext(script.replace(/<\/?script>/g, ''), { Quill });
  expect(Quill).toHaveBeenCalledWith(
    '#editor',
    expect.objectContaining({ placeholder })
  );
  expect(Font).toEqual({ whitelist: customFonts });
});

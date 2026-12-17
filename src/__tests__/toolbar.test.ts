import { QuillToolbar } from '../toolbar/quill-toolbar';
import type QuillEditor from '../editor/quill-editor';
import { getToolbarData } from '../utils/toolbar-utils';

function makeEditor() {
  return {
    props: {},
    on: jest.fn(),
    off: jest.fn(),
    format: jest.fn(),
  } as unknown as QuillEditor;
}

it('subscribes once, follows ref changes and detaches on unmount', async () => {
  const first = makeEditor();
  const second = makeEditor();
  const ref = { current: first };
  const toolbar = new QuillToolbar({
    editor: ref,
    options: 'basic',
    theme: 'light',
  });
  jest.spyOn(toolbar, 'setState').mockImplementation(() => {});
  toolbar.componentDidMount();
  await Promise.resolve();
  expect(first.on).toHaveBeenCalledWith('format-change', expect.any(Function));
  ref.current = second;
  toolbar.componentDidUpdate(toolbar.props, toolbar.state);
  await Promise.resolve();
  expect(first.off).toHaveBeenCalledWith(
    'format-change',
    jest.mocked(first.on).mock.calls[0][1]
  );
  toolbar.componentDidUpdate(toolbar.props, toolbar.state);
  await Promise.resolve();
  expect(second.on).toHaveBeenCalledTimes(1);
  toolbar.componentWillUnmount?.();
  expect(second.off).toHaveBeenCalledWith(
    'format-change',
    jest.mocked(second.on).mock.calls[0][1]
  );
});

it('does not change the default font of another toolbar', () => {
  const options = [{ font: [false, 'serif'] }];
  expect(getToolbarData(options, undefined, 'Custom')[0][0]).toMatchObject({
    values: [{ name: 'Custom' }, { name: 'Serif' }],
  });
  expect(getToolbarData([options])[0][0]).toMatchObject({
    values: [{ name: 'Sans Serif' }, { name: 'Serif' }],
  });
});

it('allows a custom format without a built-in icon', () => {
  expect(getToolbarData([{ custom: 'value' }])[0][0]).toMatchObject({
    name: 'custom',
    valueOn: 'value',
  });
});

// JSON quoting alone leaves a closing script tag meaningful to the HTML parser.
const scriptLiteral = (value: string | string[]) =>
  JSON.stringify(value).replace(/</g, '\\u003c');

export const create_quill = ({
  id,
  toolbar,
  clipboard,
  keyboard,
  placeholder,
  theme,
  customFonts = [],
  customJS,
  readOnly = false,
}: {
  id: string;
  toolbar: 'false' | string;
  clipboard: string;
  keyboard: string;
  placeholder: string;
  theme: 'snow' | 'bubble';
  customFonts: Array<string>;
  customJS: string;
  readOnly: boolean;
}) => {
  let font = '';
  if (customFonts.length > 0) {
    font = `
    // Add fonts to whitelist
    var Font = Quill.import('formats/font');
    Font.whitelist = ${scriptLiteral(customFonts)};
    Quill.register(Font, true);

    `;
  }

  let modules = `toolbar: ${toolbar},`;

  if (clipboard) {
    modules += `clipboard: ${clipboard},`;
  }
  if (keyboard) {
    modules += `keyboard: ${keyboard},`;
  }

  return `
  <script>
  
  ${font}
  ${customJS}
  var quill = new Quill(${scriptLiteral('#' + id)}, {
    modules: { ${modules} },
    placeholder: ${scriptLiteral(placeholder)},
    theme: ${scriptLiteral(theme)},
    readOnly: ${readOnly},
  });

  

  </script>
  `;
};

"use strict";

Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.create_quill = void 0;
// JSON quoting alone leaves a closing script tag meaningful to the HTML parser.
const scriptLiteral = value => JSON.stringify(value).replace(/</g, '\\u003c');
const create_quill = ({
  id,
  toolbar,
  clipboard,
  keyboard,
  placeholder,
  theme,
  customFonts = [],
  customJS,
  readOnly = false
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
exports.create_quill = create_quill;
//# sourceMappingURL=create_quill.js.map
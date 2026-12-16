// Component SCSS takes every color from a token (projects/ui/styles). A literal kept on purpose,
// such as the black in a mask, carries a stylelint-disable comment that says why.
export default {
  customSyntax: 'postcss-scss',
  rules: {
    'color-no-hex': true,
  },
};

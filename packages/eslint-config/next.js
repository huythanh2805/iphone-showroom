const base = require("./base");

/** @type {import("eslint").Linter.Config[]} */
module.exports = [
  ...base,
  {
    rules: {
      "@typescript-eslint/no-empty-interface": "off",
    },
  },
];

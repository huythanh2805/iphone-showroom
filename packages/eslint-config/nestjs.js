const base = require("./base");

/** @type {import("eslint").Linter.Config[]} */
module.exports = [
  ...base,
  {
    rules: {
      "@typescript-eslint/interface-name-prefix": "off",
      "@typescript-eslint/explicit-function-return-type": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      // Nest resolves constructor-injected providers from
      // emitDecoratorMetadata's `design:paramtypes`, which requires the
      // class to actually be imported as a value. `import type` erases the
      // import at compile time, silently breaking DI at runtime with no
      // type error — never auto-fixable in a Nest codebase.
      "@typescript-eslint/consistent-type-imports": "off",
    },
  },
];

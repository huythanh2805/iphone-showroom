const nestjsConfig = require("@repo/eslint-config/nestjs");

module.exports = [
  ...nestjsConfig,
  {
    ignores: ["test/**", "**/*.spec.ts"],
  },
];


module.exports = {
  default: {
    paths: ["tests/UI/features/**/*.feature"],
    requireModule: ["ts-node/register"],
    require: [
      "tests/UI/support/**/*.ts",
      "tests/UI/step-definitions/**/*.ts"
    ],
    format: [
      "progress",
      "html:reports/ui-report.html"
    ],
    publishQuiet: true
  },

  api: {
    paths: ["tests/API/features/**/*.feature"],
    requireModule: ["ts-node/register"],
    require: [
      "tests/API/support/**/*.ts",
      "tests/API/step-definitions/**/*.ts"
    ],
    format: [
      "progress",
      "html:reports/api-report.html"
    ],
    publishQuiet: true
  }
};

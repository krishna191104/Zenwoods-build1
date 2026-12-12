import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    rules: {
      // Colours must come from tokens: block raw hex/rgb in className strings and style props.
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "Literal[value=/(?:bg|text|border|fill|stroke|from|to|via|ring|outline)-\\[#[0-9a-fA-F]{3,8}\\]/]",
          message: "Use a Zenwoods token utility instead of a hard-coded hex colour.",
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", "sanity/seed/**"]),
]);

export default eslintConfig;

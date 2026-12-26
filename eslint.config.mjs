import js from "@eslint/js";
import next from "@next/eslint-plugin-next";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

// eslint-config-next bundles plugins that don't support ESLint 10 yet, so the parts of it that
// matter here are listed one by one. Prettier checks formatting on its own.
export default defineConfig([
  globalIgnores([
    ".next/",
    "node_modules/",
    "test-results/",
    "playwright-report/",
    "next-env.d.ts",
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  next.configs["core-web-vitals"],
  reactHooks.configs.flat["recommended-latest"],
  {
    // TypeScript already reports unknown names, and knows about browser and Node globals.
    rules: {
      "no-undef": "off",
      // Extending a library's type means an interface that adds nothing of its own.
      "@typescript-eslint/no-empty-object-type": [
        "error",
        { allowInterfaces: "with-single-extends" },
      ],
    },
  },
]);

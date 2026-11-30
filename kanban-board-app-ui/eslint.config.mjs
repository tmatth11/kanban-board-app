import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import stylistic from "@stylistic/eslint-plugin";

const eslintConfig = defineConfig([
    ...nextVitals,
    ...nextTs,
    prettier,
    // Override default ignores of eslint-config-next.
    globalIgnores([
        // Default ignores of eslint-config-next:
        ".next/**",
        "out/**",
        "build/**",
        "next-env.d.ts",
    ]),
    {
        plugins: {
            "@stylistic": stylistic,
        },
        rules: {
            "indent": ["error", 4],
            "@stylistic/quotes": ["error", "double", { "avoidEscape": true }],
            "@stylistic/object-curly-spacing": ["error", "always"],
        }
    }
]);

export default eslintConfig;

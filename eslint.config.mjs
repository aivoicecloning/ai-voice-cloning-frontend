import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const TRANSPORT = {
  group: ["**/lib/api", "./api", "**/lib/library", "./library"],
  message: "Take the narrow contract from client-services or use-library.",
};
const SHARED = { group: ["@/features/*", "@/app/*", "**/features/**", "**/app/**"], message: "Shared parts do not know features and pages." };
const PAGES = { group: ["@/app/*", "**/app/**"], message: "Features do not know pages." };

/** The order of features and circles are checked in src/architecture.test.ts. */
const restrict = (files, ...patterns) => ({
  files,
  ignores: ["**/*.test.ts"],
  rules: { "no-restricted-imports": ["error", { patterns }] },
});

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  restrict(["src/app/**"], TRANSPORT),
  restrict(["src/features/**"], TRANSPORT, PAGES),
  restrict(["src/lib/**", "src/components/**", "src/i18n/**"], TRANSPORT, SHARED),
  // These two connect the contracts with the browser.
  restrict(["src/lib/client-services.tsx", "src/lib/use-library.ts"], SHARED),
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;

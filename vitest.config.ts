import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    restoreMocks: true,
    clearMocks: true,
    // Avoid running compiled output tests.
    exclude: ["**/dist/**", "**/node_modules/**", "**/.turbo/**"]
  }
});

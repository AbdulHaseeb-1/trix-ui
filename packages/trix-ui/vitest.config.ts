import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    // Run tests in Node for CLI behavior and fs mocks.
    environment: "node",
    // Enable global test APIs for consistency with existing tests.
    globals: true,
    // Reset mocks between tests to avoid cross-test leakage.
    restoreMocks: true,
    // Clear mock calls/instances automatically between tests.
    clearMocks: true,
    // Run unit, integration, and contract tests under tests.
    include: ["tests/**/*.test.ts"],
    // Exclude build output and tool folders to prevent stale tests.
    exclude: ["**/dist/**", "**/node_modules/**", "**/.turbo/**"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      thresholds: {
        lines: 80,
        statements: 80,
        branches: 80,
        functions: 80,
      },
      exclude: [
        "**/dist/**",
        "**/node_modules/**",
        "**/.turbo/**",
        "**/templates/**",
        "**/registry/**"
      ]
    }
  }
})

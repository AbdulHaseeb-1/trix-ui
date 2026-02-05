import { vi } from "vitest";
// Mock process.exit so CLI tests do not terminate the test runner.
export const exitSpy = vi
    .spyOn(process, "exit")
    // @ts-expect-error - test override for process.exit
    .mockImplementation(() => undefined);
// Mock ora spinner to avoid real terminal output.
vi.mock("ora", () => ({
    default: () => ({
        start: vi.fn(),
        succeed: vi.fn(),
        fail: vi.fn(),
        stop: vi.fn()
    })
}));
// Mock logger to suppress output while keeping call visibility.
vi.mock("../../lib/logger.js", () => ({
    logger: {
        info: vi.fn(),
        warn: vi.fn(),
        error: vi.fn()
    }
}));
//# sourceMappingURL=cli-mocks.js.map
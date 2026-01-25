import { vi } from "vitest";
export const exitSpy = vi
    .spyOn(process, "exit")
    // @ts-expect-error
    .mockImplementation(() => undefined);
vi.mock("ora", () => ({
    default: () => ({
        start: vi.fn(),
        succeed: vi.fn(),
        fail: vi.fn(),
        stop: vi.fn()
    })
}));
vi.mock("../../../../lib/logger.js", () => ({
    logger: {
        info: vi.fn(),
        warn: vi.fn(),
        error: vi.fn()
    }
}));
//# sourceMappingURL=cli-mocks.js.map
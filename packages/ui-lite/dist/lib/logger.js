import { highlighter } from "./highlighter.js";
function formatArgs(args) {
    return args
        .map((arg) => {
        if (typeof arg === "string")
            return arg;
        if (arg instanceof Error) {
            return arg.stack ?? arg.message;
        }
        if (typeof arg === "object" && arg !== null) {
            try {
                return JSON.stringify(arg, null, 2);
            }
            catch {
                return "[Unserializable Object]";
            }
        }
        return String(arg);
    })
        .join(" ");
}
export const logger = {
    error(...args) {
        console.error(highlighter.error(formatArgs(args)));
    },
    warn(...args) {
        console.warn(highlighter.warn(formatArgs(args)));
    },
    info(...args) {
        console.log(highlighter.info(formatArgs(args)));
    },
    success(...args) {
        console.log(highlighter.success(formatArgs(args)));
    },
    log(...args) {
        console.log(formatArgs(args));
    },
    break() {
        console.log("");
    },
};
//# sourceMappingURL=logger.js.map
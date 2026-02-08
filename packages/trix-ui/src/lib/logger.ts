import { highlighter } from "./highlighter.js"

function formatArgs(args: unknown[]): string {
  return args
    .map((arg) => {
      if (typeof arg === "string") return arg

      if (arg instanceof Error) {
        return arg.stack ?? arg.message
      }

      if (typeof arg === "object" && arg !== null) {
        try {
          return JSON.stringify(arg, null, 2)
        } catch {
          return "[Unserializable Object]"
        }
      }

      return String(arg)
    })
    .join(" ")
}

export const logger = {
  error(...args: unknown[]) {
    console.error(highlighter.error(formatArgs(args)))
  },

  warn(...args: unknown[]) {
    console.warn(highlighter.warn(formatArgs(args)))
  },

  info(...args: unknown[]) {
    console.log(highlighter.info(formatArgs(args)))
  },

  success(...args: unknown[]) {
    console.log(highlighter.success(formatArgs(args)))
  },

  log(...args: unknown[]) {
    console.log(formatArgs(args))
  },

  break() {
    console.log("")
  },
}

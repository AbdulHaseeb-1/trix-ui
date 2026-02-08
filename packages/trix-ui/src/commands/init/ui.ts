import chalk from "chalk"

import type { InitConfig, ProjectInfo } from "./types.js"

/**
 * Print a quick, human-readable summary of the detected project.
 *
 * This is shown before any files are written so users can sanity-check the
 * detected framework/router layout.
 */
export function displayProjectInfo(projectInfo: ProjectInfo): void {
  console.log("\n" + chalk.bold("Project Information:"))
  console.log(chalk.gray("\u00c4".repeat(50)))
  console.log(
    `${chalk.cyan("Framework:")} ${chalk.white(projectInfo.framework)}`
  )
  console.log(
    `${chalk.cyan("TypeScript:")} ${chalk.white(projectInfo.typescript ? "Yes" : "No")}`
  )
  console.log(
    `${chalk.cyan("Tailwind CSS:")} ${chalk.white(projectInfo.tailwind ? "Yes" : "No")}`
  )
  console.log(
    `${chalk.cyan("Package Manager:")} ${chalk.white(projectInfo.packageManager)}`
  )
  console.log(
    `${chalk.cyan("Source Directory:")} ${chalk.white(projectInfo.srcDir ? "src/" : "./")}`
  )
  if (projectInfo.framework === "next") {
    let routerLabel = "Unknown"
    if (projectInfo.appDir && projectInfo.pagesDir) {
      routerLabel = "App + Pages (mixed)"
    } else if (projectInfo.appDir) {
      routerLabel = "App Router"
    } else if (projectInfo.pagesDir) {
      routerLabel = "Pages Router"
    }

    console.log(`${chalk.cyan("Next.js Router:")} ${chalk.white(routerLabel)}`)
  }
  console.log(chalk.gray("\u00c4".repeat(50)) + "\n")
}

/**
 * Print the final "you're ready" message and a few follow-up steps.
 */
export function displaySuccessMessage(
  projectInfo: ProjectInfo,
  config: InitConfig
): void {
  console.log(
    "\n" + chalk.green.bold("\u00fb trix-ui initialized successfully!")
  )
  console.log("\n" + chalk.bold("Next steps:"))
  console.log(
    chalk.gray("  1.") +
      " Verify global styles are loaded (auto-imported when an entry file is detected)."
  )
  console.log(
    chalk.gray(
      `     Style path: ${config.framework == "vite" ? "src/index.css" : config.paths.styles.replace(/\\/g, "/")}\n`
    )
  )
  console.log(
    chalk.gray("  2.") +
      " Add components using: " +
      chalk.cyan("trix-ui add <component>")
  )
  console.log(chalk.gray("  3.") + " Start building with trix-ui components!")
  console.log()
}

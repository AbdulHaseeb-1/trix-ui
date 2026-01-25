import chalk from "chalk"

import type { InitConfig, ProjectInfo } from "./types.js"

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
    console.log(
      `${chalk.cyan("Next.js Router:")} ${chalk.white(projectInfo.appDir ? "App Router" : "Pages Router")}`
    )
  }
  console.log(chalk.gray("\u00c4".repeat(50)) + "\n")
}

export function displaySuccessMessage(
  projectInfo: ProjectInfo,
  config: InitConfig
): void {
  const entryFile =
    projectInfo.framework === "next"
      ? projectInfo.appDir
        ? "app/layout.tsx"
        : "pages/_app.tsx"
      : `${projectInfo.srcDir ? "src/" : ""}index.${projectInfo.typescript ? "ts" : "js"}`

  console.log("\n" + chalk.green.bold("\u00fb trix-ui initialized successfully!"))
  console.log("\n" + chalk.bold("Next steps:"))
  console.log(
    chalk.gray("  1.") +
      " Import global styles in your " +
      chalk.cyan(entryFile) +
      ":"
  )
  console.log(
    chalk.gray(`     import "${config.paths.styles.replace(/\\/g, "/")}"\n`)
  )
  console.log(
    chalk.gray("  2.") +
      " Add components using: " +
      chalk.cyan("trix-ui add <component>")
  )
  console.log(
    chalk.gray("  3.") + " Start building with trix-ui components!"
  )
  console.log()
}

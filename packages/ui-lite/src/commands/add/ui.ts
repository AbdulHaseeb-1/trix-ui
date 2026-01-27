import chalk from "chalk"

import type { AddOptions, DependencyAnalysis, InstallationResult } from "./types.js"
import { detectPackageManager } from "./package-manager.js"

export function displayInstallationPlan(
  analysis: DependencyAnalysis,
  options: AddOptions
): void {
  const totalToInstall = options.force
    ? analysis.components.length
    : analysis.totalToInstall

  console.log("\n" + chalk.bold("Installation Plan:"))
  console.log(chalk.gray("\u00c4".repeat(50)))

  console.log(
    `${chalk.cyan("Components to install:")} ${chalk.white(totalToInstall)}`
  )

  if (analysis.dependencies.size > 0) {
    console.log(
      `${chalk.cyan("Additional dependencies:")} ${chalk.white(analysis.dependencies.size)}`
    )
    console.log(
      chalk.gray(`  ${Array.from(analysis.dependencies).join(", ")}`)
    )
  }

  if (analysis.npmDependencies.size > 0) {
    console.log(
      `${chalk.cyan("NPM packages required:")} ${chalk.white(analysis.npmDependencies.size)}`
    )
    console.log(
      chalk.gray(`  ${Array.from(analysis.npmDependencies).join(", ")}`)
    )
  }

  if (analysis.missingDependencies.length > 0) {
    console.log(
      `${chalk.red("Missing registry dependencies:")} ${chalk.white(analysis.missingDependencies.length)}`
    )
    console.log(
      chalk.gray(`  ${analysis.missingDependencies.join(", ")}`)
    )
  }

  if (analysis.conflicts.length > 0 && !options.force) {
    console.log(
      `${chalk.yellow("Conflicts detected:")} ${chalk.white(analysis.conflicts.length)}`
    )
    console.log(chalk.gray(`  ${analysis.conflicts.join(", ")}`))
  }

  console.log(chalk.gray("\u00c4".repeat(50)) + "\n")
}

export async function displayManualInstallInstructions(
  dependencies: Set<string>,
  cwd: string
): Promise<void> {
  const packageManager = await detectPackageManager(cwd)
  const installCmd = packageManager === "npm" ? "install" : "add"

  console.log(chalk.yellow("\nPlease install the following dependencies:"))
  console.log(
    chalk.cyan(
      `${packageManager} ${installCmd} ${Array.from(dependencies).join(" ")}`
    )
  )
  console.log()
}

export function displayResults(
  result: InstallationResult,
  options: AddOptions
): void {
  console.log("\n" + chalk.bold("Installation Results:"))
  console.log(chalk.gray("\u00c4".repeat(50)))

  if (result.installed.length > 0) {
    console.log(
      chalk.green(`\u00fb Installed (${result.installed.length}):`)
    )
    result.installed.forEach((name) =>
      console.log(chalk.gray(`  \u0007 ${name}`))
    )
  }

  if (result.skipped.length > 0 && !options.force) {
    console.log(
      chalk.yellow(`? Skipped (${result.skipped.length}):`)
    )
    result.skipped.forEach((name) =>
      console.log(chalk.gray(`  \u0007 ${name} (already exists)`))
    )
  }

  if (result.failed.length > 0) {
    console.log(
      chalk.red(`? Failed (${result.failed.length}):`)
    )
    result.failed.forEach((name) =>
      console.log(chalk.gray(`  \u0007 ${name}`))
    )
  }

  console.log(chalk.gray("\u00c4".repeat(50)))

  if (result.installed.length > 0) {
    console.log(
      chalk.green.bold(
        `\n\u00fb Successfully installed ${result.installed.length} component${result.installed.length !== 1 ? "s" : ""}!`
      )
    )
  }

  console.log()
}

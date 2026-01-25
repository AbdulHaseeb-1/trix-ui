import prompts from "prompts"

export async function confirmInstallation(what: string): Promise<boolean> {
  const { confirmed } = await prompts({
    type: "confirm",
    name: "confirmed",
    message: `Install ${what}?`,
    initial: true
  })

  return confirmed
}

export async function confirmOverwrite(): Promise<boolean> {
  const { overwrite } = await prompts({
    type: "confirm",
    name: "overwrite",
    message: "Overwrite existing components?",
    initial: false
  })

  return overwrite
}

export async function confirmDependencyInstallation(
  dependencies: Set<string>
): Promise<boolean> {
  const { shouldInstall } = await prompts({
    type: "confirm",
    name: "shouldInstall",
    message: `Install ${dependencies.size} npm package${dependencies.size > 1 ? "s" : ""}?`,
    initial: true
  })

  return shouldInstall
}

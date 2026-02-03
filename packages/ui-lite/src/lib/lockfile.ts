import path from "node:path"
import { fileExists, readJsonFile, writeJsonFile } from "./fs.js"
import { TrixUIConfig } from "./config.js"
import { fromPosix } from "./paths.js"

// ============================================================================
// LOCKFILE UTILITIES
// ============================================================================

export interface LockfileComponent {
  version: string
  files: string[]
  dependencies?: string[]
  installedAt: string
}

export interface Lockfile {
  version: number
  components: Record<string, LockfileComponent>
  sections: Record<string, LockfileComponent>
  wrappers: Record<string, LockfileComponent>
  composites: Record<string, LockfileComponent>
  updatedAt?: string
}

const LOCKFILE_VERSION = 1
const LOCKFILE_DIRNAME = ".ui"
const LOCKFILE_FILENAME = "lock.json"
const LEGACY_LOCKFILE_FILENAME = "trix-ui.lock.json"

/**
 * Get the lockfile path
 */
export function resolveLockfilePath(cwd: string): string {
  return path.join(cwd, LOCKFILE_DIRNAME, LOCKFILE_FILENAME)
}

function resolveLegacyLockfilePath(cwd: string): string {
  return path.join(cwd, LEGACY_LOCKFILE_FILENAME)
}

/**
 * Check if lockfile exists
 */
export async function lockfileExists(cwd: string): Promise<boolean> {
  const currentPath = resolveLockfilePath(cwd)
  if (await fileExists(currentPath)) {
    return true
  }

  return fileExists(resolveLegacyLockfilePath(cwd))
}

/**
 * Create an empty lockfile
 */
export function createEmptyLockfile(): Lockfile {
  return {
    version: LOCKFILE_VERSION,
    components: {},
    sections: {},
    wrappers: {},
    composites: {},
    updatedAt: new Date().toISOString(),
  }
}

/**
 * Load lockfile from disk
 */
export async function loadLockfile(cwd: string): Promise<Lockfile> {
  const lockfilePath = resolveLockfilePath(cwd)
  let resolvedPath = lockfilePath

  if (!(await fileExists(lockfilePath))) {
    const legacyPath = resolveLegacyLockfilePath(cwd)
    if (await fileExists(legacyPath)) {
      resolvedPath = legacyPath
    } else {
      // Return empty lockfile if it doesn't exist
      return createEmptyLockfile()
    }
  }

  try {
    const lockfile = await readJsonFile<Lockfile>(resolvedPath)

    // Validate lockfile structure
    if (typeof lockfile.version !== "number") {
      throw new Error("Invalid lockfile: missing or invalid 'version' field")
    }

    if (lockfile.version > LOCKFILE_VERSION) {
      throw new Error(
        `Lockfile version ${lockfile.version} is not supported. ` +
          `Please update trix-ui to the latest version.`
      )
    }

    // Ensure all required fields exist
    return {
      version: lockfile.version,
      components: lockfile.components || {},
      sections: lockfile.sections || {},
      wrappers: lockfile.wrappers || {},
      composites: lockfile.composites || {},
      updatedAt: lockfile.updatedAt,
    }
  } catch (error) {
    throw new Error(
        `Failed to load lockfile: ${(error as Error).message}\n` +
        `The lockfile may be corrupted. Try deleting ${LOCKFILE_DIRNAME}/${LOCKFILE_FILENAME} and running 'trix-ui init' again.`
    )
  }
}

/**
 * Save lockfile to disk
 */
export async function saveLockfile(
  cwd: string,
  lockfile: Lockfile
): Promise<void> {
  const lockfilePath = resolveLockfilePath(cwd)

  // Update timestamp
  lockfile.updatedAt = new Date().toISOString()

  try {
    await writeJsonFile(lockfilePath, lockfile, true)
  } catch (error) {
    throw new Error(
      `Failed to save lockfile: ${(error as Error).message}`
    )
  }
}

/**
 * Add component to lockfile
 */
export async function addComponentToLockfile(
  cwd: string,
  type: "components" | "sections" | "wrappers" | "composites",
  name: string,
  component: Omit<LockfileComponent, "installedAt">
): Promise<void> {
  const lockfile = await loadLockfile(cwd)

  lockfile[type][name] = {
    ...component,
    installedAt: new Date().toISOString(),
  }

  await saveLockfile(cwd, lockfile)
}

/**
 * Remove component from lockfile
 */
export async function removeComponentFromLockfile(
  cwd: string,
  type: "components" | "sections" | "wrappers" | "composites",
  name: string
): Promise<void> {
  const lockfile = await loadLockfile(cwd)

  delete lockfile[type][name]

  await saveLockfile(cwd, lockfile)
}

/**
 * Check if component is installed
 */
export async function isComponentInstalled(
  cwd: string,
  type: "components" | "sections" | "wrappers" | "composites",
  name: string
): Promise<boolean> {
  const lockfile = await loadLockfile(cwd)
  return name in lockfile[type]
}

/**
 * Get installed component info
 */
export async function getInstalledComponent(
  cwd: string,
  type: "components" | "sections" | "wrappers" | "composites",
  name: string
): Promise<LockfileComponent | null> {
  const lockfile = await loadLockfile(cwd)
  return lockfile[type][name] || null
}

/**
 * List all installed components
 */
export async function listInstalledComponents(
  cwd: string,
  type?: "components" | "sections" | "wrappers" | "composites"
): Promise<Record<string, LockfileComponent>> {
  const lockfile = await loadLockfile(cwd)

  if (type) {
    return lockfile[type]
  }

  // Return all types combined
  return {
    ...lockfile.components,
    ...lockfile.sections,
    ...lockfile.wrappers,
    ...lockfile.composites,
  }
}

/**
 * Validate lockfile integrity
 */
export async function validateLockfile(
  cwd: string,
  _config: TrixUIConfig
): Promise<{
  valid: boolean
  errors: string[]
  warnings: string[]
}> {
  const errors: string[] = []
  const warnings: string[] = []

  try {
    const lockfile = await loadLockfile(cwd)

    // Check version compatibility
    if (lockfile.version > LOCKFILE_VERSION) {
      errors.push(
        `Lockfile version ${lockfile.version} is newer than supported version ${LOCKFILE_VERSION}`
      )
    }

    const validateEntries = async (
      label: string,
      entries: Record<string, LockfileComponent>
    ): Promise<void> => {
      for (const [name, entry] of Object.entries(entries)) {
        for (const file of entry.files || []) {
          const filePath = path.resolve(cwd, fromPosix(file))
          if (!(await fileExists(filePath))) {
            warnings.push(`${label} '${name}' file missing: ${file}`)
          }
        }
      }
    }

    await validateEntries("Component", lockfile.components)
    await validateEntries("Section", lockfile.sections)
    await validateEntries("Wrapper", lockfile.wrappers)
    await validateEntries("Composite", lockfile.composites)
  } catch (error) {
    errors.push((error as Error).message)
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}

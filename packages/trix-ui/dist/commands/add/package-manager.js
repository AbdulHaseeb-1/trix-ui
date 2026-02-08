import { detect } from "@antfu/ni";
export async function detectPackageManager(cwd) {
    return (await detect({ cwd })) || "npm";
}
//# sourceMappingURL=package-manager.js.map
import { Project, ScriptKind } from "ts-morph";
import { transformStyleMap } from "./transform-style-map.js";
export async function transformStyle(source, { styleMap, transformers = [transformStyleMap], }) {
    const project = new Project({
        useInMemoryFileSystem: true,
    });
    const sourceFile = project.createSourceFile("component.tsx", source, {
        scriptKind: ScriptKind.TSX,
        overwrite: true,
    });
    for (const transformer of transformers) {
        await transformer({ sourceFile, styleMap });
    }
    return sourceFile.getText();
}
//# sourceMappingURL=transform.js.map
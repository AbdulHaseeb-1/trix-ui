import postcss from "postcss";
import selectorParser from "postcss-selector-parser";
import { z } from "zod";
const CN_PREFIX = "cn-";
export const styleMapSchema = z.record(z.string().startsWith(CN_PREFIX), z.string());
export function createStyleMap(input) {
    const root = postcss.parse(input);
    const result = {};
    root.walkRules((rule) => {
        const selectors = rule.selectors ?? [];
        if (selectors.length === 0) {
            return;
        }
        const tailwindClasses = extractTailwindClasses(rule);
        if (!tailwindClasses) {
            return;
        }
        for (const selector of selectors) {
            const normalizedSelector = normalizeSelector(selector);
            selectorParser((selectorsRoot) => {
                selectorsRoot.each((sel) => {
                    const targetClass = findSubjectClass(sel);
                    if (!targetClass) {
                        return;
                    }
                    const className = targetClass.value;
                    if (!className.startsWith(CN_PREFIX)) {
                        return;
                    }
                    result[className] = result[className]
                        ? `${tailwindClasses} ${result[className]}`
                        : tailwindClasses;
                });
            }).processSync(normalizedSelector);
        }
    });
    return styleMapSchema.parse(result);
}
function normalizeSelector(selector) {
    return selector.replace(/\s*&\s*/g, "").trim();
}
function extractTailwindClasses(rule) {
    const classes = [];
    for (const node of rule.nodes || []) {
        if (node.type === "atrule" && node.name === "apply") {
            const value = node.params.trim();
            if (value) {
                classes.push(value);
            }
        }
    }
    if (classes.length === 0) {
        return null;
    }
    return classes.join(" ");
}
function findSubjectClass(selector) {
    const classNodes = [];
    selector.walkClasses((classNode) => {
        if (classNode.value.startsWith(CN_PREFIX)) {
            classNodes.push(classNode);
        }
    });
    if (classNodes.length === 0) {
        return null;
    }
    return classNodes[classNodes.length - 1];
}
//# sourceMappingURL=create-style-map.js.map
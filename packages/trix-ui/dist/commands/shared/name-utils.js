export function normalizeNames(names) {
    const unique = new Set();
    const normalized = [];
    for (const name of names) {
        const trimmed = name.trim();
        if (!trimmed || unique.has(trimmed)) {
            continue;
        }
        unique.add(trimmed);
        normalized.push(trimmed);
    }
    return normalized;
}
//# sourceMappingURL=name-utils.js.map
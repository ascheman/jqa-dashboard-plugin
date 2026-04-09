// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/api/models/PMD.js
// Changes: TypeScript types

export const PMD_QUERY = `
MATCH (:Report)-[:HAS_FILE]->(file:File:Pmd)-[:HAS_VIOLATION]->(violation:Violation)
RETURN file.fqn as fileFqn,
       violation.package as package,
       violation.className as className,
       violation.method as method,
       violation.beginLine as beginLine,
       violation.endLine as endLine,
       violation.beginColumn as beginColumn,
       violation.endColumn as endColumn,
       violation.message as message,
       violation.ruleSet as ruleSet,
       violation.priority as priority,
       violation.externalInfoUrl as externalInfoUrl
`;

export interface PmdViolation {
    fileFqn: string;
    package: string;
    className: string;
    method: string;
    beginLine: number;
    endLine: number;
    beginColumn: number;
    endColumn: number;
    message: string;
    ruleSet: string;
    priority: number;
    externalInfoUrl: string;
}

export const PMD_CATEGORIES = [
    "Best Practices",
    "Code Style",
    "Design",
    "Documentation",
    "Error Prone",
    "Multithreading",
    "Performance",
] as const;

export type PmdCategory = (typeof PMD_CATEGORIES)[number];

export function groupByCategory(violations: PmdViolation[]): Record<string, PmdViolation[]> {
    const groups: Record<string, PmdViolation[]> = {};
    for (const v of violations) {
        const key = v.ruleSet;
        if (!groups[key]) groups[key] = [];
        groups[key].push(v);
    }
    // Sort by priority within each group
    for (const key of Object.keys(groups)) {
        groups[key].sort((a, b) => a.priority - b.priority);
    }
    return groups;
}

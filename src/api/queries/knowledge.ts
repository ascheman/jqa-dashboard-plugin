// Ported from: ../jqa-dashboard/src/api/models/FilesPerFiletypePerAuthor.js
// Changes: TypeScript, removed dynamic WHERE clause (use parameterized query instead)

export const KNOWLEDGE_DISTRIBUTION_QUERY = `
MATCH (a:Author)-[:COMMITTED]->(c:Commit)-[:CONTAINS_CHANGE]->(:Change)-[:MODIFIES]->(file:File)
WHERE NOT c:Merge
RETURN file.type as filetype, a.name as author, count(file) as files
ORDER BY files DESC, filetype
`;

export interface KnowledgeEntry {
    filetype: string;
    author: string;
    files: number;
}

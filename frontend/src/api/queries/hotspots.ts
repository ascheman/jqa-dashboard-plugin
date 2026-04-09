// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/api/models/Hotspots.js
// Changes: TypeScript types

export const HOTSPOTS_QUERY = `
MATCH (c:Commit)-[:CONTAINS_CHANGE]->()-[:MODIFIES]->(f:File)
WHERE NOT c:Merge
WITH f, count(c) as commits
MATCH (t:Type)-[:HAS_SOURCE]->(f), (t)-[:DECLARES]->(m:Method)
RETURN t.fqn as fqn,
       sum(commits)/count(m) as commits,
       sum(m.cyclomaticComplexity) as complexity,
       sum(m.effectiveLineCount) as loc
ORDER BY fqn ASCENDING
`;

export interface HotspotData {
    fqn: string;
    commits: number;
    complexity: number;
    loc: number;
}

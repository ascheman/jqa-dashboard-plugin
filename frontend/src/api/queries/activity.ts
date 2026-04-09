// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/api/models/CommitsPerAuthor.js, CommitsTimescale.js, LatestCommits.js, FilesPerAuthor.js
// Changes: TypeScript, parameterized queries ($startDate/$endDate instead of {startDate}/{endDate})

export const COMMITS_PER_AUTHOR_QUERY = `
MATCH (a:Author)-[:COMMITTED]->(c:Commit)-[:CONTAINS_CHANGE]->(:Change)-[:MODIFIES]->(file:File)
WHERE NOT c:Merge AND c.date >= $startDate AND c.date <= $endDate
RETURN a.name as author, count(distinct c) as commits
ORDER BY commits DESC
`;

export interface CommitsPerAuthor {
    author: string;
    commits: number;
}

export const FILES_PER_AUTHOR_QUERY = `
MATCH (a:Author)-[:COMMITTED]->(c:Commit)-[:CONTAINS_CHANGE]->(:Change)-[:MODIFIES]->(file:File)
WHERE NOT c:Merge AND c.date >= $startDate AND c.date <= $endDate
RETURN a.name as author, count(file) as files
ORDER BY files DESC
`;

export interface FilesPerAuthor {
    author: string;
    files: number;
}

export const COMMITS_TIMESCALE_QUERY = `
MATCH (a:Author)-[:COMMITTED]->(c:Commit)-[:CONTAINS_CHANGE]->()-[:MODIFIES]->(f:File),
      (c)-[:OF_DAY]->(d)-[:OF_MONTH]->(m)-[:OF_YEAR]->(y)
WHERE NOT c:Merge
RETURN y.year as year, m.month as month, d.day as day,
       count(distinct c) as commits, count(f) as files
ORDER BY year, month, day
`;

export interface CommitTimescale {
    year: number;
    month: number;
    day: number;
    commits: number;
    files: number;
}

export const LATEST_COMMITS_QUERY = `
MATCH (a:Author)-[:COMMITTED]->(c:Commit)-[:CONTAINS_CHANGE]->(:Change)-[:MODIFIES]->(file:File)
WHERE NOT c:Merge AND c.date >= $startDate AND c.date <= $endDate
RETURN DISTINCT a.name as author, c.date as date, c.message as message
ORDER BY c.date DESC
LIMIT 20
`;

export interface LatestCommit {
    author: string;
    date: string;
    message: string;
}

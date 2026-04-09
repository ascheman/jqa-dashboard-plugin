// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/api/models/Dashboard.js
// Changes: TypeScript types, parameterized queries, neo4j-driver v5 compatible

export const STRUCTURE_QUERY = `
OPTIONAL MATCH (t:Type:Class)
WITH count(t) as classes
OPTIONAL MATCH (t:Type:Interface)
WITH classes, count(t) as interfaces
OPTIONAL MATCH (t:Type:Enum)
WITH classes, interfaces, count(t) as enums
OPTIONAL MATCH (t:Type:Annotation)
WITH classes, interfaces, enums, count(t) as annotations
OPTIONAL MATCH (:Artifact)-[:CONTAINS]->(t:Type), (t)-[:DECLARES]->(m:Method)
WITH classes, interfaces, enums, annotations, count(m) as methods, sum(m.effectiveLineCount) as loc
OPTIONAL MATCH (:Artifact)-[:CONTAINS]->(t:Type), (t)-[:DECLARES]->(f:Field)
RETURN classes, interfaces, enums, annotations, methods, loc, count(f) as fields
`;

export interface StructureMetrics {
    classes: number;
    interfaces: number;
    enums: number;
    annotations: number;
    methods: number;
    loc: number;
    fields: number;
}

export const DEPENDENCIES_QUERY = `
OPTIONAL MATCH (:Artifact)-[:CONTAINS]->(t:Type), (t)-[d:DEPENDS_ON]->(:Type)
WITH count(d) as dependencies
OPTIONAL MATCH (:Artifact)-[:CONTAINS]->(t:Type), (t)-[e:EXTENDS]->(superType:Type)
WHERE superType.name <> "Object"
WITH dependencies, count(e) as extends
OPTIONAL MATCH (:Artifact)-[:CONTAINS]->(t:Type), (t)-[i:IMPLEMENTS]->(:Type)
WITH dependencies, extends, count(i) as implements
OPTIONAL MATCH (:Artifact)-[:CONTAINS]->(t:Type), (t)-[:DECLARES]->(m:Method)-[i:INVOKES]->(:Method)
WITH dependencies, extends, implements, count(i) as invocations
OPTIONAL MATCH (:Artifact)-[:CONTAINS]->(t:Type), (t)-[:DECLARES]->(m:Method)-[r:READS]->(:Field)
WITH dependencies, extends, implements, invocations, count(r) as reads
OPTIONAL MATCH (:Artifact)-[:CONTAINS]->(t:Type), (t)-[:DECLARES]->(m:Method)-[w:WRITES]->(:Field)
RETURN dependencies, extends, implements, invocations, reads, count(w) as writes
`;

export interface DependencyMetrics {
    dependencies: number;
    extends: number;
    implements: number;
    invocations: number;
    reads: number;
    writes: number;
}

export const ACTIVITY_QUERY = `
OPTIONAL MATCH (a:Author)
WITH count(a) as authors
OPTIONAL MATCH (c:Commit) WHERE NOT c:Merge
WITH authors, count(c) as commitsWithoutMerges
OPTIONAL MATCH (c:Commit:Merge)
RETURN authors, commitsWithoutMerges, count(c) as commitsWithMerges
`;

export interface ActivityMetrics {
    authors: number;
    commitsWithoutMerges: number;
    commitsWithMerges: number;
}

export const HOTSPOT_COUNT_QUERY = `
MATCH (c:Commit)-[:CONTAINS_CHANGE]->()-[:MODIFIES]->(f:File)
WHERE NOT c:Merge
WITH f, count(c) as commits
MATCH (t:Type)-[:HAS_SOURCE]->(f), (t)-[:DECLARES]->(m:Method)
RETURN t.fqn as fqn, sum(commits) as commits
ORDER BY fqn ASCENDING
`;

export const PMD_COUNT_QUERY = `
MATCH (:Report)-[:HAS_FILE]->(file:File:Pmd)-[:HAS_VIOLATION]->(violation:Violation)
RETURN count(violation) as count
`;

export const COVERAGE_QUERY = `
MATCH (c:Jacoco:Class)-[:HAS_METHOD]->(m:Method:Jacoco)-[:HAS_COUNTER]->(t:Counter)
WHERE t.type='INSTRUCTION'
RETURN (sum(t.covered)*100)/(sum(t.covered)+sum(t.missed)) as coverage
`;

export const PLUGIN_DETECTION_QUERY = `
OPTIONAL MATCH (x:Git)
WITH count(x) > 0 as git
OPTIONAL MATCH (x:Jacoco)
WITH git, count(x) > 0 as jacoco
OPTIONAL MATCH (x:Pmd)
WITH git, jacoco, count(x) > 0 as pmd
RETURN git, jacoco, pmd
`;

export interface PluginAvailability {
    git: boolean;
    jacoco: boolean;
    pmd: boolean;
}

// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/api/models/TestCoverage.js
// Changes: TypeScript types

export const TEST_COVERAGE_QUERY = `
MATCH (c:Jacoco:Class)-[:HAS_METHOD]->(m:Method:Jacoco)-[:HAS_COUNTER]->(cnt:Counter)
WHERE cnt.type='INSTRUCTION'
RETURN c.fqn as fqn,
       m.signature as signature,
       (cnt.covered*100)/(cnt.covered+cnt.missed) as coverage,
       cnt.covered+cnt.missed as loc
ORDER BY fqn, signature ASCENDING
`;

export interface MethodCoverage {
    fqn: string;
    signature: string;
    coverage: number;
    loc: number;
}

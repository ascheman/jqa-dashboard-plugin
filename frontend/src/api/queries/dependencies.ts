// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/api/models/Dependencies.js
// Changes: TypeScript types, formatted query

export const DEPENDENCIES_DETAIL_QUERY = `
MATCH (:Artifact)-[:CONTAINS]->(dependent:Type),
      (:Artifact)-[:CONTAINS]->(dependency:Type),
      (dependent_package:Package)-[:CONTAINS]->(dependent)-[depends:DEPENDS_ON]->(dependency)<-[:CONTAINS]-(dependency_package:Package)
WITH dependent_package.fqn as dependent, dependency_package.fqn as dependency, count(dependency) as dependencies
RETURN dependent, dependency, dependencies
ORDER BY dependent, dependency
`;

export interface PackageDependency {
    dependent: string;
    dependency: string;
    dependencies: number;
}

/**
 * Transforms flat dependency data into a chord diagram matrix.
 * Returns the matrix and ordered package keys.
 */
export function buildChordMatrix(data: PackageDependency[]): {
    matrix: number[][];
    keys: string[];
} {
    const packageSet = new Set<string>();
    for (const row of data) {
        packageSet.add(row.dependent);
        packageSet.add(row.dependency);
    }
    const keys = Array.from(packageSet).sort();
    const indexMap = new Map(keys.map((k, i) => [k, i]));
    const size = keys.length;
    const matrix: number[][] = Array.from({ length: size }, () => Array(size).fill(0));

    for (const row of data) {
        const i = indexMap.get(row.dependent)!;
        const j = indexMap.get(row.dependency)!;
        matrix[i][j] = row.dependencies;
    }

    return { matrix, keys };
}

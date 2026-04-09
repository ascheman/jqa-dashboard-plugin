// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/api/utils/CirclePacking.js
// Changes: TypeScript, functional style, simplified API

export interface FlatNode {
    fqn: string;
    commits: number;
    complexity: number;
    loc: number;
}

export interface TreeNode {
    name: string;
    shortName: string;
    fqn: string;
    commits: number;
    complexity: number;
    loc: number;
    children: TreeNode[];
}

/**
 * Builds a hierarchical tree from flat FQN data.
 * FQNs like "com.example.Foo" become nested: root > com > example > Foo
 */
export function buildHierarchy(projectName: string, flatData: FlatNode[]): TreeNode {
    const root: TreeNode = {
        name: projectName,
        shortName: projectName,
        fqn: projectName,
        commits: 0,
        complexity: 0,
        loc: 0,
        children: [],
    };

    for (const item of flatData) {
        const parts = item.fqn.split(".");
        let current = root;

        for (let i = 0; i < parts.length; i++) {
            const partName = parts.slice(0, i + 1).join(".");
            const shortName = parts[i];
            let child = current.children.find((c) => c.fqn === partName);

            if (!child) {
                child = {
                    name: partName,
                    shortName,
                    fqn: partName,
                    commits: 0,
                    complexity: 0,
                    loc: 0,
                    children: [],
                };
                current.children.push(child);
            }

            if (i === parts.length - 1) {
                // Leaf node — set actual data
                child.commits = item.commits;
                child.complexity = item.complexity;
                child.loc = item.loc;
            }

            current = child;
        }
    }

    return root;
}

/**
 * Flattens tree to get all leaf nodes.
 */
export function getLeafNodes(node: TreeNode): TreeNode[] {
    if (node.children.length === 0) return [node];
    return node.children.flatMap(getLeafNodes);
}

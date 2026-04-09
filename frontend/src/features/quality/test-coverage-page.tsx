// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/QualityManagement/TestCoverage/TestCoverage.js
// Changes: Functional component, Nivo Treemap

import { useMemo } from "react";
import { ResponsiveTreeMap } from "@nivo/treemap";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCypherQuery } from "@/hooks/use-cypher-query";
import { TEST_COVERAGE_QUERY, type MethodCoverage } from "@/api/queries/test-coverage";
import {
    ExpertModeToggle,
    ExpertModePanel,
    useExpertMode,
} from "@/components/cypher-editor/expert-mode";

interface TreeMapNode {
    name: string;
    children?: TreeMapNode[];
    loc?: number;
    coverage?: number;
    color?: string;
}

function coverageColor(coverage: number): string {
    if (coverage >= 80) return "#22c55e"; // green
    if (coverage >= 50) return "#eab308"; // yellow
    return "#ef4444"; // red
}

function buildCoverageTree(data: MethodCoverage[]): TreeMapNode {
    const root: TreeMapNode = { name: "root", children: [] };
    const classMap = new Map<string, TreeMapNode>();

    for (const item of data) {
        if (!classMap.has(item.fqn)) {
            classMap.set(item.fqn, {
                name: item.fqn.split(".").pop() ?? item.fqn,
                children: [],
            });
        }
        const classNode = classMap.get(item.fqn)!;
        classNode.children!.push({
            name: item.signature,
            loc: Math.max(item.loc, 1),
            coverage: item.coverage,
            color: coverageColor(item.coverage),
        });
    }

    // Group classes by package
    const pkgMap = new Map<string, TreeMapNode>();
    for (const [fqn, classNode] of classMap) {
        const parts = fqn.split(".");
        const pkg = parts.slice(0, -1).join(".") || "default";
        if (!pkgMap.has(pkg)) {
            pkgMap.set(pkg, { name: pkg.split(".").pop() ?? pkg, children: [] });
        }
        pkgMap.get(pkg)!.children!.push(classNode);
    }

    root.children = Array.from(pkgMap.values());
    return root;
}

export function TestCoveragePage() {
    const { data, refetch } = useCypherQuery<MethodCoverage>(TEST_COVERAGE_QUERY);
    const expert = useExpertMode();

    const treeData = useMemo(() => {
        if (!data || data.length === 0) return null;
        return buildCoverageTree(data);
    }, [data]);

    return (
        <div>
            <h1 className="mb-6 text-2xl font-bold">Test Coverage</h1>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div>
                        <CardTitle className="text-base">Coverage Treemap</CardTitle>
                        <p className="text-xs text-muted-foreground">
                            Size = LOC. Color: green &ge; 80%, yellow &ge; 50%, red &lt; 50%.
                        </p>
                    </div>
                    <ExpertModeToggle onClick={expert.toggle} isOpen={expert.isOpen} />
                </CardHeader>
                <CardContent>
                    {expert.isOpen && (
                        <ExpertModePanel
                            storageKey="test_coverage"
                            originalQuery={TEST_COVERAGE_QUERY}
                            onExecute={refetch}
                        />
                    )}
                    {treeData ? (
                        <div className="h-[600px]">
                            <ResponsiveTreeMap
                                data={treeData}
                                identity="name"
                                value="loc"
                                leavesOnly={true}
                                label="name"
                                labelSkipSize={12}
                                colors={(node) => {
                                    return node.data.color ?? "#ccc";
                                }}
                                borderWidth={1}
                                borderColor="var(--color-border)"
                                margin={{ top: 10, right: 10, bottom: 10, left: 10 }}
                            />
                        </div>
                    ) : (
                        <p className="py-8 text-center text-muted-foreground">
                            No test coverage data available.
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

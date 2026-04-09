// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/RiskManagement/Hotspots/Hotspots.js
// Changes: Functional component, simplified tree + detail panel (D3 circle packing can be added later)

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCypherQuery } from "@/hooks/use-cypher-query";
import { HOTSPOTS_QUERY, type HotspotData } from "@/api/queries/hotspots";
import { buildHierarchy, getLeafNodes, type TreeNode } from "@/lib/circle-packing";
import { useNeo4j } from "@/contexts/neo4j-context";
import {
    ExpertModeToggle,
    ExpertModePanel,
    useExpertMode,
} from "@/components/cypher-editor/expert-mode";

function HotspotItem({
    node,
    maxCommits,
}: {
    node: TreeNode;
    maxCommits: number;
}) {
    const intensity = maxCommits > 0 ? node.commits / maxCommits : 0;
    const bgColor = `rgba(239, 68, 68, ${intensity * 0.6})`;

    return (
        <div
            className="flex items-center justify-between rounded px-3 py-2"
            style={{ backgroundColor: bgColor }}
        >
            <div className="min-w-0 flex-1">
                <span className="font-mono text-sm">{node.shortName}</span>
                <span className="ml-2 text-xs text-muted-foreground">{node.fqn}</span>
            </div>
            <div className="flex gap-2">
                <Badge variant="outline" className="text-xs">
                    {node.commits} commits
                </Badge>
                <Badge variant="outline" className="text-xs">
                    {node.loc} LOC
                </Badge>
                <Badge variant="outline" className="text-xs">
                    C:{node.complexity}
                </Badge>
            </div>
        </div>
    );
}

export function HotspotsPage() {
    const { settings } = useNeo4j();
    const { data, refetch } = useCypherQuery<HotspotData>(HOTSPOTS_QUERY);
    const expert = useExpertMode();
    const [sortBy, setSortBy] = useState<"commits" | "complexity" | "loc">("commits");

    const { hotspots, maxCommits } = useMemo(() => {
        if (!data || data.length === 0) return { hotspots: [], maxCommits: 0 };

        const tree = buildHierarchy(settings.projectName, data);
        const leaves = getLeafNodes(tree);
        const maxCommits = Math.max(...leaves.map((n) => n.commits), 1);
        const threshold = (settings.hotspotThreshold / 100) * maxCommits;

        const hotspots = leaves
            .filter((n) => n.commits >= threshold)
            .sort((a, b) => b[sortBy] - a[sortBy]);

        return { hotspots, maxCommits };
    }, [data, settings.projectName, settings.hotspotThreshold, sortBy]);

    return (
        <div>
            <h1 className="mb-6 text-2xl font-bold">Hotspots</h1>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div>
                        <CardTitle className="text-base">
                            Code Hotspots ({hotspots.length} items)
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                            Types with commits &ge; {settings.hotspotThreshold}% of max. Color
                            intensity = commit frequency.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <select
                            className="rounded border bg-background px-2 py-1 text-xs"
                            value={sortBy}
                            onChange={(e) =>
                                setSortBy(e.target.value as "commits" | "complexity" | "loc")
                            }
                        >
                            <option value="commits">Sort by Commits</option>
                            <option value="complexity">Sort by Complexity</option>
                            <option value="loc">Sort by LOC</option>
                        </select>
                        <ExpertModeToggle onClick={expert.toggle} isOpen={expert.isOpen} />
                    </div>
                </CardHeader>
                <CardContent>
                    {expert.isOpen && (
                        <ExpertModePanel
                            storageKey="hotspots"
                            originalQuery={HOTSPOTS_QUERY}
                            onExecute={refetch}
                        />
                    )}
                    {hotspots.length > 0 ? (
                        <div className="space-y-1">
                            {hotspots.map((node) => (
                                <HotspotItem
                                    key={node.fqn}
                                    node={node}
                                    maxCommits={maxCommits}
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="py-8 text-center text-muted-foreground">
                            No hotspot data available.
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

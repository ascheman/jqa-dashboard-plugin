// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/Architecture/Structure/Structure.js
// Changes: Functional component, simplified tree view (no D3 circle packing yet — placeholder)

import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCypherQuery } from "@/hooks/use-cypher-query";
import { HOTSPOTS_QUERY, type HotspotData } from "@/api/queries/hotspots";
import { buildHierarchy, type TreeNode } from "@/lib/circle-packing";
import { useNeo4j } from "@/contexts/neo4j-context";
import {
    ExpertModeToggle,
    ExpertModePanel,
    useExpertMode,
} from "@/components/cypher-editor/expert-mode";

function TreeNodeView({
    node,
    depth,
    selectedFqn,
    onSelect,
}: {
    node: TreeNode;
    depth: number;
    selectedFqn: string | null;
    onSelect: (fqn: string) => void;
}) {
    const [expanded, setExpanded] = useState(depth < 2);
    const hasChildren = node.children.length > 0;
    const isSelected = node.fqn === selectedFqn;

    return (
        <div style={{ marginLeft: depth * 16 }}>
            <button
                className={`flex w-full items-center gap-1 rounded px-2 py-0.5 text-left text-sm hover:bg-accent ${
                    isSelected ? "bg-accent font-medium" : ""
                }`}
                onClick={() => {
                    if (hasChildren) setExpanded(!expanded);
                    onSelect(node.fqn);
                }}
            >
                {hasChildren && (
                    <span className="text-xs text-muted-foreground">
                        {expanded ? "▼" : "▶"}
                    </span>
                )}
                <span>{node.shortName}</span>
                {node.loc > 0 && (
                    <span className="ml-auto text-xs text-muted-foreground">{node.loc} LOC</span>
                )}
            </button>
            {expanded &&
                hasChildren &&
                node.children.map((child) => (
                    <TreeNodeView
                        key={child.fqn}
                        node={child}
                        depth={depth + 1}
                        selectedFqn={selectedFqn}
                        onSelect={onSelect}
                    />
                ))}
        </div>
    );
}

export function StructurePage() {
    const { settings } = useNeo4j();
    const { data, refetch } = useCypherQuery<HotspotData>(HOTSPOTS_QUERY);
    const expert = useExpertMode();
    const [selectedFqn, setSelectedFqn] = useState<string | null>(null);

    const tree = useMemo(() => {
        if (!data || data.length === 0) return null;
        return buildHierarchy(settings.projectName, data);
    }, [data, settings.projectName]);

    const selectedNode = useMemo(() => {
        if (!tree || !selectedFqn) return null;
        function find(node: TreeNode): TreeNode | null {
            if (node.fqn === selectedFqn) return node;
            for (const child of node.children) {
                const found = find(child);
                if (found) return found;
            }
            return null;
        }
        return find(tree);
    }, [tree, selectedFqn]);

    return (
        <div>
            <h1 className="mb-6 text-2xl font-bold">Structure</h1>
            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-base">Package Tree</CardTitle>
                        <ExpertModeToggle onClick={expert.toggle} isOpen={expert.isOpen} />
                    </CardHeader>
                    <CardContent>
                        {expert.isOpen && (
                            <ExpertModePanel
                                storageKey="structure"
                                originalQuery={HOTSPOTS_QUERY}
                                onExecute={refetch}
                            />
                        )}
                        <div className="max-h-[600px] overflow-auto">
                            {tree ? (
                                <TreeNodeView
                                    node={tree}
                                    depth={0}
                                    selectedFqn={selectedFqn}
                                    onSelect={setSelectedFqn}
                                />
                            ) : (
                                <p className="py-4 text-center text-muted-foreground">
                                    No structure data available.
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {selectedNode ? (
                            <div className="space-y-2">
                                <div className="text-sm">
                                    <span className="text-muted-foreground">FQN: </span>
                                    <span className="font-mono">{selectedNode.fqn}</span>
                                </div>
                                <div className="text-sm">
                                    <span className="text-muted-foreground">LOC: </span>
                                    <span className="font-mono">{selectedNode.loc}</span>
                                </div>
                                <div className="text-sm">
                                    <span className="text-muted-foreground">Complexity: </span>
                                    <span className="font-mono">{selectedNode.complexity}</span>
                                </div>
                                <div className="text-sm">
                                    <span className="text-muted-foreground">Commits: </span>
                                    <span className="font-mono">{selectedNode.commits}</span>
                                </div>
                                <div className="text-sm">
                                    <span className="text-muted-foreground">Children: </span>
                                    <span className="font-mono">{selectedNode.children.length}</span>
                                </div>
                            </div>
                        ) : (
                            <p className="py-4 text-center text-muted-foreground">
                                Select a node from the tree to see details.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/ResourceManagement/KnowledgeDistribution/KnowledgeDistribution.js
// Changes: Functional component, Nivo latest API

import { useMemo } from "react";
import { ResponsiveBar } from "@nivo/bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCypherQuery } from "@/hooks/use-cypher-query";
import { KNOWLEDGE_DISTRIBUTION_QUERY, type KnowledgeEntry } from "@/api/queries/knowledge";
import {
    ExpertModeToggle,
    ExpertModePanel,
    useExpertMode,
} from "@/components/cypher-editor/expert-mode";

export function KnowledgeDistributionPage() {
    const { data, refetch } = useCypherQuery<KnowledgeEntry>(KNOWLEDGE_DISTRIBUTION_QUERY);
    const expert = useExpertMode();

    const { barData, fileTypes } = useMemo(() => {
        if (!data || data.length === 0) return { barData: [], fileTypes: [] as string[] };

        const typeSet = new Set<string>();
        const authorMap = new Map<string, Record<string, number>>();

        for (const entry of data) {
            const ft = entry.filetype ?? "unknown";
            typeSet.add(ft);
            if (!authorMap.has(entry.author)) {
                authorMap.set(entry.author, {});
            }
            const record = authorMap.get(entry.author)!;
            record[ft] = (record[ft] ?? 0) + entry.files;
        }

        const fileTypes = Array.from(typeSet);
        const barData = Array.from(authorMap.entries())
            .map(([author, types]) => ({ author, ...types }) as Record<string, string | number>)
            .sort((a, b) => {
                const totalA = fileTypes.reduce((sum, ft) => sum + ((a[ft] as number) ?? 0), 0);
                const totalB = fileTypes.reduce((sum, ft) => sum + ((b[ft] as number) ?? 0), 0);
                return totalB - totalA;
            })
            .slice(0, 30);

        return { barData, fileTypes };
    }, [data]);

    return (
        <div>
            <h1 className="mb-6 text-2xl font-bold">Knowledge Distribution</h1>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-base">Files per Author by Type</CardTitle>
                    <ExpertModeToggle onClick={expert.toggle} isOpen={expert.isOpen} />
                </CardHeader>
                <CardContent>
                    {expert.isOpen && (
                        <ExpertModePanel
                            storageKey="knowledge_distribution"
                            originalQuery={KNOWLEDGE_DISTRIBUTION_QUERY}
                            onExecute={refetch}
                        />
                    )}
                    {barData.length > 0 ? (
                        <div className="h-[500px]">
                            <ResponsiveBar
                                data={barData}
                                keys={fileTypes}
                                indexBy="author"
                                margin={{ top: 10, right: 130, bottom: 50, left: 120 }}
                                padding={0.3}
                                layout="horizontal"
                                legends={[
                                    {
                                        dataFrom: "keys",
                                        anchor: "bottom-right",
                                        direction: "column",
                                        translateX: 120,
                                        itemWidth: 100,
                                        itemHeight: 20,
                                        itemsSpacing: 2,
                                    },
                                ]}
                            />
                        </div>
                    ) : (
                        <p className="py-8 text-center text-muted-foreground">
                            No knowledge distribution data available.
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

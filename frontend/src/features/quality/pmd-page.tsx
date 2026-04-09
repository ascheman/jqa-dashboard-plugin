// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/QualityManagement/StaticCodeAnalysis/PMD/PMD.js
// Changes: Functional component, Nivo radar, Shadcn cards

import { useMemo } from "react";
import { ResponsiveRadar } from "@nivo/radar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCypherQuery } from "@/hooks/use-cypher-query";
import {
    PMD_QUERY,
    PMD_CATEGORIES,
    groupByCategory,
    type PmdViolation,
} from "@/api/queries/pmd";
import {
    ExpertModeToggle,
    ExpertModePanel,
    useExpertMode,
} from "@/components/cypher-editor/expert-mode";

const PRIORITY_COLORS = [
    "", // index 0 unused
    "bg-red-600 text-white",
    "bg-orange-500 text-white",
    "bg-yellow-500 text-black",
    "bg-blue-500 text-white",
    "bg-gray-400 text-black",
];

function ViolationCard({
    category,
    violations,
}: {
    category: string;
    violations: PmdViolation[];
}) {
    return (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-sm">
                    <span>{category}</span>
                    <Badge variant="outline">{violations.length}</Badge>
                </CardTitle>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[300px]">
                    <div className="space-y-3">
                        {violations.map((v, i) => (
                            <div key={i} className="rounded border p-2 text-xs">
                                <div className="mb-1 flex items-center gap-2">
                                    <span
                                        className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-medium ${PRIORITY_COLORS[v.priority] ?? ""}`}
                                    >
                                        P{v.priority}
                                    </span>
                                    {v.externalInfoUrl && (
                                        <a
                                            href={v.externalInfoUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-blue-600 underline dark:text-blue-400"
                                        >
                                            Rule docs
                                        </a>
                                    )}
                                </div>
                                <p className="mb-1">{v.message}</p>
                                <p className="font-mono text-muted-foreground">
                                    {v.fileFqn}
                                    {v.method ? `:${v.method}` : ""}
                                    {" "}L{v.beginLine}-{v.endLine}
                                </p>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}

export function PmdPage() {
    const { data, refetch } = useCypherQuery<PmdViolation>(PMD_QUERY);
    const expert = useExpertMode();

    const grouped = useMemo(() => {
        if (!data) return {};
        return groupByCategory(data);
    }, [data]);

    const radarData = useMemo(() => {
        return PMD_CATEGORIES.map((cat) => ({
            category: cat,
            violations: grouped[cat]?.length ?? 0,
        }));
    }, [grouped]);

    return (
        <div>
            <h1 className="mb-6 text-2xl font-bold">PMD — Static Code Analysis</h1>

            <div className="mb-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-base">Violations by Category</CardTitle>
                        <ExpertModeToggle onClick={expert.toggle} isOpen={expert.isOpen} />
                    </CardHeader>
                    <CardContent>
                        {expert.isOpen && (
                            <ExpertModePanel
                                storageKey="pmd"
                                originalQuery={PMD_QUERY}
                                onExecute={refetch}
                            />
                        )}
                        {data && data.length > 0 ? (
                            <div className="h-[400px]">
                                <ResponsiveRadar
                                    data={radarData}
                                    keys={["violations"]}
                                    indexBy="category"
                                    maxValue="auto"
                                    margin={{ top: 70, right: 80, bottom: 40, left: 80 }}
                                    gridLevels={5}
                                    gridShape="circular"
                                    dotSize={8}
                                    dotBorderWidth={2}
                                    fillOpacity={0.25}
                                />
                            </div>
                        ) : (
                            <p className="py-8 text-center text-muted-foreground">
                                No PMD data available.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>

            {Object.keys(grouped).length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {Object.entries(grouped).map(([category, violations]) => (
                        <ViolationCard
                            key={category}
                            category={category}
                            violations={violations}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/Architecture/Dependencies/Dependencies.js
// Changes: Functional component, Nivo latest API, TypeScript

import { useMemo } from "react";
import { ResponsiveChord } from "@nivo/chord";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCypherQuery } from "@/hooks/use-cypher-query";
import {
    DEPENDENCIES_DETAIL_QUERY,
    buildChordMatrix,
    type PackageDependency,
} from "@/api/queries/dependencies";
import {
    ExpertModeToggle,
    ExpertModePanel,
    useExpertMode,
} from "@/components/cypher-editor/expert-mode";

export function DependenciesPage() {
    const { data, refetch } = useCypherQuery<PackageDependency>(DEPENDENCIES_DETAIL_QUERY);
    const expert = useExpertMode();

    const chordData = useMemo(() => {
        if (!data || data.length === 0) return null;
        return buildChordMatrix(data);
    }, [data]);

    return (
        <div>
            <h1 className="mb-6 text-2xl font-bold">Dependencies</h1>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-base">Package Dependencies</CardTitle>
                    <ExpertModeToggle onClick={expert.toggle} isOpen={expert.isOpen} />
                </CardHeader>
                <CardContent>
                    {expert.isOpen && (
                        <ExpertModePanel
                            storageKey="dependencies"
                            originalQuery={DEPENDENCIES_DETAIL_QUERY}
                            onExecute={refetch}
                        />
                    )}
                    {chordData ? (
                        <div className="h-[600px]">
                            <ResponsiveChord
                                data={chordData.matrix}
                                keys={chordData.keys}
                                margin={{ top: 60, right: 60, bottom: 90, left: 60 }}
                                padAngle={0.02}
                                innerRadiusRatio={0.96}
                                innerRadiusOffset={0.02}
                                arcOpacity={1}
                                arcBorderWidth={1}
                                ribbonOpacity={0.5}
                                ribbonBorderWidth={1}
                                labelRotation={-90}
                                labelTextColor="var(--color-foreground)"
                            />
                        </div>
                    ) : (
                        <p className="py-8 text-center text-muted-foreground">
                            No dependency data available.
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

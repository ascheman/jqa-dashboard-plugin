// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/Architecture/FileTypes/FileTypes.js
// Changes: Functional component, Nivo latest API, expert mode

import { ResponsivePie } from "@nivo/pie";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCypherQuery } from "@/hooks/use-cypher-query";
import { FILE_TYPES_QUERY, type FileTypeCount } from "@/api/queries/file-types";
import {
    ExpertModeToggle,
    ExpertModePanel,
    useExpertMode,
} from "@/components/cypher-editor/expert-mode";

export function FileTypesPage() {
    const { data, refetch } = useCypherQuery<FileTypeCount>(FILE_TYPES_QUERY);
    const expert = useExpertMode();

    const pieData = (data ?? [])
        .filter((d) => d.files > 0)
        .map((d) => ({
            id: d.filetype ?? "unknown",
            label: d.filetype ?? "unknown",
            value: d.files,
        }));

    return (
        <div>
            <h1 className="mb-6 text-2xl font-bold">File Types</h1>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-base">File Type Distribution</CardTitle>
                    <ExpertModeToggle onClick={expert.toggle} isOpen={expert.isOpen} />
                </CardHeader>
                <CardContent>
                    {expert.isOpen && (
                        <ExpertModePanel
                            storageKey="filetype"
                            originalQuery={FILE_TYPES_QUERY}
                            onExecute={refetch}
                        />
                    )}
                    {pieData.length > 0 ? (
                        <div className="h-[500px]">
                            <ResponsivePie
                                data={pieData}
                                margin={{ top: 40, right: 80, bottom: 80, left: 80 }}
                                innerRadius={0.5}
                                padAngle={0.7}
                                cornerRadius={3}
                                activeOuterRadiusOffset={8}
                                arcLinkLabelsSkipAngle={10}
                                arcLinkLabelsTextColor="var(--color-foreground)"
                                arcLabelsSkipAngle={10}
                            />
                        </div>
                    ) : (
                        <p className="py-8 text-center text-muted-foreground">
                            No file type data available.
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

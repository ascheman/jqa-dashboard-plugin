// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/Dashboard.js
// Changes: Functional component, hooks, Shadcn Card, expert mode

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNeo4j } from "@/contexts/neo4j-context";
import { useCypherQuery } from "@/hooks/use-cypher-query";
import {
    STRUCTURE_QUERY,
    DEPENDENCIES_QUERY,
    ACTIVITY_QUERY,
    PMD_COUNT_QUERY,
    COVERAGE_QUERY,
    PLUGIN_DETECTION_QUERY,
    type StructureMetrics,
    type DependencyMetrics,
    type ActivityMetrics,
    type PluginAvailability,
} from "@/api/queries/dashboard";
import {
    ExpertModeToggle,
    ExpertModePanel,
    useExpertMode,
} from "@/components/cypher-editor/expert-mode";

function MetricRow({ label, value }: { label: string; value: number | string | null }) {
    return (
        <div className="flex justify-between border-b py-1.5 last:border-0">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-mono font-medium">{value ?? "—"}</span>
        </div>
    );
}

function ArchitectureCard() {
    const { data, refetch } = useCypherQuery<StructureMetrics>(STRUCTURE_QUERY);
    const expert = useExpertMode();
    const metrics = data?.[0];

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base">Architecture</CardTitle>
                <ExpertModeToggle onClick={expert.toggle} isOpen={expert.isOpen} />
            </CardHeader>
            <CardContent>
                {expert.isOpen && (
                    <ExpertModePanel
                        storageKey="dashboard_structure"
                        originalQuery={STRUCTURE_QUERY}
                        onExecute={refetch}
                    />
                )}
                {metrics && (
                    <div className="mt-2">
                        <MetricRow label="Classes" value={metrics.classes} />
                        <MetricRow label="Interfaces" value={metrics.interfaces} />
                        <MetricRow label="Enums" value={metrics.enums} />
                        <MetricRow label="Annotations" value={metrics.annotations} />
                        <MetricRow label="Methods" value={metrics.methods} />
                        <MetricRow label="Lines of Code" value={metrics.loc} />
                        <MetricRow label="Fields" value={metrics.fields} />
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function DependenciesCard() {
    const { data, refetch } = useCypherQuery<DependencyMetrics>(DEPENDENCIES_QUERY);
    const expert = useExpertMode();
    const metrics = data?.[0];

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base">Dependencies</CardTitle>
                <ExpertModeToggle onClick={expert.toggle} isOpen={expert.isOpen} />
            </CardHeader>
            <CardContent>
                {expert.isOpen && (
                    <ExpertModePanel
                        storageKey="dashboard_dependencies"
                        originalQuery={DEPENDENCIES_QUERY}
                        onExecute={refetch}
                    />
                )}
                {metrics && (
                    <div className="mt-2">
                        <MetricRow label="Dependencies" value={metrics.dependencies} />
                        <MetricRow label="Extends" value={metrics.extends} />
                        <MetricRow label="Implements" value={metrics.implements} />
                        <MetricRow label="Invocations" value={metrics.invocations} />
                        <MetricRow label="Reads" value={metrics.reads} />
                        <MetricRow label="Writes" value={metrics.writes} />
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function ActivityCard({ available }: { available: boolean }) {
    const { data, refetch } = useCypherQuery<ActivityMetrics>(ACTIVITY_QUERY);
    const expert = useExpertMode();
    const metrics = data?.[0];

    if (!available) return null;

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base">Resource Management</CardTitle>
                <ExpertModeToggle onClick={expert.toggle} isOpen={expert.isOpen} />
            </CardHeader>
            <CardContent>
                {expert.isOpen && (
                    <ExpertModePanel
                        storageKey="dashboard_activity"
                        originalQuery={ACTIVITY_QUERY}
                        onExecute={refetch}
                    />
                )}
                {metrics && (
                    <div className="mt-2">
                        <MetricRow label="Authors" value={metrics.authors} />
                        <MetricRow label="Commits (no merges)" value={metrics.commitsWithoutMerges} />
                        <MetricRow label="Merge commits" value={metrics.commitsWithMerges} />
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function QualityCard({ pmdAvailable, jacocoAvailable }: { pmdAvailable: boolean; jacocoAvailable: boolean }) {
    const pmd = useCypherQuery<{ count: number }>(PMD_COUNT_QUERY);
    const coverage = useCypherQuery<{ coverage: number }>(COVERAGE_QUERY);

    if (!pmdAvailable && !jacocoAvailable) return null;

    return (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-base">Quality Management</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="mt-2">
                    {pmdAvailable && (
                        <MetricRow label="PMD Violations" value={pmd.data?.[0]?.count ?? "—"} />
                    )}
                    {jacocoAvailable && (
                        <MetricRow
                            label="Test Coverage"
                            value={
                                coverage.data?.[0]?.coverage != null
                                    ? `${coverage.data[0].coverage}%`
                                    : "—"
                            }
                        />
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

export function DashboardPage() {
    const { status } = useNeo4j();
    const plugins = useCypherQuery<PluginAvailability>(PLUGIN_DETECTION_QUERY);
    const pluginData = plugins.data?.[0];

    if (status !== "connected") {
        return (
            <div className="flex items-center justify-center p-12 text-muted-foreground">
                Connect to a Neo4j database in Settings to view the dashboard.
            </div>
        );
    }

    return (
        <div>
            <h1 className="mb-6 text-2xl font-bold">Dashboard</h1>
            <div className="grid gap-6 md:grid-cols-2">
                <ArchitectureCard />
                <DependenciesCard />
                <ActivityCard available={pluginData?.git ?? false} />
                <QualityCard
                    pmdAvailable={pluginData?.pmd ?? false}
                    jacocoAvailable={pluginData?.jacoco ?? false}
                />
            </div>
        </div>
    );
}

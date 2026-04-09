// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/routes.js
// Changes: React Router v7, React.lazy + Suspense instead of react-loadable

import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/app-layout";

const DashboardPage = lazy(() =>
    import("@/features/dashboard/dashboard-page").then((m) => ({ default: m.DashboardPage })),
);
const StructurePage = lazy(() =>
    import("@/features/architecture/structure-page").then((m) => ({ default: m.StructurePage })),
);
const FileTypesPage = lazy(() =>
    import("@/features/architecture/file-types-page").then((m) => ({ default: m.FileTypesPage })),
);
const DependenciesPage = lazy(() =>
    import("@/features/architecture/dependencies-page").then((m) => ({
        default: m.DependenciesPage,
    })),
);
const ActivityPage = lazy(() =>
    import("@/features/resources/activity-page").then((m) => ({ default: m.ActivityPage })),
);
const KnowledgeDistributionPage = lazy(() =>
    import("@/features/resources/knowledge-distribution-page").then((m) => ({
        default: m.KnowledgeDistributionPage,
    })),
);
const HotspotsPage = lazy(() =>
    import("@/features/risks/hotspots-page").then((m) => ({ default: m.HotspotsPage })),
);
const PmdPage = lazy(() =>
    import("@/features/quality/pmd-page").then((m) => ({ default: m.PmdPage })),
);
const TestCoveragePage = lazy(() =>
    import("@/features/quality/test-coverage-page").then((m) => ({
        default: m.TestCoveragePage,
    })),
);
const SettingsPage = lazy(() =>
    import("@/features/settings/settings-page").then((m) => ({ default: m.SettingsPage })),
);
const CustomQueryPage = lazy(() =>
    import("@/features/custom-query/custom-query-page").then((m) => ({
        default: m.CustomQueryPage,
    })),
);

function LazyPage({ children }: { children: React.ReactNode }) {
    return (
        <Suspense
            fallback={
                <div className="flex items-center justify-center p-8 text-muted-foreground">
                    Loading...
                </div>
            }
        >
            {children}
        </Suspense>
    );
}

export const router = createBrowserRouter([
    {
        path: "/",
        element: <AppLayout />,
        children: [
            { index: true, element: <Navigate to="/dashboard" replace /> },
            {
                path: "dashboard",
                element: (
                    <LazyPage>
                        <DashboardPage />
                    </LazyPage>
                ),
            },
            {
                path: "architecture/structure",
                element: (
                    <LazyPage>
                        <StructurePage />
                    </LazyPage>
                ),
            },
            {
                path: "architecture/file-types",
                element: (
                    <LazyPage>
                        <FileTypesPage />
                    </LazyPage>
                ),
            },
            {
                path: "architecture/dependencies",
                element: (
                    <LazyPage>
                        <DependenciesPage />
                    </LazyPage>
                ),
            },
            {
                path: "resource-management/activity",
                element: (
                    <LazyPage>
                        <ActivityPage />
                    </LazyPage>
                ),
            },
            {
                path: "resource-management/knowledge-distribution",
                element: (
                    <LazyPage>
                        <KnowledgeDistributionPage />
                    </LazyPage>
                ),
            },
            {
                path: "risk-management/hotspots",
                element: (
                    <LazyPage>
                        <HotspotsPage />
                    </LazyPage>
                ),
            },
            {
                path: "quality-management/static-code-analysis/pmd",
                element: (
                    <LazyPage>
                        <PmdPage />
                    </LazyPage>
                ),
            },
            {
                path: "quality-management/test-coverage",
                element: (
                    <LazyPage>
                        <TestCoveragePage />
                    </LazyPage>
                ),
            },
            {
                path: "settings",
                element: (
                    <LazyPage>
                        <SettingsPage />
                    </LazyPage>
                ),
            },
            {
                path: "custom-query",
                element: (
                    <LazyPage>
                        <CustomQueryPage />
                    </LazyPage>
                ),
            },
            {
                path: "*",
                element: (
                    <div className="flex items-center justify-center p-12">
                        <h1 className="text-2xl font-bold text-muted-foreground">
                            404 — Page not found
                        </h1>
                    </div>
                ),
            },
        ],
    },
]);

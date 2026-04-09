// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/_nav.js
// Changes: TypeScript, Lucide icons, structured for Shadcn sidebar

import {
    LayoutDashboard,
    Network,
    FileType,
    GitFork,
    Activity,
    Users,
    Flame,
    Bug,
    ShieldCheck,
    Settings,
    Terminal,
    type LucideIcon,
} from "lucide-react";

export interface NavItem {
    title: string;
    path: string;
    icon: LucideIcon;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export const navItems: (NavItem | NavGroup)[] = [
    {
        title: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        title: "Architecture",
        items: [
            { title: "Structure", path: "/architecture/structure", icon: Network },
            { title: "File Types", path: "/architecture/file-types", icon: FileType },
            { title: "Dependencies", path: "/architecture/dependencies", icon: GitFork },
        ],
    },
    {
        title: "Resource Management",
        items: [
            { title: "Activity", path: "/resource-management/activity", icon: Activity },
            {
                title: "Knowledge Distribution",
                path: "/resource-management/knowledge-distribution",
                icon: Users,
            },
        ],
    },
    {
        title: "Risk Management",
        items: [{ title: "Hotspots", path: "/risk-management/hotspots", icon: Flame }],
    },
    {
        title: "Quality Management",
        items: [
            {
                title: "PMD",
                path: "/quality-management/static-code-analysis/pmd",
                icon: Bug,
            },
            {
                title: "Test Coverage",
                path: "/quality-management/test-coverage",
                icon: ShieldCheck,
            },
        ],
    },
    {
        title: "Settings",
        path: "/settings",
        icon: Settings,
    },
    {
        title: "Custom Query",
        path: "/custom-query",
        icon: Terminal,
    },
];

export function isNavGroup(item: NavItem | NavGroup): item is NavGroup {
    return "items" in item;
}

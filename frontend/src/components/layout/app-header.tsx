import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useNeo4j } from "@/contexts/neo4j-context";
import { Breadcrumbs } from "./breadcrumbs";

export function AppHeader() {
    const { status, settings } = useNeo4j();

    const statusColor = {
        connected: "bg-green-500",
        connecting: "bg-yellow-500",
        disconnected: "bg-gray-400",
        error: "bg-red-500",
    }[status];

    return (
        <header className="flex h-14 items-center gap-3 border-b px-4">
            <SidebarTrigger />
            <Separator orientation="vertical" className="h-6" />
            <span className="font-semibold">{settings.projectName}</span>
            <Breadcrumbs />
            <div className="ml-auto flex items-center gap-2">
                <div className={`h-2.5 w-2.5 rounded-full ${statusColor}`} />
                <Badge variant="outline" className="text-xs">
                    {status}
                </Badge>
            </div>
        </header>
    );
}

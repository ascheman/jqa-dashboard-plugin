// Ported from: https://github.com/softvis-research/jqa-dashboard/blob/master/src/views/Dashboard/DynamicBreadcrumb/DynamicBreadcrumb.js
// Changes: React Router v7, functional component, Tailwind styling

import { useLocation, Link } from "react-router-dom";

function formatSegment(segment: string): string {
    return segment
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

export function Breadcrumbs() {
    const location = useLocation();
    const segments = location.pathname.split("/").filter(Boolean);

    if (segments.length <= 1) return null;

    return (
        <nav className="flex items-center gap-1 text-sm text-muted-foreground">
            {segments.map((segment, index) => {
                const path = "/" + segments.slice(0, index + 1).join("/");
                const isLast = index === segments.length - 1;

                return (
                    <span key={path} className="flex items-center gap-1">
                        {index > 0 && <span>/</span>}
                        {isLast ? (
                            <span className="text-foreground">{formatSegment(segment)}</span>
                        ) : (
                            <Link to={path} className="hover:text-foreground">
                                {formatSegment(segment)}
                            </Link>
                        )}
                    </span>
                );
            })}
        </nav>
    );
}

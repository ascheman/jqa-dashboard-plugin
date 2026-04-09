import { useLocation, Link } from "react-router-dom";
import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { navItems, isNavGroup, type NavItem } from "./nav-config";

function NavMenuItems({ items }: { items: NavItem[] }) {
    const location = useLocation();

    return (
        <SidebarMenu>
            {items.map((item) => (
                <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton
                        isActive={location.pathname === item.path}
                        render={<Link to={item.path} />}
                    >
                        <item.icon />
                        <span>{item.title}</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            ))}
        </SidebarMenu>
    );
}

export function AppSidebar() {
    const topLevelItems = navItems.filter((item) => !isNavGroup(item)) as NavItem[];
    const groups = navItems.filter(isNavGroup);

    return (
        <Sidebar>
            <SidebarHeader className="border-b px-4 py-3">
                <span className="text-lg font-semibold">jQAssistant</span>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupContent>
                        <NavMenuItems items={topLevelItems.filter((i) => i.path === "/dashboard")} />
                    </SidebarGroupContent>
                </SidebarGroup>

                {groups.map((group) => (
                    <SidebarGroup key={group.title}>
                        <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <NavMenuItems items={group.items} />
                        </SidebarGroupContent>
                    </SidebarGroup>
                ))}

                <SidebarGroup>
                    <SidebarGroupContent>
                        <NavMenuItems
                            items={topLevelItems.filter((i) => i.path !== "/dashboard")}
                        />
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    );
}

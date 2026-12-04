import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard,
  Users,
  UtensilsCrossed,
  TrendingUp,
  Bell,
  FileText,
  UserCog,
  UsersRound,
  Pill,
  ChevronLeft,
  ChevronRight,
  Leaf,
  LogOut,
} from "lucide-react";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "", roles: ["admin", "bhw"] },
  { icon: Users, label: "Children", path: "/children", roles: ["admin", "bhw"] },
  { icon: Pill, label: "Vitamins", path: "/vitamins", roles: ["admin", "bhw"] },
  { icon: UtensilsCrossed, label: "Meal Tracker", path: "/meals", roles: ["bhw"] },
  { icon: TrendingUp, label: "Growth Monitor", path: "/growth", roles: ["bhw"] },
  { icon: Bell, label: "Alerts", path: "/alerts", roles: ["admin", "bhw"] },
  { icon: FileText, label: "Reports", path: "/reports", roles: ["admin", "bhw"] },
  { icon: UserCog, label: "BHW Management", path: "/bhws", roles: ["admin"] },
  { icon: UsersRound, label: "Guardians", path: "/guardians", roles: ["admin", "bhw"] },
];

interface SidebarContentProps {
  collapsed?: boolean;
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
  showCollapseToggle?: boolean;
}

function SidebarContent({
  collapsed = false,
  onNavigate,
  onToggleCollapse,
  showCollapseToggle = false,
}: SidebarContentProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, staffRole } = useAuth();
  const portalLabel = staffRole === "bhw" ? "BHW Portal" : "Admin Portal";
  const basePath = staffRole === "bhw" ? "/bhw" : "/admin";

  const handleLogout = () => {
    logout();
    navigate("/");
    onNavigate?.();
  };

  return (
    <>
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-sidebar-border px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary">
          <Leaf className="h-5 w-5 text-primary-foreground" />
        </div>
        {!collapsed && <div className="min-w-0"><p className="truncate text-lg font-bold tracking-tight text-sidebar-foreground">Nutri-Track</p><p className="truncate text-xs text-white/60">Child Nutrition Tracker</p></div>}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-4">
        {navItems.filter((item) => staffRole && item.roles.includes(staffRole)).map((item) => {
          const itemPath = `${basePath}${item.path}`;
          const active = location.pathname === itemPath;
          return (
            <Link
              key={itemPath}
              to={itemPath}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 ${
                active
                    ? "bg-gradient-to-r from-[#2e5eab] to-[#29477f] text-white shadow-sm"
                  : "text-white hover:bg-sidebar-accent/50 hover:text-white"
              }`}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-1 px-2 pb-2">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-destructive/80 transition-colors hover:bg-destructive/10"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
        {showCollapseToggle && onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="flex w-full items-center justify-center rounded-lg p-2 text-muted-foreground transition-colors hover:bg-sidebar-accent"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>
    </>
  );
}

export function MobileSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-sidebar">
      <SidebarContent onNavigate={onNavigate} />
    </div>
  );
}

export function BhwSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const basePath = "/bhw";
  const bhwItems = navItems.filter((item) => item.roles.includes("bhw"));

  return (
    <div className="flex h-full flex-col bg-[#172b4d] text-white">
      <div className="flex h-[72px] shrink-0 items-center gap-3 border-b border-white/10 px-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6ad0b1] shadow-[0_6px_18px_rgba(106,208,177,0.2)]"><Leaf className="h-5 w-5 text-[#17324e]" /></div>
        <div className="min-w-0"><p className="truncate text-sm font-bold tracking-tight">Nutri-Track</p><p className="truncate text-[10px] text-white/55">BHW workspace</p></div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="BHW navigation">
        <div className="space-y-1.5">
          <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Workspace</p>
          {bhwItems.map((item) => {
            const itemPath = `${basePath}${item.path}`;
            const active = location.pathname === itemPath;
            return (
              <Link key={itemPath} to={itemPath} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-150 ${active ? "bg-white/[0.12] text-white shadow-sm ring-1 ring-white/[0.08] before:absolute before:left-0 before:top-1/2 before:h-7 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-[#6ad0b1]" : "text-white/70 hover:bg-white/[0.07] hover:text-white"}`}>
                <item.icon className="h-[18px] w-[18px] shrink-0" /><span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function AdminSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const basePath = "/admin";
  const adminItems = navItems.filter((item) => item.roles.includes("admin"));
  const workspaceItems = adminItems.filter((item) => item.path !== "/bhws" && item.path !== "/guardians");
  const managementItems = adminItems.filter((item) => item.path === "/bhws" || item.path === "/guardians");

  const renderItems = (items: typeof navItems) => items.map((item) => {
    const itemPath = `${basePath}${item.path}`;
    const active = location.pathname === itemPath;
    return (
      <Link key={itemPath} to={itemPath} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-150 ${active ? "bg-white/[0.12] text-white shadow-sm ring-1 ring-white/[0.08] before:absolute before:left-0 before:top-1/2 before:h-7 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-[#6ad0b1]" : "text-white/70 hover:bg-white/[0.07] hover:text-white"}`}>
        <item.icon className="h-[18px] w-[18px] shrink-0" /><span>{item.label}</span>
      </Link>
    );
  });

  return (
    <div className="flex h-full flex-col bg-[#172b4d] text-white">
      <div className="flex h-[72px] shrink-0 items-center gap-3 border-b border-white/10 px-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6ad0b1] shadow-[0_6px_18px_rgba(106,208,177,0.2)]"><Leaf className="h-5 w-5 text-[#17324e]" /></div>
        <div className="min-w-0"><p className="truncate text-sm font-bold tracking-tight">Nutri-Track</p><p className="truncate text-[10px] text-white/55">Admin workspace</p></div>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Admin navigation">
        <div className="space-y-1.5">
          <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Workspace</p>
          {renderItems(workspaceItems)}
        </div>
        <div className="space-y-1.5 border-t border-white/10 pt-4">
          <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Management</p>
          {renderItems(managementItems)}
        </div>
      </nav>
    </div>
  );
}

export default function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`fixed left-0 top-0 z-40 hidden h-screen border-r border-sidebar-border bg-sidebar transition-all duration-300 md:flex md:flex-col ${
        collapsed ? "w-[68px]" : "w-[240px]"
      }`}
    >
      <SidebarContent
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((value) => !value)}
        showCollapseToggle
      />
    </aside>
  );
}

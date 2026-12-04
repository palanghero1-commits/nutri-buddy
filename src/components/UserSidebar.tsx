import { Link, useLocation, useNavigate } from "react-router-dom";
import { Baby, LayoutDashboard, Leaf, Plus, Salad, TrendingUp, UserRound } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useNutriData } from "@/hooks/useNutriData";

interface UserSidebarContentProps {
  onNavigate?: () => void;
}

function UserSidebarContent({ onNavigate }: UserSidebarContentProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { children } = useNutriData();
  const myChildren = children.filter((child) => child.createdByEmail === currentUser?.email);
  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/user" },
    { icon: Salad, label: "Meals & nutrition", path: "/user/meals" },
    { icon: TrendingUp, label: "Growth", path: "/user/growth" },
  ];

  return (
    <div className="flex h-full flex-col bg-[#172b4d] text-white">
      <div className="flex h-[72px] shrink-0 items-center gap-3 border-b border-white/10 px-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6ad0b1] shadow-[0_6px_18px_rgba(106,208,177,0.2)]">
          <Leaf className="h-5 w-5 text-[#17324e]" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold tracking-tight text-white">Nutri-Track</p>
          <p className="truncate text-[10px] text-white/55">Guardian workspace</p>
        </div>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Guardian navigation">
        <div className="space-y-1.5">
          <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Workspace</p>
          {menuItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-150 ${
                  active
                    ? "bg-white/[0.12] text-white shadow-sm ring-1 ring-white/[0.08] before:absolute before:left-0 before:top-1/2 before:h-7 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:bg-[#6ad0b1]"
                    : "text-white/70 hover:bg-white/[0.07] hover:text-white"
                }`}
              >
                <item.icon className="h-[18px] w-[18px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="space-y-1.5 border-t border-white/[0.08] pt-4">
          <div className="flex items-center justify-between px-3 pb-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Your family</p>
            <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-semibold text-white/55">{myChildren.length}</span>
          </div>
          {myChildren.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-3 text-xs font-medium text-white/55">
              <div className="flex items-center gap-3"><Baby className="h-5 w-5 shrink-0" /><span>No children yet</span></div>
              <p className="mt-2 text-[10px] leading-5 text-white/45">Add a child to begin tracking.</p>
            </div>
          ) : (
            myChildren.map((child) => {
              const path = `/user/children/${child.id}`;
              const active = location.pathname === path;
              return (
                <Link
                  key={child.id}
                  to={path}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-2 py-1.5 text-[10px] font-semibold transition-all duration-150 ${
                    active ? "bg-white/[0.12] text-white ring-1 ring-white/[0.08]" : "text-white/70 hover:bg-white/[0.07] hover:text-white"
                  }`}
                >
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${active ? "bg-[#6ad0b1]/15 text-[#8ce3c7]" : "bg-white/[0.07] text-white/60"}`}><UserRound className="h-4 w-4" /></span>
                  <span className="truncate">{child.name}</span>
                </Link>
              );
            })
          )}
          <button
            type="button"
            onClick={() => {
              navigate("/user?dialog=child");
              onNavigate?.();
            }}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#6ad0b1] px-3 py-2.5 text-[10px] font-bold text-[#17324e] shadow-sm shadow-black/10 transition hover:bg-[#7cddbe] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a1ecd7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#172b4d]"
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span>Add Child</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export function MobileUserSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return <UserSidebarContent onNavigate={onNavigate} />;
}

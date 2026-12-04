import { useState, type ReactNode } from "react";
import { ChevronDown, Leaf, LogOut, Menu, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AdminSidebarContent, BhwSidebarContent } from "./AppSidebar";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import NotificationCenter from "@/components/NotificationCenter";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export default function AppLayout({ children }: { children: ReactNode }) {
  const { staffRole, staffUser, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isBhw = staffRole === "bhw";
  const portalLabel = isBhw ? "BHW Portal" : "Admin Portal";
  const profilePath = isBhw ? "/bhw/profile" : null;

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className={`min-h-screen ${isBhw ? "bhw-app" : "admin-app"} bg-[#f3f7fc]`}>
      <main className="min-h-screen">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-[#e3ebf5] bg-white/90 px-4 py-3 shadow-[0_4px_18px_rgba(42,67,103,0.035)] backdrop-blur-xl sm:gap-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger asChild>
                <button type="button" aria-label={`Open ${isBhw ? "BHW" : "admin"} navigation`} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e0e9f4] bg-white text-[#476385] shadow-sm transition hover:border-[#cbdcf1] hover:bg-[#f5f8fc] hover:text-[#2866ba] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6a9be4]">
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className={`${isBhw ? "bhw-dialog" : "admin-dialog"} w-[240px] border-0 bg-[#172b4d] p-0 text-white sm:max-w-[240px]`}>
                <SheetTitle className="sr-only">{portalLabel} navigation</SheetTitle>
                <SheetDescription className="sr-only">Navigate between {portalLabel} pages.</SheetDescription>
                {isBhw
                  ? <BhwSidebarContent onNavigate={() => setSidebarOpen(false)} />
                  : <AdminSidebarContent onNavigate={() => setSidebarOpen(false)} />}
              </SheetContent>
            </Sheet>

            <div className="flex min-w-0 items-center gap-2.5 md:hidden">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2866ba]"><Leaf className="h-5 w-5 text-white" /></div>
              <div className="min-w-0"><p className="truncate text-sm font-bold text-[#142650]">Nutri-Track</p><p className="text-[10px] text-[#8291a8]">{portalLabel}</p></div>
            </div>
            <div className="hidden md:block"><p className="text-xs font-semibold text-[#536783]">{portalLabel}</p><p className="text-[10px] text-[#8291a8]">Child Nutrition Tracker</p></div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <NotificationCenter />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="Open account menu" className="flex items-center gap-2 rounded-full border border-transparent p-1.5 text-left transition hover:border-[#e5ecf5] hover:bg-[#f5f8fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6a9be4]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8f1ff] text-xs font-bold text-[#2866ba] ring-1 ring-[#d7e6fb]">{(staffUser?.name || "Staff").split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span>
                  <span className="hidden max-w-32 truncate text-xs font-semibold text-[#314765] sm:block">{staffUser?.name || "Staff"}</span>
                  <ChevronDown className="hidden h-4 w-4 text-[#8291a8] sm:block" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={`${isBhw ? "bhw-dialog" : "admin-dialog"} w-60 rounded-xl border-[#e3ebf5] p-1.5 shadow-lg`}>
                <DropdownMenuLabel className="px-2 py-2 font-normal">
                  <span className="block truncate text-xs font-semibold text-[#263c5c]">{staffUser?.name || (isBhw ? "BHW" : "Admin")}</span>
                  <span className="mt-0.5 block truncate text-[10px] text-[#8291a8]">{staffUser?.email}</span>
                </DropdownMenuLabel>
                {profilePath && <>
                  <DropdownMenuSeparator className="bg-[#edf2f8]" />
                  <DropdownMenuItem onSelect={() => navigate(profilePath)} className="cursor-pointer gap-2 rounded-lg text-xs text-[#536783] focus:bg-[#f2f7fc]"><UserRound className="h-4 w-4" />Account profile</DropdownMenuItem>
                </>}
                <DropdownMenuSeparator className="bg-[#edf2f8]" />
                <DropdownMenuItem onSelect={handleLogout} className="cursor-pointer gap-2 rounded-lg text-xs text-[#536783] focus:bg-[#f2f7fc]"><LogOut className="h-4 w-4" />Log out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}

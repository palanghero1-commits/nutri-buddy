import { useState, type ReactNode } from "react";
import { ChevronDown, Leaf, LogOut, Menu, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileUserSidebarContent } from "./UserSidebar";
import NotificationCenter from "@/components/NotificationCenter";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "GU";
}

export default function UserLayout({ children }: { children: ReactNode }) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <div className="guardian-app min-h-screen bg-[#f3f7fc] text-[#172b4d]">
        <main className="min-h-screen">
          <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b border-[#e5ecf5]/90 bg-white/90 px-4 py-3 shadow-[0_4px_18px_rgba(42,67,103,0.035)] backdrop-blur-xl sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <SheetTrigger asChild>
                <button type="button" aria-label="Open navigation" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e0e9f4] bg-white text-[#476385] shadow-sm transition hover:border-[#cbdcf1] hover:bg-[#f5f8fc] hover:text-[#2866ba] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6a9be4]">
                  <Menu className="h-5 w-5" />
                </button>
              </SheetTrigger>
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#2866ba] shadow-sm shadow-[#2866ba]/20"><Leaf className="h-5 w-5 text-white" /></div>
                <div><p className="truncate text-sm font-bold text-[#172b4d]">Nutri-Track</p><p className="text-[10px] text-[#8291a8]">Guardian portal</p></div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-4">
              <NotificationCenter />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" aria-label="Open account menu" className="flex items-center gap-2 rounded-full border border-transparent p-1.5 text-left transition hover:border-[#e5ecf5] hover:bg-[#f5f8fc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6a9be4]">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8f1ff] text-xs font-bold text-[#2866ba] ring-1 ring-[#d7e6fb]">{initials(currentUser?.name || "Guardian")}</span>
                    <span className="hidden max-w-32 truncate text-xs font-semibold text-[#314765] sm:block">{currentUser?.name || "Guardian"}</span>
                    <ChevronDown className="hidden h-4 w-4 text-[#8291a8] sm:block" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="guardian-dialog w-60 rounded-xl border-[#e3ebf5] p-1.5 shadow-lg">
                  <DropdownMenuLabel className="px-2 py-2 font-normal">
                    <span className="block truncate text-xs font-semibold text-[#263c5c]">{currentUser?.name || "Guardian"}</span>
                    <span className="mt-0.5 block truncate text-[10px] text-[#8291a8]">{currentUser?.email}</span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-[#edf2f8]" />
                  <DropdownMenuItem onSelect={() => navigate("/user/profile")} className="cursor-pointer gap-2 rounded-lg text-xs text-[#536783] focus:bg-[#f2f7fc]">
                    <UserRound className="h-4 w-4" />Account profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={handleLogout} className="cursor-pointer gap-2 rounded-lg text-xs text-[#536783] focus:bg-[#f2f7fc]">
                    <LogOut className="h-4 w-4" />Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          {children}
        </main>

        <SheetContent side="left" className="w-[240px] border-0 bg-[#172b4d] p-0 text-white sm:max-w-[240px]">
          <MobileUserSidebarContent onNavigate={() => setSidebarOpen(false)} />
        </SheetContent>
      </div>
    </Sheet>
  );
}

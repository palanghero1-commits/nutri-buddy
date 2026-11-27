import { ReactNode } from "react";
import { ChevronDown, Leaf, Menu } from "lucide-react";
import { useNavigate } from "react-router-dom";
import UserSidebar, { MobileUserSidebarContent } from "./UserSidebar";
import NotificationCenter from "@/components/NotificationCenter";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/hooks/useAuth";

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "GU";
}

export default function UserLayout({ children }: { children: ReactNode }) {
  const isMobile = useIsMobile();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <UserSidebar />
      <main className="transition-all duration-300 md:ml-[240px]">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {isMobile && <Sheet><SheetTrigger asChild><button type="button" aria-label="Open navigation" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:bg-muted"><Menu className="h-5 w-5" /></button></SheetTrigger><SheetContent side="left" className="w-[280px] p-0"><MobileUserSidebarContent /></SheetContent></Sheet>}
            <div className="flex min-w-0 items-center gap-2.5"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary"><Leaf className="h-5 w-5 text-primary-foreground" /></div><div><p className="truncate text-base font-bold text-foreground">Nutri-Track</p><p className="text-xs text-muted-foreground">Guardian Portal</p></div></div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <NotificationCenter />
            <button type="button" onClick={() => navigate("/user/profile")} className="flex items-center gap-2 rounded-full p-1 text-left transition hover:bg-muted">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#f5bb9d] to-[#8a5b4e] text-xs font-bold text-white">{initials(currentUser?.name || "Guardian")}</span>
              <span className="hidden max-w-32 truncate text-sm font-semibold text-foreground sm:block">{currentUser?.name || "Guardian"}</span>
              <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" />
            </button>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}

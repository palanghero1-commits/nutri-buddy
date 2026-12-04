import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Bell, CheckCheck, ChevronRight, Clock3, ShieldCheck } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuth } from "@/hooks/useAuth";
import { useNutriData } from "@/hooks/useNutriData";
import { apiRequest } from "@/lib/api";

type GuardianSummary = { id: number | string; name: string; email: string; verificationStatus: string; createdAt: string };
type NotificationItem = { id: string; title: string; message: string; href: string; date: string; kind: "health" | "verification" };

function readStoredIds(key: string) {
  if (typeof window === "undefined") return [] as string[];
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === "string") : [];
  } catch {
    return [];
  }
}

function saveStoredIds(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Notifications still work for this page view when browser storage is unavailable.
  }
}

function displayDate(value: string) {
  if (!value) return "Recently";
  const date = new Date(value.length === 10 ? `${value}T12:00:00` : value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function NotificationCenter() {
  const { staffRole, staffUser, currentUser, refreshCurrentUser } = useAuth();
  const { alerts } = useNutriData();
  const navigate = useNavigate();
  const email = currentUser?.email || staffUser?.email || "anonymous";
  const currentUserEmail = currentUser?.email;
  const storageKey = `nutri-notifications-read:${email.toLowerCase()}`;
  const [readIds, setReadIds] = useState<string[]>(() => readStoredIds(storageKey));
  const [pendingGuardians, setPendingGuardians] = useState<GuardianSummary[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => setReadIds(readStoredIds(storageKey)), [storageKey]);

  useEffect(() => {
    if (!staffRole) {
      setPendingGuardians([]);
      return;
    }
    let active = true;
    const loadPendingGuardians = async () => {
      try {
        const result = await apiRequest<{ guardians: GuardianSummary[] }>("/api/guardians");
        if (active) setPendingGuardians(result.guardians.filter((guardian) => guardian.verificationStatus === "pending"));
      } catch {
        if (active) setPendingGuardians([]);
      }
    };
    void loadPendingGuardians();
    const timer = window.setInterval(loadPendingGuardians, 30_000);
    return () => { active = false; window.clearInterval(timer); };
  }, [staffRole, staffUser?.email]);

  useEffect(() => {
    if (!currentUserEmail) return;
    void refreshCurrentUser();
    const timer = window.setInterval(() => { void refreshCurrentUser(); }, 30_000);
    return () => window.clearInterval(timer);
  }, [currentUserEmail, refreshCurrentUser]);

  const items = useMemo(() => {
    const result: NotificationItem[] = alerts
      .filter((alert) => alert.type !== "info")
      .map((alert) => ({
        id: `health:${alert.id}`,
        title: `${alert.type === "critical" ? "Urgent" : "Health"} alert · ${alert.childName}`,
        message: alert.message,
        href: staffRole ? `/${staffRole}/children/${alert.childId}` : `/user/children/${alert.childId}`,
        date: alert.date,
        kind: "health",
      }));

    if (currentUser?.verificationStatus) {
      const status = currentUser.verificationStatus;
      result.push({
        id: `verification:${currentUser.email}:${status}`,
        title: status === "pending" ? "Guardian ID review pending" : status === "approved" ? "Guardian account verified" : "Guardian ID review rejected",
        message: status === "pending"
          ? "Your submitted ID is waiting for an Admin or BHW to review it."
          : status === "approved"
            ? "Your Guardian account has been verified."
            : "Your Guardian account was rejected. Contact an Admin or BHW for assistance.",
        href: "/user/profile",
        date: "",
        kind: "verification",
      });
    }

    if (staffRole) {
      for (const guardian of pendingGuardians) {
        result.push({
          id: `guardian-pending:${guardian.email.toLowerCase()}`,
          title: "Guardian registration needs review",
          message: `${guardian.name} submitted an ID document for verification.`,
          href: staffRole === "bhw" ? "/bhw/guardians" : "/admin/guardians",
          date: guardian.createdAt,
          kind: "verification",
        });
      }
    }

    return result.sort((left, right) => right.date.localeCompare(left.date));
  }, [alerts, currentUser, pendingGuardians, staffRole]);

  const unreadCount = items.reduce((count, item) => count + (readIds.includes(item.id) ? 0 : 1), 0);

  const markRead = (id: string) => {
    setReadIds((current) => {
      if (current.includes(id)) return current;
      const next = [...current, id].slice(-500);
      saveStoredIds(storageKey, next);
      return next;
    });
  };

  const markAllRead = () => {
    const next = [...new Set([...readIds, ...items.map((item) => item.id)])].slice(-500);
    saveStoredIds(storageKey, next);
    setReadIds(next);
  };

  const openItem = (item: NotificationItem) => {
    markRead(item.id);
    setIsOpen(false);
    navigate(item.href);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <button type="button" aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"} className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#647895] transition hover:bg-[#eef5ff] hover:text-[#285fb8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4387f4]">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-[#e14d5a] px-1 text-[10px] font-bold leading-none text-white">{unreadCount > 99 ? "99+" : unreadCount}</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={10} className="w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border-[#dce7f7] p-0 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#edf2f8] px-4 py-3.5">
          <div><h2 className="text-sm font-bold text-[#142650]">Notifications</h2><p className="mt-0.5 text-xs text-[#7990b5]">{unreadCount ? `${unreadCount} unread` : "You’re all caught up"}</p></div>
          <button type="button" disabled={!unreadCount} onClick={markAllRead} className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-[#3976ce] hover:bg-[#eef5ff] disabled:cursor-not-allowed disabled:text-[#a4b1c4]"><CheckCheck className="h-3.5 w-3.5" />Mark all read</button>
        </div>
        <div className="max-h-[min(70vh,28rem)] overflow-y-auto p-2">
          {items.length === 0 ? <div className="px-4 py-10 text-center"><Bell className="mx-auto h-8 w-8 text-[#9aacC7]" /><p className="mt-3 text-sm font-semibold text-[#385273]">No notifications yet</p><p className="mt-1 text-xs leading-5 text-[#879ab7]">Health alerts and account updates will show here.</p></div> : <div className="space-y-1">{items.map((item) => {
            const isRead = readIds.includes(item.id);
            const Icon = item.kind === "health" ? Activity : ShieldCheck;
            return <button key={item.id} type="button" onClick={() => openItem(item)} className={`group flex w-full items-start gap-3 rounded-xl p-3 text-left transition hover:bg-[#f4f8ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4387f4] ${isRead ? "" : "bg-[#f7faff]"}`}>
              <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${item.kind === "health" ? "bg-[#fff2e8] text-[#d07830]" : "bg-[#edf4ff] text-[#3976ce]"}`}><Icon className="h-4 w-4" /></span>
              <span className="min-w-0 flex-1"><span className="flex items-start justify-between gap-2"><span className="text-xs font-bold leading-5 text-[#263d62]">{item.title}</span>{!isRead && <span aria-label="Unread" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#4387f4]" />}</span><span className="mt-0.5 block text-xs leading-5 text-[#7085a5]">{item.message}</span><span className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-[#94a4bd]"><Clock3 className="h-3 w-3" />{displayDate(item.date)}</span></span>
              <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-[#b0bfd4] transition group-hover:translate-x-0.5 group-hover:text-[#4387f4]" />
            </button>;
          })}</div>}
        </div>
      </PopoverContent>
    </Popover>
  );
}

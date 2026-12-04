import { useEffect, useState } from "react";
import { Check, CheckCircle2, HeartPulse, Mail, MapPin, Phone, Save, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useNutriData } from "@/hooks/useNutriData";
import { useToast } from "@/hooks/use-toast";

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "GU";
}

export default function UserProfile() {
  const { currentUser, updateUserProfile } = useAuth();
  const { children } = useNutriData();
  const { toast } = useToast();
  const myChildren = children.filter((child) => child.createdByEmail === currentUser?.email);
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || "",
    residentAddress: currentUser?.residentAddress || "",
    contactNumber: currentUser?.contactNumber || "",
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    setProfileForm({
      name: currentUser?.name || "",
      residentAddress: currentUser?.residentAddress || "",
      contactNumber: currentUser?.contactNumber || "",
    });
  }, [currentUser]);

  const handleProfileSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSavingProfile(true);

    const result = await updateUserProfile({
      name: profileForm.name,
      residentAddress: profileForm.residentAddress,
      contactNumber: profileForm.contactNumber,
    });

    toast({
      title: result.success ? "Profile updated" : "Update failed",
      description: result.message,
      variant: result.success ? "default" : "destructive",
    });
    setIsSavingProfile(false);
  };

  return (
    <div className="min-h-screen bg-[#f3f7fc]">
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-9 lg:px-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#4b83d2]">Guardian account</p>
          <h1 className="mt-1 text-2xl font-bold text-[#172b4d] sm:text-3xl">Your profile</h1>
          <p className="mt-2 max-w-2xl text-sm text-[#6f819c]">Keep your contact details up to date so your child’s care team can reach you.</p>
        </div>

        <section className="relative isolate overflow-hidden rounded-2xl bg-[#172b4d] p-5 text-white shadow-[0_16px_40px_rgba(32,63,108,0.16)] sm:p-7">
          <div className="absolute -right-12 -top-28 -z-10 h-72 w-72 rounded-full bg-[#4b83d2]/25 blur-2xl" />
          <div className="absolute bottom-[-100px] right-[25%] -z-10 h-48 w-48 rounded-full bg-[#6ad0b1]/15 blur-2xl" />
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-xl font-bold ring-1 ring-white/20 sm:h-[76px] sm:w-[76px] sm:text-2xl">
                {initials(currentUser?.name || "Guardian")}
              </div>
              <div className="min-w-0">
                <div className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#a9c9ff]">
                  <ShieldCheck className="h-4 w-4" /> Guardian account
                </div>
                <h2 className="truncate text-xl font-bold sm:text-2xl">{currentUser?.name || "Guardian"}</h2>
                <p className="mt-1 truncate text-sm text-white/65">{currentUser?.email}</p>
              </div>
            </div>
            <div className="flex w-fit items-center gap-3 rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#6ad0b1]/15 text-[#8ce3c7]"><UsersRound className="h-5 w-5" /></span>
              <div><p className="text-xl font-bold leading-none">{myChildren.length}</p><p className="mt-1 text-xs text-white/60">Linked {myChildren.length === 1 ? "child" : "children"}</p></div>
            </div>
          </div>
        </section>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[1.35fr_0.85fr]">
          <form onSubmit={handleProfileSubmit} className="guardian-form rounded-2xl border border-[#e3ebf5] bg-white p-5 shadow-[0_8px_24px_rgba(52,83,124,0.05)] sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-[#edf2f8] pb-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#4b83d2]">Profile details</p>
                <h2 className="mt-1 text-lg font-bold text-[#172b4d]">Personal information</h2>
                <p className="mt-1 text-sm text-[#8291a8]">These details are connected to your account.</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf4ff] text-[#4b83d2]"><UserRound className="h-5 w-5" /></span>
            </div>

            <div className="mt-5 grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[#546782] sm:col-span-2">
                Full name
                <div className="relative mt-2">
                  <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a4ba]" />
                  <input required value={profileForm.name} onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-xl border border-[#dce6f2] bg-[#fbfdff] py-3 pl-10 pr-3 text-sm text-[#172b4d] outline-none transition placeholder:text-[#a4b1c2] focus:border-[#6a9be4] focus:ring-4 focus:ring-[#4b83d2]/10" />
                </div>
              </label>

              <label className="text-xs font-semibold text-[#546782] sm:col-span-2">
                Email address
                <div className="mt-2 flex items-center gap-3 rounded-xl border border-[#e5edf6] bg-[#f5f8fc] px-3.5 py-3 text-sm text-[#7889a1]">
                  <Mail className="h-4 w-4 shrink-0 text-[#8299b8]" />
                  <span className="min-w-0 truncate">{currentUser?.email || "No email available"}</span>
                  <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-[#6882a5]"><Check className="h-3 w-3" /> Account</span>
                </div>
              </label>

              <label className="text-xs font-semibold text-[#546782] sm:col-span-2">
                Home address
                <div className="relative mt-2">
                  <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#94a4ba]" />
                  <textarea required rows={3} value={profileForm.residentAddress} onChange={(event) => setProfileForm((current) => ({ ...current, residentAddress: event.target.value }))} className="w-full resize-y rounded-xl border border-[#dce6f2] bg-[#fbfdff] py-3 pl-10 pr-3 text-sm text-[#172b4d] outline-none transition focus:border-[#6a9be4] focus:ring-4 focus:ring-[#4b83d2]/10" />
                </div>
              </label>

              <label className="text-xs font-semibold text-[#546782] sm:col-span-2">
                Contact number <span className="font-normal text-[#98a6b9]">(optional)</span>
                <div className="relative mt-2">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a4ba]" />
                  <input type="tel" value={profileForm.contactNumber} onChange={(event) => setProfileForm((current) => ({ ...current, contactNumber: event.target.value }))} className="w-full rounded-xl border border-[#dce6f2] bg-[#fbfdff] py-3 pl-10 pr-3 text-sm text-[#172b4d] outline-none transition focus:border-[#6a9be4] focus:ring-4 focus:ring-[#4b83d2]/10" />
                </div>
              </label>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#edf2f8] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-xs text-[#8392a8]"><CheckCircle2 className="h-4 w-4 text-[#49a887]" /> Your information is used for care coordination.</p>
              <Button type="submit" className="h-11 gap-2 rounded-xl bg-[#2866ba] px-5 text-white shadow-sm hover:bg-[#21579f]" disabled={isSavingProfile}>
                <Save className="h-4 w-4" />{isSavingProfile ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </form>

          <section className="rounded-2xl border border-[#e3ebf5] bg-white p-5 shadow-[0_8px_24px_rgba(52,83,124,0.05)] sm:p-6" aria-labelledby="guardian-bhw-heading">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#49a887]">Care coordination</p>
                <h2 id="guardian-bhw-heading" className="mt-1 text-lg font-bold text-[#172b4d]">Your care team</h2>
                <p className="mt-1 text-sm text-[#8291a8]">Health worker assignments for your children.</p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf8f3] text-[#399b79]"><HeartPulse className="h-5 w-5" /></span>
            </div>

            {myChildren.length > 0 ? (
              <div className="mt-5 space-y-3">
                {myChildren.map((child) => (
                  <article key={child.id} className="rounded-xl border border-[#e8eef6] bg-[#fbfdff] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#263c5c]">{child.name}</p>
                        <p className="mt-1 text-xs text-[#8a9ab0]">Assigned health worker</p>
                      </div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#edf4ff] text-[#4b83d2]"><UsersRound className="h-4 w-4" /></span>
                    </div>
                    <p className="mt-3 border-t border-[#edf2f8] pt-3 text-sm font-semibold text-[#49688f]">{child.assignedBhwName || "Not assigned yet"}</p>
                    <p className="mt-1 text-xs text-[#8a9ab0]">{child.assignedArea || "Area not assigned"}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-[#dce6f2] bg-[#f8fbff] px-4 py-7 text-center">
                <UsersRound className="mx-auto h-7 w-7 text-[#92a5bf]" />
                <p className="mt-3 text-sm font-semibold text-[#536783]">No child profiles linked yet</p>
                <p className="mx-auto mt-1 max-w-xs text-xs leading-5 text-[#8a9ab0]">Once a child is linked to your account, their assigned health worker will appear here.</p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

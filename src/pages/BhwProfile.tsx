import { useEffect, useState } from "react";
import { BadgeCheck, CheckCircle2, Mail, MapPin, Phone, Save, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

function initials(name: string) {
  return name.split(" ").filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "BH";
}

export default function BhwProfile() {
  const { staffUser, updateStaffProfile } = useAuth();
  const { toast } = useToast();
  const [profileForm, setProfileForm] = useState({
    name: staffUser?.name || "",
    contactNumber: staffUser?.contactNumber || "",
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    setProfileForm({
      name: staffUser?.name || "",
      contactNumber: staffUser?.contactNumber || "",
    });
  }, [staffUser]);

  const handleProfileSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSavingProfile(true);

    const result = await updateStaffProfile({
      name: profileForm.name,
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
    <div className="space-y-5">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#4b83d2]">BHW account</p>
        <h1 className="mt-1 text-2xl font-bold text-[#172b4d]">Your profile</h1>
        <p className="mt-2 text-xs text-[#6f819c]">Manage the contact details connected to your health worker account.</p>
      </div>

      <section className="relative isolate overflow-hidden rounded-2xl bg-[#172b4d] p-5 text-white shadow-[0_16px_40px_rgba(32,63,108,0.16)] sm:p-7">
        <div className="absolute -right-12 -top-28 -z-10 h-72 w-72 rounded-full bg-[#4b83d2]/25 blur-2xl" />
        <div className="absolute bottom-[-100px] right-[25%] -z-10 h-48 w-48 rounded-full bg-[#6ad0b1]/15 blur-2xl" />
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-xl font-bold ring-1 ring-white/20">{initials(staffUser?.name || "BHW")}</div>
            <div className="min-w-0">
              <div className="mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-[#a9c9ff]"><ShieldCheck className="h-4 w-4" /> Health worker</div>
              <h2 className="truncate text-xl font-bold">{staffUser?.name || "BHW"}</h2>
              <p className="mt-1 truncate text-xs text-white/65">{staffUser?.email}</p>
            </div>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3 text-xs font-semibold text-[#c6e9e0]">
            <CheckCircle2 className="h-4 w-4" /> Active staff account
          </div>
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <form onSubmit={handleProfileSubmit} className="guardian-form rounded-2xl border border-[#e3ebf5] bg-white p-5 shadow-[0_8px_24px_rgba(52,83,124,0.05)] sm:p-6">
          <div className="flex items-start justify-between gap-4 border-b border-[#edf2f8] pb-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#4b83d2]">Contact details</p>
              <h2 className="mt-1 text-base font-bold text-[#172b4d]">Personal information</h2>
              <p className="mt-1 text-xs text-[#8291a8]">Keep your contact information current.</p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#edf4ff] text-[#4b83d2]"><UserRound className="h-4 w-4" /></span>
          </div>

          <div className="mt-5 grid gap-4">
            <label className="text-xs font-semibold text-[#546782]">
              Full name
              <div className="relative mt-2">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a4ba]" />
                <input required value={profileForm.name} onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))} className="w-full rounded-xl border border-[#dce6f2] bg-[#fbfdff] py-3 pl-10 pr-3 text-xs text-[#172b4d] outline-none transition focus:border-[#6a9be4] focus:ring-4 focus:ring-[#4b83d2]/10" />
              </div>
            </label>
            <label className="text-xs font-semibold text-[#546782]">
              Contact number <span className="font-normal text-[#98a6b9]">(optional)</span>
              <div className="relative mt-2">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a4ba]" />
                <input type="tel" value={profileForm.contactNumber} onChange={(event) => setProfileForm((current) => ({ ...current, contactNumber: event.target.value }))} className="w-full rounded-xl border border-[#dce6f2] bg-[#fbfdff] py-3 pl-10 pr-3 text-xs text-[#172b4d] outline-none transition focus:border-[#6a9be4] focus:ring-4 focus:ring-[#4b83d2]/10" />
              </div>
            </label>
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-[#edf2f8] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-2 text-[10px] text-[#8392a8]"><CheckCircle2 className="h-4 w-4 text-[#49a887]" /> Your details support care coordination.</p>
            <Button type="submit" disabled={isSavingProfile} className="h-10 gap-2 rounded-xl bg-[#2866ba] px-4 text-xs text-white shadow-sm hover:bg-[#21579f]"><Save className="h-4 w-4" />{isSavingProfile ? "Saving..." : "Save changes"}</Button>
          </div>
        </form>

        <section className="rounded-2xl border border-[#e3ebf5] bg-white p-5 shadow-[0_8px_24px_rgba(52,83,124,0.05)] sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div><p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#399b79]">Staff assignment</p><h2 className="mt-1 text-base font-bold text-[#172b4d]">Account details</h2><p className="mt-1 text-xs text-[#8291a8]">Your assigned work information.</p></div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf8f3] text-[#399b79]"><BadgeCheck className="h-4 w-4" /></span>
          </div>
          <dl className="mt-5 space-y-3">
            <div className="flex items-start gap-3 rounded-xl border border-[#e8eef6] bg-[#fbfdff] p-3.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#4b83d2]" /><div className="min-w-0"><dt className="text-[10px] font-semibold uppercase tracking-wide text-[#8a9ab0]">Email address</dt><dd className="mt-1 break-all text-xs font-semibold text-[#344b6c]">{staffUser?.email || "Not available"}</dd></div></div>
            <div className="flex items-start gap-3 rounded-xl border border-[#e8eef6] bg-[#fbfdff] p-3.5"><BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#399b79]" /><div className="min-w-0"><dt className="text-[10px] font-semibold uppercase tracking-wide text-[#8a9ab0]">Designation</dt><dd className="mt-1 text-xs font-semibold text-[#344b6c]">{staffUser?.designation || "Barangay Health Worker"}</dd></div></div>
            <div className="flex items-start gap-3 rounded-xl border border-[#e8eef6] bg-[#fbfdff] p-3.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e4a937]" /><div className="min-w-0"><dt className="text-[10px] font-semibold uppercase tracking-wide text-[#8a9ab0]">Assigned area</dt><dd className="mt-1 text-xs font-semibold text-[#344b6c]">{staffUser?.assignedArea || "Not assigned"}</dd></div></div>
          </dl>
        </section>
      </div>
    </div>
  );
}

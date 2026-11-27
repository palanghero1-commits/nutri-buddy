import { useEffect, useState } from "react";
import { BadgeCheck, CheckCircle2, Mail, MapPin, Phone, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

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
    <div>
      <section className="section-enter rounded-xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-sage text-sage-deep">
              <UserRound className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">BHW Profile</p>
              <h1 className="mt-1 text-3xl font-bold leading-tight text-foreground">{staffUser?.name}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{staffUser?.email}</p>
            </div>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <CheckCircle2 className="h-3.5 w-3.5" />
            BHW account
          </div>
        </div>
      </section>

      <section className="mt-5">
        <form onSubmit={handleProfileSubmit} className="section-enter stagger-1 rounded-xl border border-border/70 bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-foreground">Profile Information</h2>
              <p className="mt-1 text-sm text-muted-foreground">Update your BHW profile details.</p>
            </div>
            <UserRound className="h-5 w-5 text-muted-foreground" />
          </div>

          <div className="mt-5 grid gap-4">
            <label className="text-sm text-foreground">
              Full Name
              <input
                required
                value={profileForm.name}
                onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))}
                className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5"
              />
            </label>

            <label className="text-sm text-foreground">
              Email
              <div className="mt-1 flex items-center gap-2 rounded-lg border border-input bg-muted/60 px-3 py-2.5 text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span className="text-sm">{staffUser?.email}</span>
              </div>
            </label>

            <label className="text-sm text-foreground">
              Designation
              <div className="mt-1 flex items-center gap-2 rounded-lg border border-input bg-muted/60 px-3 py-2.5 text-muted-foreground">
                <BadgeCheck className="h-4 w-4" />
                <span className="text-sm">{staffUser?.designation || "Barangay Health Worker"}</span>
              </div>
            </label>

            <label className="text-sm text-foreground">
              Assigned Area
              <div className="mt-1 flex items-center gap-2 rounded-lg border border-input bg-muted/60 px-3 py-2.5 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">{staffUser?.assignedArea || "Not assigned"}</span>
              </div>
            </label>

            <label className="text-sm text-foreground">
              Contact Number
              <div className="relative mt-1">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="tel"
                  value={profileForm.contactNumber}
                  onChange={(event) => setProfileForm((current) => ({ ...current, contactNumber: event.target.value }))}
                  className="w-full rounded-lg border border-input bg-background py-2.5 pl-9 pr-3"
                />
              </div>
            </label>
          </div>

          <Button type="submit" className="mt-5" disabled={isSavingProfile}>
            {isSavingProfile ? "Saving..." : "Save Profile"}
          </Button>
        </form>

      </section>
    </div>
  );
}

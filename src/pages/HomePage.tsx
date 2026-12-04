import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  Heart,
  Leaf,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const features = [
  {
    icon: UtensilsCrossed,
    title: "Meal tracking",
    description: "Keep daily food records together with clear nutrition details for each child.",
    color: "bg-[#e7f2fb] text-[#2866ba]",
  },
  {
    icon: TrendingUp,
    title: "Growth monitoring",
    description: "Follow weight and height measurements over time from one child profile.",
    color: "bg-[#e4f7f0] text-[#238d72]",
  },
  {
    icon: Bell,
    title: "Helpful alerts",
    description: "See nutrition concerns and follow-up reminders that need attention.",
    color: "bg-[#fff3d8] text-[#aa7410]",
  },
  {
    icon: Activity,
    title: "Health reports",
    description: "Review records and progress summaries for your care team.",
    color: "bg-[#f0eaff] text-[#7356b5]",
  },
  {
    icon: Heart,
    title: "Community care",
    description: "Help families and local health workers stay connected around each child.",
    color: "bg-[#ffe9e5] text-[#c86655]",
  },
];

type PublicSummary = {
  totalChildren: number;
  totalMeals: number;
  growthRecordCount: number;
  normalChildren: number;
  childrenWithAlerts: number;
};

type LiveStatus = "loading" | "ready" | "error";

function formatPercent(value: number) {
  if (!Number.isFinite(value)) return "0%";
  return `${Math.round(value)}%`;
}

export default function HomePage() {
  const [liveData, setLiveData] = useState<PublicSummary>({ totalChildren: 0, totalMeals: 0, growthRecordCount: 0, normalChildren: 0, childrenWithAlerts: 0 });
  const [liveStatus, setLiveStatus] = useState<LiveStatus>("loading");

  useEffect(() => {
    let isActive = true;

    apiRequest<PublicSummary>("/api/public-summary")
      .then((data) => {
        if (!isActive) return;
        setLiveData(data);
        setLiveStatus("ready");
      })
      .catch((error) => {
        console.error("Unable to load live homepage preview data.", error);
        if (isActive) setLiveStatus("error");
      });

    return () => {
      isActive = false;
    };
  }, []);

  const livePreview = useMemo(() => {
    const { totalChildren, totalMeals, growthRecordCount, normalChildren, childrenWithAlerts } = liveData;
    return {
      totalChildren,
      totalMeals,
      growthRecordCount,
      childrenWithAlerts,
      growthOnTrack: totalChildren === 0 ? 0 : (normalChildren / totalChildren) * 100,
      stats: [
        { value: String(totalChildren), label: "Children monitored" },
        { value: String(totalMeals), label: "Meals recorded" },
        { value: String(growthRecordCount), label: "Growth updates" },
        { value: String(childrenWithAlerts), label: "Active alerts" },
      ],
    };
  }, [liveData]);

  const statusText = liveStatus === "loading"
    ? "Loading community summary"
    : liveStatus === "ready"
      ? "Community summary"
      : "Community summary unavailable";

  return (
    <div className="min-h-screen overflow-x-clip bg-[#f4f8fc] text-[#172b4d]">
      <nav className="sticky top-0 z-40 border-b border-[#e4ecf5] bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" aria-label="Nutri-Track home" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6ad0b1] text-[#17324e] shadow-[0_5px_16px_rgba(106,208,177,0.24)]">
              <Leaf className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-[15px] font-bold tracking-tight text-[#172b4d]">Nutri-Track</span>
              <span className="hidden text-[10px] font-medium text-[#8291a8] sm:block">Child nutrition tracker</span>
            </span>
          </Link>

          <div className="hidden items-center md:flex" style={{ columnGap: "2rem" }}>
            <a href="#features" className="text-xs font-semibold text-[#64758e] transition hover:text-[#2866ba]">Features</a>
            <a href="#who-its-for" className="text-xs font-semibold text-[#64758e] transition hover:text-[#2866ba]">Who it&apos;s for</a>
            <a href="#about" className="text-xs font-semibold text-[#64758e] transition hover:text-[#2866ba]">About</a>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link to="/user/login" className="hidden rounded-xl px-3 py-2.5 text-xs font-semibold text-[#435875] transition hover:bg-[#f2f6fb] sm:inline-flex">Sign in</Link>
            <Link to="/user/register" className="inline-flex items-center gap-1.5 rounded-xl bg-[#172b4d] px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#24436e] sm:px-4">
              Get started <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </nav>

      <main>
        <section className="relative isolate px-4 pb-16 pt-10 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="pointer-events-none absolute -right-24 top-8 -z-10 h-80 w-80 rounded-full bg-[#c9f0e4]/55 blur-3xl" />
          <div className="pointer-events-none absolute -left-32 bottom-4 -z-10 h-72 w-72 rounded-full bg-[#dceafe]/65 blur-3xl" />
          <div className="mx-auto grid w-full min-w-0 max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-14">
            <div className="section-enter min-w-0">
              <div className="mb-6 inline-flex max-w-full items-center gap-2 rounded-full border border-[#dcebe7] bg-white/85 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#337d6d] shadow-sm sm:text-[11px] sm:tracking-[0.16em]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#6ad0b1]" />
                <span className="truncate">Barangay Tinampa-an Health Center · Cadiz City</span>
              </div>
              <h1 className="max-w-2xl font-bold tracking-[-0.045em] text-[#172b4d]" style={{ fontSize: "clamp(2.35rem, 6vw, 4.4rem)", lineHeight: 1.04 }}>
                Growing up healthy starts <span className="text-[#278f78]">together.</span>
              </h1>
              <p className="mt-6 max-w-xl text-sm leading-7 text-[#62748e] sm:text-base sm:leading-8">
                A shared space for families and health workers to follow children&apos;s meals, growth, and wellbeing with care.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link to="/user/register" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#6ad0b1] px-5 py-3 text-sm font-bold text-[#17324e] shadow-[0_8px_20px_rgba(70,179,147,0.22)] transition hover:-translate-y-0.5 hover:bg-[#7bd9bd]">
                  Create your account <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/user/login" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#dce6f2] bg-white px-5 py-3 text-sm font-semibold text-[#435875] transition hover:border-[#cbd9e9] hover:bg-[#f8fbff]">
                  Sign in to Nutri-Track
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap text-[11px] font-medium text-[#71819a] sm:text-xs" style={{ columnGap: "1.25rem", rowGap: "0.75rem" }}>
                {[
                  "Made for local care teams",
                  "Works on mobile",
                  "Private, role-based access",
                ].map((item) => <span key={item} className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-[#278f78]" />{item}</span>)}
              </div>
            </div>

            <div className="section-enter stagger-2 relative mx-auto w-full min-w-0 max-w-[580px]">
              <div className="absolute -right-4 -top-5 h-24 w-24 rounded-full border-[14px] border-[#6ad0b1]/20 sm:-right-7 sm:-top-8 sm:h-32 sm:w-32" />
              <div className="absolute -bottom-5 -left-4 h-20 w-20 rounded-full bg-[#f6d98e]/35 blur-xl sm:-bottom-8 sm:-left-8 sm:h-28 sm:w-28" />
              <div className="relative w-full min-w-0 overflow-hidden rounded-[28px] bg-[#172b4d] p-4 shadow-[0_24px_64px_rgba(23,43,77,0.22)] sm:rounded-[32px] sm:p-6">
                <div className="absolute right-0 top-0 h-44 w-44 rounded-bl-full rounded-tr-[28px] bg-white/[0.04] sm:rounded-tr-[32px]" />
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#6ad0b1] text-[#17324e]"><Leaf className="h-5 w-5" /></span>
                      <div className="min-w-0">
                        <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">Nutri-Track overview</p>
                        <h2 className="mt-1 text-lg font-bold tracking-tight text-white sm:text-xl">Community health</h2>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.07] px-2.5 py-1.5 text-[9px] font-semibold sm:text-[10px]" style={{ color: "#d9eee7" }}>
                      <span className={`h-1.5 w-1.5 rounded-full ${liveStatus === "ready" ? "bg-[#6ad0b1]" : "bg-[#f4ca63]"}`} />
                      {liveStatus === "ready" ? "LIVE SUMMARY" : liveStatus === "loading" ? "UPDATING" : "SUMMARY"}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2.5 sm:mt-7 sm:gap-3">
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.06] p-3 sm:p-4">
                      <UtensilsCrossed className="h-4 w-4 text-[#6ad0b1]" />
                      <p className="mt-4 text-xl font-bold text-white sm:text-2xl">{livePreview.totalMeals}</p>
                      <p className="mt-1 text-[9px] text-white/55 sm:text-[10px]">Meals logged</p>
                    </div>
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.06] p-3 sm:p-4">
                      <TrendingUp className="h-4 w-4 text-[#9fc5ff]" />
                      <p className="mt-4 text-xl font-bold text-white sm:text-2xl">{formatPercent(livePreview.growthOnTrack)}</p>
                      <p className="mt-1 text-[9px] text-white/55 sm:text-[10px]">On track</p>
                    </div>
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.06] p-3 sm:p-4">
                      <Users className="h-4 w-4 text-[#f4ca63]" />
                      <p className="mt-4 text-xl font-bold text-white sm:text-2xl">{livePreview.totalChildren}</p>
                      <p className="mt-1 text-[9px] text-white/55 sm:text-[10px]">Children</p>
                    </div>
                  </div>

                  <div className="mt-3 rounded-2xl bg-white p-4 sm:mt-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#8593a8]">{statusText}</p>
                        <p className="mt-1 text-sm font-bold text-[#172b4d]">A clearer view of progress</p>
                      </div>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e4f7f0] text-[#278f78]"><Activity className="h-4 w-4" /></span>
                    </div>
                    <div className="mt-4 grid h-12 items-end" style={{ gridTemplateColumns: "repeat(12, minmax(0, 1fr))", columnGap: "0.375rem" }} aria-label="Decorative progress chart">
                      {[34, 48, 39, 62, 53, 77, 66, 91, 75, 100, 82, 96].map((height, index) => (
                        <span key={index} className="min-w-0 rounded-t-sm" style={{ height: `${height}%`, backgroundColor: index > 8 ? "#6ad0b1" : "#b6cadd" }} />
                      ))}
                    </div>
                    <div className="mt-2 flex justify-between text-[9px] font-medium text-[#9aa6b7]"><span>Monthly activity</span><span>Aggregate view</span></div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 px-1 text-[10px] leading-5 text-white/55 sm:text-[11px]">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#6ad0b1]" />
                    Personal child and family information stays inside signed-in accounts.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section aria-label="Community summary" className="px-4 pb-8 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#e1eaf3] bg-[#e1eaf3] shadow-[0_12px_32px_rgba(43,71,105,0.06)] sm:grid-cols-4">
            {livePreview.stats.map((stat, index) => (
              <div key={stat.label} className={`bg-white px-4 py-5 sm:px-6 sm:py-6 ${index % 2 === 0 ? "border-r border-[#edf2f7] sm:border-r-0" : ""}`}>
                <p className="text-2xl font-bold tracking-tight text-[#172b4d] sm:text-3xl">{stat.value}</p>
                <p className="mt-1.5 text-[10px] font-medium text-[#7d8ca2] sm:text-xs">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="features" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#278f78]">One connected workspace</span>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#172b4d] sm:text-4xl">The details that support healthy growth.</h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-[#71819a]">Bring everyday nutrition records and follow-up information together in one simple system.</p>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3">
              {features.map((feature) => (
                <article key={feature.title} className="group rounded-[22px] border border-[#e2eaf3] bg-white p-5 shadow-[0_8px_24px_rgba(43,71,105,0.045)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(43,71,105,0.09)] sm:p-6">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${feature.color}`}><feature.icon className="h-5 w-5" /></span>
                  <h3 className="mt-5 text-sm font-bold text-[#203858]">{feature.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-[#7888a0] sm:text-sm">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="who-its-for" className="scroll-mt-24 px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[28px] bg-[#eaf2f8] p-5 sm:rounded-[32px] sm:p-8 lg:p-10">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-12">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#278f78]">Made for the care team</span>
                <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#172b4d] sm:text-4xl">Everyone has a part in a child&apos;s care.</h2>
                <p className="mt-4 text-sm leading-6 text-[#697c96]">Each account has tools for its role, with shared records helping the care team stay informed.</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { title: "Guardians", copy: "Follow your child’s meals, growth, and records.", icon: Heart },
                  { title: "Health workers", copy: "Record visits and review children in your area.", icon: Users },
                  { title: "Administrators", copy: "Coordinate staff, families, and community reports.", icon: ShieldCheck },
                ].map((role) => (
                  <article key={role.title} className="rounded-2xl border border-white/80 bg-white p-4 shadow-sm sm:p-5">
                    <role.icon className="h-5 w-5 text-[#278f78]" />
                    <h3 className="mt-4 text-sm font-bold text-[#203858]">{role.title}</h3>
                    <p className="mt-2 text-[11px] leading-5 text-[#7888a0] sm:text-xs">{role.copy}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="scroll-mt-24 px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-6 rounded-[28px] bg-[#172b4d] p-6 text-white sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center lg:p-10">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#6ad0b1]"><Sparkles className="h-3.5 w-3.5" /> About Nutri-Track</span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Supporting healthier beginnings in Tinampa-an.</h2>
              <p className="mt-3 max-w-2xl text-xs leading-6 text-white/65 sm:text-sm">Nutri-Track helps Barangay Tinampa-an Health Center in Cadiz City organize children&apos;s nutrition and growth records for families and local health professionals.</p>
            </div>
            <Link to="/user/register" className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-[#6ad0b1] px-4 py-3 text-xs font-bold text-[#17324e] transition hover:bg-[#7bd9bd] lg:self-center">
              Join Nutri-Track <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e3ebf5] bg-white px-4 py-7 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6ad0b1] text-[#17324e]"><Leaf className="h-4 w-4" /></span>
            <span className="text-xs font-bold text-[#314765]">Nutri-Track</span>
          </Link>
          <p className="text-[10px] leading-5 text-[#8a98ab]">© 2026 Barangay Tinampa-an Health Center, Cadiz City.</p>
          <Link to="/user/login" className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#526984] transition hover:text-[#278f78]">Account sign in <ArrowUpRight className="h-3 w-3" /></Link>
        </div>
      </footer>
    </div>
  );
}

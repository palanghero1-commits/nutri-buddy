import { Users, Utensils, AlertTriangle, TrendingUp, Heart, Scale, Ruler, Activity } from "lucide-react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { useNutriData } from "@/hooks/useNutriData";
import { useAuth } from "@/hooks/useAuth";
import { formatChildAge } from "@/lib/mockData";

export default function Dashboard() {
  const { dashboardStats, children, mealEntries, growthData, alerts, actionPlans } = useNutriData();
  const { staffRole, staffUser } = useAuth();
  const basePath = staffRole === "bhw" ? "/bhw" : "/admin";
  const unreadAlerts = alerts.filter((a) => !a.read);
  const plansNeedingFollowUp = Object.values(actionPlans).filter((plan) => !plan.completedAt && (plan.severity === "Priority follow-up" || plan.overdue));
  const recentMeals = [...mealEntries].sort((a, b) => `${b.date}-${b.id}`.localeCompare(`${a.date}-${a.id}`)).slice(0, 4);
  const recentGrowth = Object.entries(growthData)
    .flatMap(([childId, records]) => records.map((record) => ({ childId, ...record })))
    .sort((a, b) => `${b.date}-${b.childId}`.localeCompare(`${a.date}-${a.childId}`))
    .slice(0, 4);
  const statusData = [
    { name: "Normal", value: dashboardStats.normalCount, color: "#192853" },
    { name: "Underweight", value: dashboardStats.underweightCount, color: "#FFE14E" },
    { name: "Overweight", value: dashboardStats.overweightCount, color: "#8FB3C9" },
    { name: "Stunted", value: dashboardStats.stuntedCount, color: "#EF4444" },
  ];

  return (
    <div>
      <div className="section-enter rounded-[24px] bg-[#e8f6fc] p-6 shadow-[0_10px_30px_rgba(68,116,177,0.08)] sm:p-8">
        <span className="inline-flex items-center rounded-full bg-white/75 px-3 py-1 text-xs font-semibold text-[#3970a5]">Children&apos;s health overview</span>
        <h1 className="mt-4 text-3xl font-bold leading-tight text-[#142650] sm:text-4xl">Welcome back, {staffUser?.name?.split(" ")[0] || (staffRole === "bhw" ? "BHW" : "Admin")}!</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#48658f] sm:text-base">Monitor children&apos;s nutrition, meals, growth, and follow-up needs from one connected workspace.</p>
        {staffRole === "bhw" && staffUser?.assignedArea && (
          <p className="mt-2 inline-flex rounded-lg bg-muted px-3 py-1 text-sm font-medium text-foreground">
            Assigned Area: {staffUser.assignedArea}
          </p>
        )}
      </div>

      {/* Stat cards */}
      <div className={`grid grid-cols-1 gap-4 mt-6 sm:grid-cols-2 ${staffRole === "admin" ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}>
        {[
          { label: "Children Monitored", value: dashboardStats.totalChildren, icon: Users, bg: "bg-sky" },
          { label: "Meals Logged Today", value: dashboardStats.mealsLoggedToday, icon: Utensils, bg: "bg-peach" },
          { label: "Pending Alerts", value: dashboardStats.pendingAlerts, icon: AlertTriangle, bg: "bg-coral-light" },
          ...(staffRole === "admin" ? [] : [{ label: "Normal Status", value: `${dashboardStats.totalChildren ? Math.round((dashboardStats.normalCount / dashboardStats.totalChildren) * 100) : 0}%`, icon: Heart, bg: "bg-sage" }]),
        ].map((stat, i) => (
          <div key={stat.label} className={`stat-card section-enter stagger-${i + 1}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold mt-1">{stat.value}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl ${stat.bg} flex items-center justify-center`}>
                <stat.icon className="w-5 h-5 text-foreground/70" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="stat-card mt-4 flex flex-col gap-3 border-l-4 border-l-primary sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-sm text-muted-foreground">Action Plans Needing Follow-up</p><p className="mt-1 text-2xl font-bold">{plansNeedingFollowUp.length}</p><p className="mt-1 text-xs text-muted-foreground">Priority or overdue plans requiring BHW review.</p></div>
        <Link to={`${basePath}/alerts`} className="w-fit rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted">Review action plans</Link>
      </div>

      {staffRole === "admin" && <section aria-label="Meal and growth dashboard summaries" className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="stat-card section-enter stagger-2">
          <div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold text-foreground">Recent Meals</h2><p className="mt-1 text-xs text-muted-foreground">Latest meal records across children</p></div><Utensils className="h-5 w-5 text-primary" /></div>
          {recentMeals.length ? <div className="divide-y divide-border/70">{recentMeals.map((meal) => <div key={meal.id} className="flex items-center justify-between gap-3 py-3 first:pt-0"><div className="min-w-0"><p className="truncate text-sm font-semibold">{children.find((child) => child.id === meal.childId)?.name || "Unknown child"} <span className="font-normal text-muted-foreground">· {meal.mealType}</span></p><p className="mt-0.5 truncate text-xs text-muted-foreground">{meal.foods.join(", ") || "No food details"}</p></div><div className="shrink-0 text-right"><p className="text-sm font-bold text-primary">{meal.calories} kcal</p><p className="mt-0.5 text-xs text-muted-foreground">{meal.date}</p></div></div>)}</div> : <p className="rounded-lg bg-muted/60 px-4 py-8 text-center text-sm text-muted-foreground">No meal records yet.</p>}
        </div>
        <div className="stat-card section-enter stagger-3">
          <div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold text-foreground">Recent Growth Updates</h2><p className="mt-1 text-xs text-muted-foreground">Latest measurements across children</p></div><TrendingUp className="h-5 w-5 text-primary" /></div>
          {recentGrowth.length ? <div className="divide-y divide-border/70">{recentGrowth.map((record, index) => <div key={`${record.childId}-${record.date}-${index}`} className="flex items-center justify-between gap-3 py-3 first:pt-0"><div className="min-w-0"><p className="truncate text-sm font-semibold">{children.find((child) => child.id === record.childId)?.name || "Unknown child"}</p><p className="mt-0.5 text-xs text-muted-foreground">{record.date}</p></div><div className="flex shrink-0 items-center gap-3 text-right"><span className="inline-flex items-center gap-1 text-sm font-semibold"><Scale className="h-3.5 w-3.5 text-muted-foreground" />{record.weight} kg</span><span className="inline-flex items-center gap-1 text-sm font-semibold"><Ruler className="h-3.5 w-3.5 text-muted-foreground" />{record.height} cm</span></div></div>)}</div> : <p className="rounded-lg bg-muted/60 px-4 py-8 text-center text-sm text-muted-foreground">No growth measurements yet.</p>}
        </div>
      </section>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        {/* Status distribution */}
        <div className="stat-card section-enter stagger-3 lg:col-span-1">
          <h2 className="font-semibold text-foreground mb-4">Nutritional Status</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 mt-2 justify-center">
            {statusData.map((s) => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                {s.name}
              </div>
            ))}
          </div>
        </div>

        {/* Recent children */}
        <div className="stat-card section-enter stagger-4 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground">Recent Children</h2>
            <Link to={`${basePath}/children`} className="text-xs text-primary hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {children.slice(0, 4).map((child) => (
              <div key={child.id} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-sage flex items-center justify-center text-xs font-semibold text-sage-deep">
                  {child.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{child.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {child.ageDisplay || formatChildAge(child.birthDate) || `${child.age} years old`} - {child.weight} kg
                  </p>
                  <p className="text-xs text-muted-foreground">{child.assignedArea}</p>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  child.status === "Normal" ? "bg-sage text-sage-deep" :
                  child.status === "Underweight" ? "bg-peach text-warning-foreground" :
                  child.status === "Overweight" ? "bg-coral-light text-coral" :
                  "bg-destructive/10 text-destructive"
                }`}>
                  {child.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="stat-card section-enter stagger-5 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground">Recent Alerts</h2>
            <Link to={`${basePath}/alerts`} className="text-xs text-primary hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {(unreadAlerts.length > 0 ? unreadAlerts : alerts).slice(0, 4).map((alert) => (
              <div key={alert.id} className={`p-3 rounded-lg border text-sm ${
                alert.type === "critical" ? "border-destructive/30 bg-destructive/5" :
                alert.type === "warning" ? "border-warning/30 bg-warning/5" :
                "border-primary/20 bg-primary/5"
              }`}>
                <p className="font-medium text-foreground text-xs">{alert.childName}</p>
                <p className="text-muted-foreground text-xs mt-0.5 line-clamp-2">{alert.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

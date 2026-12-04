import { Apple, CalendarDays, Check, ClipboardList, Flame, Leaf, Pencil, Pill, Plus, UtensilsCrossed, UsersRound } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useNutriData } from "@/hooks/useNutriData";
import { estimateMealNutrition } from "@/lib/foodNutrition";
import type { NutritionRecordKind } from "@/lib/mockData";

const mealColors: Record<string, string> = { Breakfast: "bg-peach", Lunch: "bg-sage", Dinner: "bg-sky", Snack: "bg-lavender" };
const today = new Date().toISOString().slice(0, 10);

function formatMealDate(date: string) {
  const parsedDate = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsedDate.getTime()) ? date : parsedDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function MealTracker() {
  const { staffRole } = useAuth();
  const { mealEntries, nutritionRecords, children, addMealEntry, addNutritionRecord, updateNutritionRecord } = useNutriData();
  const [selectedChild, setSelectedChild] = useState("all");
  const [form, setForm] = useState({ childId: "", date: today, mealType: "Breakfast", foods: "", servingGrams: "100", preparationNotes: "" });
  const [recordForm, setRecordForm] = useState<{ childId: string; date: string; kind: NutritionRecordKind; itemName: string; amount: string; unit: string; notes: string }>({ childId: "", date: today, kind: "vitamin", itemName: "", amount: "1", unit: "", notes: "" });
  const [editingNutritionId, setEditingNutritionId] = useState<string | null>(null);
  const [nutritionError, setNutritionError] = useState("");
  const filtered = selectedChild === "all" ? mealEntries : mealEntries.filter((meal) => meal.childId === selectedChild);
  const filteredNutritionRecords = (selectedChild === "all" ? nutritionRecords : nutritionRecords.filter((record) => record.childId === selectedChild)).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const getChildName = (id: string) => children.find((child) => child.id === id)?.name ?? "Unknown child";
  const updateForm = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const foodNames = form.foods.split(",").map((food) => food.trim()).filter(Boolean);
  const estimate = estimateMealNutrition(foodNames, Number(form.servingGrams) || 0);

  const submitMeal = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.childId || !form.foods.trim() || estimate.recognizedFoods.length === 0 || estimate.unrecognizedFoods.length > 0 || Number(form.servingGrams) <= 0) return;
    await addMealEntry({ childId: form.childId, date: form.date, mealType: form.mealType as "Breakfast" | "Lunch" | "Dinner" | "Snack", foods: foodNames, preparationNotes: form.preparationNotes, calories: estimate.calories, protein: estimate.protein, carbs: estimate.carbs, fat: estimate.fat });
    setForm({ childId: form.childId, date: today, mealType: "Breakfast", foods: "", servingGrams: "100", preparationNotes: "" });
  };

  const submitNutritionRecord = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!recordForm.childId || !recordForm.itemName.trim() || Number(recordForm.amount) <= 0 || !recordForm.unit.trim()) return;
    await addNutritionRecord({ ...recordForm, amount: Number(recordForm.amount) });
    setRecordForm((current) => ({ ...current, date: today, itemName: "", amount: "1", unit: "", notes: "" }));
  };

  const beginEditVitamin = (recordId: string) => {
    const record = nutritionRecords.find((item) => item.id === recordId && item.kind === "vitamin");
    if (!record) return;
    setRecordForm({ childId: record.childId, date: record.date, kind: "vitamin", itemName: record.itemName, amount: String(record.amount), unit: record.unit.toLowerCase(), notes: record.notes || "" });
    setNutritionError("");
    setEditingNutritionId(record.id);
  };

  const submitVitaminEdit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingNutritionId) return;
    try {
      await updateNutritionRecord(editingNutritionId, { ...recordForm, kind: "vitamin", amount: Number(recordForm.amount) });
      setEditingNutritionId(null);
    } catch (error) {
      setNutritionError(error instanceof Error ? error.message : "Unable to update this vitamin record.");
    }
  };

  if (staffRole === "bhw") {
    const todayMeals = mealEntries.filter((meal) => meal.date === today);
    const childrenFedToday = new Set(todayMeals.map((meal) => meal.childId)).size;
    const caloriesToday = todayMeals.reduce((total, meal) => total + meal.calories, 0);
    const canSubmit = children.length > 0 && Boolean(form.childId) && Boolean(form.foods.trim()) && estimate.recognizedFoods.length > 0 && estimate.unrecognizedFoods.length === 0 && Number(form.servingGrams) > 0;

    return <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#17396d] via-[#245ba0] to-[#4588d9] p-6 text-white shadow-lg shadow-blue-950/10 sm:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border-[28px] border-white/5" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50"><UtensilsCrossed className="h-3.5 w-3.5" /> BHW MEAL RECORDS</div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Meal Tracker</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-blue-100">Record meals served to children in your assigned area and keep their nutrition history up to date.</p>
          </div>
          <a href="#add-meal" className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#1f4e8c] shadow-sm transition hover:bg-blue-50"><Plus className="h-4 w-4" /> Add meal record</a>
        </div>
      </section>

      <section aria-label="Meal record summary" className="grid gap-3 sm:grid-cols-3">
        <article className="rounded-2xl border border-[#e5edf8] bg-white p-4 shadow-sm sm:p-5"><div className="flex items-center justify-between"><span className="text-sm font-medium text-[#7486a4]">Meals recorded today</span><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf4ff] text-[#3975c8]"><ClipboardList className="h-5 w-5" /></span></div><p className="mt-3 text-3xl font-bold text-[#142650]">{todayMeals.length}</p><p className="mt-1 text-xs text-[#8b9bb5]">Across all children</p></article>
        <article className="rounded-2xl border border-[#e5edf8] bg-white p-4 shadow-sm sm:p-5"><div className="flex items-center justify-between"><span className="text-sm font-medium text-[#7486a4]">Children served today</span><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf8f1] text-[#30855c]"><UsersRound className="h-5 w-5" /></span></div><p className="mt-3 text-3xl font-bold text-[#142650]">{childrenFedToday}</p><p className="mt-1 text-xs text-[#8b9bb5]">Unique child profiles</p></article>
        <article className="rounded-2xl border border-[#e5edf8] bg-white p-4 shadow-sm sm:p-5"><div className="flex items-center justify-between"><span className="text-sm font-medium text-[#7486a4]">Calories logged today</span><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff4e9] text-[#d27b34]"><Flame className="h-5 w-5" /></span></div><p className="mt-3 text-3xl font-bold text-[#142650]">{caloriesToday.toLocaleString()}</p><p className="mt-1 text-xs text-[#8b9bb5]">Estimated total</p></article>
      </section>

      <section id="add-meal" className="scroll-mt-24 overflow-hidden rounded-2xl border border-[#e3ebf7] bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-[#edf2f8] px-5 py-4 sm:px-6"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf4ff] text-[#3975c8]"><Plus className="h-5 w-5" /></span><div><h2 className="font-bold text-[#142650]">Add a meal record</h2><p className="mt-0.5 text-xs text-[#8091ad]">Choose a child and enter the foods served.</p></div></div>
        {children.length === 0 ? <div className="p-6"><div className="rounded-xl border border-dashed border-[#cdd9e9] bg-[#f8fbff] px-4 py-8 text-center"><UsersRound className="mx-auto h-8 w-8 text-[#91a8ca]" /><p className="mt-3 text-sm font-semibold text-[#334b70]">No children are available</p><p className="mt-1 text-xs text-[#8293ad]">Children assigned to your area will appear here.</p></div></div> : <form onSubmit={submitMeal} className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-4" aria-label="Add meal record">
          <label className="grid content-start gap-1.5 text-xs font-semibold text-[#526783]">Child<select required value={form.childId} onChange={(event) => updateForm("childId", event.target.value)} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153] outline-none transition focus:border-[#5592e8] focus:ring-4 focus:ring-blue-100"><option value="">Select child</option>{children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}</select></label>
          <label className="grid content-start gap-1.5 text-xs font-semibold text-[#526783]">Meal type<select value={form.mealType} onChange={(event) => updateForm("mealType", event.target.value)} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153] outline-none transition focus:border-[#5592e8] focus:ring-4 focus:ring-blue-100"><option>Breakfast</option><option>Lunch</option><option>Dinner</option><option>Snack</option></select></label>
          <label className="grid content-start gap-1.5 text-xs font-semibold text-[#526783]">Date served<div className="relative"><CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a9cb7]" /><input required type="date" value={form.date} onChange={(event) => updateForm("date", event.target.value)} className="h-11 w-full rounded-xl border border-[#dbe5f2] bg-white pl-10 pr-3 text-sm font-medium text-[#1d3153] outline-none transition focus:border-[#5592e8] focus:ring-4 focus:ring-blue-100" /></div></label>
          <label className="grid content-start gap-1.5 text-xs font-semibold text-[#526783]">Serving per food<input required min="1" step="1" type="number" inputMode="numeric" value={form.servingGrams} onChange={(event) => updateForm("servingGrams", event.target.value)} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153] outline-none transition focus:border-[#5592e8] focus:ring-4 focus:ring-blue-100" /><span className="font-normal text-[#8a9bb4]">Grams for each listed food</span></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#526783] sm:col-span-2 xl:col-span-4">Meal prepared<input required value={form.foods} onChange={(event) => updateForm("foods", event.target.value)} placeholder="Example: rice, egg, banana" className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153] outline-none transition placeholder:font-normal placeholder:text-[#a2afc3] focus:border-[#5592e8] focus:ring-4 focus:ring-blue-100" /><span className="font-normal text-[#8a9bb4]">List the foods in the prepared meal, separated by commas.</span></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#526783] sm:col-span-2 xl:col-span-4">Preparation details<textarea value={form.preparationNotes} onChange={(event) => updateForm("preparationNotes", event.target.value)} placeholder="Optional: cooking method, ingredients, or serving notes" rows={2} className="rounded-xl border border-[#dbe5f2] bg-white px-3 py-2 text-sm font-medium text-[#1d3153] outline-none transition placeholder:font-normal placeholder:text-[#a2afc3] focus:border-[#5592e8] focus:ring-4 focus:ring-blue-100" /></label>
          <div className="rounded-2xl bg-[#f5f8fd] p-4 sm:col-span-2 xl:col-span-4" aria-live="polite">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2 text-sm font-bold text-[#29446c]"><Leaf className="h-4 w-4 text-[#438564]" /> Estimated nutrition <span className="font-normal text-[#8594ac]">· {form.servingGrams || 0}g per food</span></div><div className="flex flex-wrap gap-2 text-xs font-semibold"><span className="rounded-lg bg-white px-2.5 py-1.5 text-[#395d8c]">{estimate.calories} kcal</span><span className="rounded-lg bg-white px-2.5 py-1.5 text-[#537b63]">Protein {estimate.protein}g</span><span className="rounded-lg bg-white px-2.5 py-1.5 text-[#986c3c]">Carbs {estimate.carbs}g</span><span className="rounded-lg bg-white px-2.5 py-1.5 text-[#7a6697]">Fat {estimate.fat}g</span></div></div>
            {estimate.unrecognizedFoods.length > 0 ? <p className="mt-3 text-xs font-medium text-amber-800">Not recognized: {estimate.unrecognizedFoods.join(", ")}. Remove these foods or use supported names to save.</p> : <p className="mt-3 text-xs text-[#8594ac]">Nutrition is an estimate. Preparation and actual portions can change the values.</p>}
          </div>
          <div className="flex justify-end sm:col-span-2 xl:col-span-4"><Button type="submit" disabled={!canSubmit} className="h-11 w-full gap-2 rounded-xl px-5 sm:w-auto"><Check className="h-4 w-4" /> Save meal record</Button></div>
        </form>}
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#e3ebf7] bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-[#edf2f8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"><div><h2 className="font-bold text-[#142650]">Meal history</h2><p className="mt-0.5 text-xs text-[#8091ad]">{filtered.length} record{filtered.length === 1 ? "" : "s"}</p></div><label className="flex items-center gap-2 text-xs font-semibold text-[#687c9b]">Filter child<select value={selectedChild} onChange={(event) => setSelectedChild(event.target.value)} className="h-10 min-w-[170px] rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153] outline-none focus:border-[#5592e8] focus:ring-4 focus:ring-blue-100"><option value="all">All children</option>{children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}</select></label></div>
        {filtered.length === 0 ? <div className="px-5 py-12 text-center"><span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f1f6fd] text-[#7692bc]"><UtensilsCrossed className="h-5 w-5" /></span><p className="mt-3 text-sm font-bold text-[#334b70]">No meal records yet</p><p className="mt-1 text-xs text-[#8293ad]">New meal entries will appear here.</p></div> : <div className="grid gap-3 p-4 sm:p-5 lg:grid-cols-2">{filtered.map((meal) => <article key={meal.id} className="rounded-2xl border border-[#e8eef7] p-4 transition hover:border-[#cadcf4] hover:shadow-sm"><div className="flex items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${mealColors[meal.mealType] || "bg-[#edf4ff]"}`}><UtensilsCrossed className="h-4 w-4 text-[#29446c]" /></span><div className="min-w-0"><h3 className="font-bold text-[#1c3154]">{meal.mealType}</h3><p className="truncate text-xs text-[#7184a2]">{getChildName(meal.childId)}</p></div></div><div className="text-right"><p className="text-sm font-bold text-[#2b5f9d]">{meal.calories} kcal</p><p className="mt-0.5 text-[11px] text-[#8b9bb5]">{formatMealDate(meal.date)}</p></div></div><div className="mt-4 flex flex-wrap gap-1.5">{meal.foods.map((food, index) => <span key={`${meal.id}-${food}-${index}`} className="rounded-full bg-[#f3f6fb] px-2.5 py-1 text-xs font-medium text-[#5e7394]">{food}</span>)}</div>{meal.preparationNotes && <p className="mt-3 text-xs leading-5 text-[#7184a2]">Preparation: {meal.preparationNotes}</p>}<div className="mt-4 grid grid-cols-3 gap-2"><div className="rounded-xl bg-[#f7f9fc] px-2 py-2 text-center"><p className="text-[10px] font-medium uppercase tracking-wide text-[#8998ad]">Protein</p><p className="mt-0.5 text-sm font-bold text-[#315f83]">{meal.protein}g</p></div><div className="rounded-xl bg-[#f7f9fc] px-2 py-2 text-center"><p className="text-[10px] font-medium uppercase tracking-wide text-[#8998ad]">Carbs</p><p className="mt-0.5 text-sm font-bold text-[#82653d]">{meal.carbs}g</p></div><div className="rounded-xl bg-[#f7f9fc] px-2 py-2 text-center"><p className="text-[10px] font-medium uppercase tracking-wide text-[#8998ad]">Fat</p><p className="mt-0.5 text-sm font-bold text-[#6f5a89]">{meal.fat}g</p></div></div></article>)}</div>}
      </section>
      <section className="overflow-hidden rounded-2xl border border-[#e3ebf7] bg-white shadow-sm">
        <div className="border-b border-[#edf2f8] px-5 py-4 sm:px-6"><h2 className="font-bold text-[#142650]">Vitamins and additional food</h2><p className="mt-1 text-xs text-[#8091ad]">Record supplements given or extra food outside a meal entry.</p></div>
        <form onSubmit={submitNutritionRecord} className="grid gap-4 border-b border-[#edf2f8] p-5 sm:grid-cols-2 xl:grid-cols-4 sm:p-6">
          <label className="grid gap-1.5 text-xs font-semibold text-[#526783]">Child<select required value={recordForm.childId} onChange={(event) => setRecordForm((current) => ({ ...current, childId: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153]"><option value="">Select child</option>{children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}</select></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#526783]">Record type<select value={recordForm.kind} onChange={(event) => setRecordForm((current) => ({ ...current, kind: event.target.value as NutritionRecordKind, unit: "" }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153]"><option value="vitamin">Vitamin given</option><option value="additional_food">Additional food given</option></select></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#526783]">Date given<input required type="date" value={recordForm.date} onChange={(event) => setRecordForm((current) => ({ ...current, date: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153]" /></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#526783]">{recordForm.kind === "vitamin" ? "Vitamin / supplement" : "Additional food"}<input required maxLength={180} value={recordForm.itemName} onChange={(event) => setRecordForm((current) => ({ ...current, itemName: event.target.value }))} placeholder={recordForm.kind === "vitamin" ? "e.g. Vitamin A" : "e.g. Fortified porridge"} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153]" /></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#526783]">Amount<input required type="number" min="0.01" step="0.01" value={recordForm.amount} onChange={(event) => setRecordForm((current) => ({ ...current, amount: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153]" /></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#526783]">Unit<select required value={recordForm.unit} onChange={(event) => setRecordForm((current) => ({ ...current, unit: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153]"><option value="">Select unit</option>{(recordForm.kind === "vitamin" ? ["tablet", "capsule", "drop", "ml", "dose"] : ["serving", "piece", "g", "ml", "cup"]).map((unit) => <option key={unit} value={unit}>{unit}</option>)}</select></label>
          <label className="grid gap-1.5 text-xs font-semibold text-[#526783] sm:col-span-2 xl:col-span-2">Notes (optional)<input value={recordForm.notes} onChange={(event) => setRecordForm((current) => ({ ...current, notes: event.target.value }))} placeholder="Dose details, reason, or observation" className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153]" /></label>
          <div className="flex items-end"><Button type="submit" disabled={children.length === 0} className="h-11 w-full gap-2 rounded-xl"><Plus className="h-4 w-4" />Save record</Button></div>
        </form>
        {filteredNutritionRecords.length === 0 ? <p className="p-6 text-center text-sm text-[#8293ad]">No vitamin or additional-food records yet.</p> : <div className="grid gap-3 p-4 sm:grid-cols-2">{filteredNutritionRecords.map((record) => <article key={record.id} className="flex gap-3 rounded-xl border border-[#e8eef7] p-4"><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${record.kind === "vitamin" ? "bg-[#f0eaff] text-[#7654b5]" : "bg-[#eaf8f1] text-[#30855c]"}`}>{record.kind === "vitamin" ? <Pill className="h-4 w-4" /> : <Apple className="h-4 w-4" />}</span><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><div><p className="font-bold text-[#1c3154]">{record.itemName}</p><p className="mt-1 text-xs text-[#7184a2]">{getChildName(record.childId)} · {formatMealDate(record.date)}</p></div>{record.kind === "vitamin" && <Button type="button" variant="outline" size="sm" onClick={() => beginEditVitamin(record.id)} className="shrink-0 gap-1.5"><Pencil className="h-3.5 w-3.5" />Edit</Button>}</div><p className="mt-2 text-xs font-medium text-[#526783]">{record.amount} {record.unit} · {record.kind === "vitamin" ? "Vitamin given" : "Additional food"}</p>{record.notes && <p className="mt-2 text-xs text-[#7184a2]">{record.notes}</p>}</div></article>)}</div>}
      </section>
      <Dialog open={Boolean(editingNutritionId)} onOpenChange={(open) => { if (!open) setEditingNutritionId(null); }}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader><DialogTitle>Edit vitamin record</DialogTitle><DialogDescription>Update this entry in the child’s shared vitamin history.</DialogDescription></DialogHeader>
          {nutritionError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{nutritionError}</p>}
          <form onSubmit={submitVitaminEdit} className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium text-[#526783] sm:col-span-2">Child<input readOnly value={getChildName(recordForm.childId)} className="h-11 rounded-xl border border-[#dbe5f2] bg-[#f5f7fb] px-3 text-sm" /></label>
            <label className="grid gap-1.5 text-sm font-medium text-[#526783]">Date given<input required type="date" value={recordForm.date} onChange={(event) => setRecordForm((current) => ({ ...current, date: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm" /></label>
            <label className="grid gap-1.5 text-sm font-medium text-[#526783]">Vitamin / supplement<input required maxLength={180} value={recordForm.itemName} onChange={(event) => setRecordForm((current) => ({ ...current, itemName: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm" /></label>
            <label className="grid gap-1.5 text-sm font-medium text-[#526783]">Amount<input required type="number" min="0.01" step="0.01" value={recordForm.amount} onChange={(event) => setRecordForm((current) => ({ ...current, amount: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm" /></label>
            <label className="grid gap-1.5 text-sm font-medium text-[#526783]">Unit<select required value={recordForm.unit} onChange={(event) => setRecordForm((current) => ({ ...current, unit: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm">{["tablet", "capsule", "drop", "ml", "dose"].map((unit) => <option key={unit} value={unit}>{unit}</option>)}</select></label>
            <label className="grid gap-1.5 text-sm font-medium text-[#526783] sm:col-span-2">Notes (optional)<input value={recordForm.notes} onChange={(event) => setRecordForm((current) => ({ ...current, notes: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm" /></label>
            <DialogFooter className="sm:col-span-2"><Button type="button" variant="outline" onClick={() => setEditingNutritionId(null)}>Cancel</Button><Button type="submit"><Check className="mr-2 h-4 w-4" />Save changes</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>;
  }

  return <div>
    <div className="section-enter flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><h1 className="text-2xl font-bold">Meal Tracker</h1><p className="mt-1 text-muted-foreground">Barangay feeding-program meal records</p></div>
      <span className="rounded-lg bg-muted px-3 py-2 text-xs font-medium text-muted-foreground">View only — BHW adds meal records</span>
    </div>
    <div className="mt-6 section-enter stagger-1"><select value={selectedChild} onChange={(event) => setSelectedChild(event.target.value)} className="w-full rounded-lg border border-input bg-card px-4 py-2.5 text-sm sm:w-auto sm:min-w-[220px]"><option value="all">All Children</option>{children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}</select></div>
    <div className="mt-6 grid gap-4">{filtered.map((meal, index) => <div key={meal.id} className={`stat-card section-enter stagger-${(index % 5) + 1}`}><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div className="flex min-w-0 items-center gap-3"><div className={`flex h-10 w-10 items-center justify-center rounded-xl ${mealColors[meal.mealType]}`}><UtensilsCrossed className="h-4 w-4 text-foreground/70" /></div><div className="min-w-0"><h3 className="text-sm font-semibold">{meal.mealType}</h3><p className="text-xs text-muted-foreground">{getChildName(meal.childId)} · {meal.date}</p></div></div><span className="text-sm font-bold text-primary">{meal.calories} kcal</span></div><div className="mt-3 flex flex-wrap gap-1.5">{meal.foods.map((food, index) => <span key={`${meal.id}-${food}-${index}`} className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{food}</span>)}</div><div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"><div className="rounded-lg bg-muted p-2 text-center"><p className="text-xs text-muted-foreground">Protein</p><p className="text-sm font-semibold">{meal.protein}g</p></div><div className="rounded-lg bg-muted p-2 text-center"><p className="text-xs text-muted-foreground">Carbs</p><p className="text-sm font-semibold">{meal.carbs}g</p></div><div className="rounded-lg bg-muted p-2 text-center"><p className="text-xs text-muted-foreground">Fat</p><p className="text-sm font-semibold">{meal.fat}g</p></div></div></div>)}</div>
  </div>;
}

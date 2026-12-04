import { Apple, CalendarDays, Pill, Plus, Salad } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useNutriData } from "@/hooks/useNutriData";
import type { NutritionRecordKind } from "@/lib/mockData";
import { estimateMealNutrition } from "@/lib/foodNutrition";

const today = new Date().toISOString().slice(0, 10);

export default function UserMealsPage() {
  const { currentUser } = useAuth();
  const { children, mealEntries, nutritionRecords, addMealEntry, addNutritionRecord } = useNutriData();
  const [isMealDialogOpen, setIsMealDialogOpen] = useState(false);
  const [recordForm, setRecordForm] = useState<{ childId: string; date: string; kind: NutritionRecordKind; itemName: string; amount: string; unit: string; notes: string }>({ childId: "", date: today, kind: "vitamin", itemName: "", amount: "1", unit: "", notes: "" });
  const [mealForm, setMealForm] = useState({
    childId: "",
    date: today,
    mealType: "Breakfast",
    foods: "",
    servingGrams: "100",
  });
  const myChildren = children.filter((child) => child.createdByEmail === currentUser?.email);
  const myChildIds = new Set(myChildren.map((child) => child.id));
  const childNames = new Map(myChildren.map((child) => [child.id, child.name]));
  const myMeals = mealEntries
    .filter((meal) => myChildIds.has(meal.childId))
    .sort((a, b) => b.date.localeCompare(a.date));
  const myNutritionRecords = nutritionRecords.filter((record) => myChildIds.has(record.childId)).sort((a, b) => b.date.localeCompare(a.date));
  const mealFoods = mealForm.foods.split(",").map((food) => food.trim()).filter(Boolean);
  const mealEstimate = estimateMealNutrition(mealFoods, Number(mealForm.servingGrams));

  useEffect(() => {
    if (!mealForm.childId && myChildren.length > 0) {
      setMealForm((current) => ({ ...current, childId: myChildren[0].id }));
    }
  }, [mealForm.childId, myChildren]);

  useEffect(() => {
    if (!recordForm.childId && myChildren.length > 0) setRecordForm((current) => ({ ...current, childId: myChildren[0].id }));
  }, [recordForm.childId, myChildren]);

  const handleAddNutritionRecord = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await addNutritionRecord({ ...recordForm, amount: Number(recordForm.amount) });
    setRecordForm((current) => ({ ...current, date: today, itemName: "", amount: "1", unit: "", notes: "" }));
  };

  const handleAddMeal = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!mealFoods.length || !mealEstimate.recognizedFoods.length || mealEstimate.unrecognizedFoods.length) return;

    addMealEntry({
      childId: mealForm.childId,
      date: mealForm.date,
      mealType: mealForm.mealType as "Breakfast" | "Lunch" | "Dinner" | "Snack",
      foods: mealFoods,
      calories: mealEstimate.calories,
      protein: mealEstimate.protein,
      carbs: mealEstimate.carbs,
      fat: mealEstimate.fat,
    });

    setMealForm((current) => ({
      ...current,
      date: today,
      mealType: "Breakfast",
      foods: "",
      servingGrams: "100",
    }));
    setIsMealDialogOpen(false);
  };

  return (
    <>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <section className="section-enter relative overflow-hidden rounded-2xl border border-[#dce8f6] bg-white p-5 shadow-[0_10px_30px_rgba(52,83,124,0.06)] sm:p-7">
          <div className="absolute right-0 top-0 h-36 w-36 translate-x-1/3 -translate-y-1/3 rounded-full bg-[#e8f1ff]" />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#edf4ff] px-3 py-1 text-xs font-bold text-[#2866ba]">
                <Salad className="h-3.5 w-3.5" />
                Nutrition journal
              </div>
              <h1 className="mt-3 text-3xl font-bold leading-tight text-[#172b4d]">Meals & nutrition</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#7889a1]">Keep meal, vitamin, and additional food records together for your family.</p>
            </div>
            <div className="relative flex flex-wrap items-center gap-3"><span className="rounded-full bg-[#f2f7fc] px-3 py-2 text-xs font-semibold text-[#6f819c]">{myMeals.length} saved meal{myMeals.length === 1 ? "" : "s"}</span><Button onClick={() => setIsMealDialogOpen(true)} className="h-11 gap-2 rounded-xl bg-[#2866ba] px-4 text-white shadow-sm hover:bg-[#21579f]"><Plus className="h-4 w-4" />Log a meal</Button></div>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-[#e3ebf5] bg-white p-5 shadow-[0_8px_24px_rgba(52,83,124,0.05)] sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#172b4d]">Meal history</h2>
              <p className="mt-1 text-sm text-[#8291a8]">Your recent meal entries and estimated nutrition.</p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf4ff] text-[#4b83d2]"><CalendarDays className="h-5 w-5" /></span>
          </div>

          {myMeals.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-[#dce6f2] bg-[#f8fbff] p-6 text-sm text-[#8291a8]">
              Meal entries will appear here after you log the first meal.
            </div>
          ) : (
            <div className="mt-5 grid gap-3">
              {myMeals.map((meal) => (
                <div key={meal.id} className="rounded-xl border border-[#e8eef6] bg-[#fbfdff] p-4 transition-colors hover:border-[#cbdcf1]">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="font-bold text-[#263c5c]">{meal.mealType}</p>
                      <p className="mt-1 text-sm text-[#8291a8]">{childNames.get(meal.childId) ?? "Child record"}</p>
                      <p className="mt-2 text-sm text-[#536783]">{meal.foods.join(", ")}</p>
                      {meal.preparationNotes && <p className="mt-2 text-xs text-[#8291a8]">Preparation: {meal.preparationNotes}</p>}
                    </div>
                    <div className="text-sm sm:text-right">
                      <p className="font-bold text-[#2866ba]">{meal.calories} kcal estimated</p>
                      <p className="mt-1 text-xs text-[#8291a8]">{meal.date}</p>
                      <p className="mt-2 text-xs text-[#6f819c]">
                        Protein {meal.protein}g - Carbs {meal.carbs}g - Fat {meal.fat}g
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="mt-5 rounded-2xl border border-[#e3ebf5] bg-white p-5 shadow-[0_8px_24px_rgba(52,83,124,0.05)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.14em] text-[#399b79]">Daily care</p><h2 className="mt-1 text-lg font-bold text-[#172b4d]">Vitamins & extra food</h2><p className="mt-1 text-sm text-[#8291a8]">Record supplements and food given between meals.</p></div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf8f3] text-[#399b79]"><CalendarDays className="h-5 w-5" /></span></div>
          <form onSubmit={handleAddNutritionRecord} className="guardian-form mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="text-sm text-foreground">Child<select required value={recordForm.childId} onChange={(event) => setRecordForm((current) => ({ ...current, childId: event.target.value }))} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5">{myChildren.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}</select></label>
            <label className="text-sm text-foreground">Record type<select value={recordForm.kind} onChange={(event) => setRecordForm((current) => ({ ...current, kind: event.target.value as NutritionRecordKind, unit: "" }))} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5"><option value="vitamin">Vitamin given</option><option value="additional_food">Additional food given</option></select></label>
            <label className="text-sm text-foreground">Date given<input required type="date" value={recordForm.date} onChange={(event) => setRecordForm((current) => ({ ...current, date: event.target.value }))} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5" /></label>
            <label className="text-sm text-foreground">{recordForm.kind === "vitamin" ? "Vitamin / supplement" : "Additional food"}<input required maxLength={180} value={recordForm.itemName} onChange={(event) => setRecordForm((current) => ({ ...current, itemName: event.target.value }))} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5" placeholder={recordForm.kind === "vitamin" ? "Vitamin A" : "Fortified porridge"} /></label>
            <label className="text-sm text-foreground">Amount<input required type="number" min="0.01" step="0.01" value={recordForm.amount} onChange={(event) => setRecordForm((current) => ({ ...current, amount: event.target.value }))} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5" /></label>
            <label className="text-sm text-foreground">Unit<select required value={recordForm.unit} onChange={(event) => setRecordForm((current) => ({ ...current, unit: event.target.value }))} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5"><option value="">Select unit</option>{(recordForm.kind === "vitamin" ? ["tablet", "capsule", "drop", "ml", "dose"] : ["serving", "piece", "g", "ml", "cup"]).map((unit) => <option key={unit} value={unit}>{unit}</option>)}</select></label>
            <label className="text-sm text-foreground sm:col-span-2">Notes (optional)<input value={recordForm.notes} onChange={(event) => setRecordForm((current) => ({ ...current, notes: event.target.value }))} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5" placeholder="Dose details or serving notes" /></label>
            <div className="flex items-end"><Button type="submit" disabled={myChildren.length === 0} className="w-full gap-2"><Plus className="h-4 w-4" />Save record</Button></div>
          </form>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">{myNutritionRecords.map((record) => <article key={record.id} className="flex gap-3 rounded-lg bg-muted/60 p-4"><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${record.kind === "vitamin" ? "bg-[#f0eaff] text-[#7654b5]" : "bg-[#eaf8f1] text-[#30855c]"}`}>{record.kind === "vitamin" ? <Pill className="h-4 w-4" /> : <Apple className="h-4 w-4" />}</span><div><p className="font-semibold text-foreground">{record.itemName}</p><p className="mt-1 text-xs text-muted-foreground">{childNames.get(record.childId)} · {record.date}</p><p className="mt-1 text-sm text-muted-foreground">{record.amount} {record.unit} · {record.kind === "vitamin" ? "Vitamin given" : "Additional food"}</p>{record.notes && <p className="mt-1 text-xs text-muted-foreground">{record.notes}</p>}</div></article>)}</div>
          {myNutritionRecords.length === 0 && <p className="mt-4 rounded-lg border border-dashed border-border bg-muted/50 p-4 text-sm text-muted-foreground">No vitamin or additional-food records yet.</p>}
        </section>
      </main>

      <Dialog open={isMealDialogOpen} onOpenChange={setIsMealDialogOpen}>
        <DialogContent className="guardian-dialog max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Log Meal</DialogTitle>
            <DialogDescription>Add a meal entry without leaving the Meals page.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddMeal} className="guardian-form grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm text-foreground sm:col-span-2">
                Child
                <select
                  required
                  disabled={myChildren.length === 0}
                  value={mealForm.childId}
                  onChange={(event) => setMealForm((current) => ({ ...current, childId: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5 disabled:opacity-60"
                >
                  <option value="">Select child</option>
                  {myChildren.map((child) => (
                    <option key={child.id} value={child.id}>{child.name}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm text-foreground">
                Date
                <input
                  required
                  type="date"
                  value={mealForm.date}
                  onChange={(event) => setMealForm((current) => ({ ...current, date: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5"
                />
              </label>
              <label className="text-sm text-foreground">
                Meal Type
                <select
                  value={mealForm.mealType}
                  onChange={(event) => setMealForm((current) => ({ ...current, mealType: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5"
                >
                  <option value="Breakfast">Breakfast</option>
                  <option value="Lunch">Lunch</option>
                  <option value="Dinner">Dinner</option>
                  <option value="Snack">Snack</option>
                </select>
              </label>
              <label className="text-sm text-foreground sm:col-span-2">
                Foods
                <input
                  required
                  placeholder="Rice, fish, banana"
                  value={mealForm.foods}
                  onChange={(event) => setMealForm((current) => ({ ...current, foods: event.target.value }))}
                  className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5"
                />
                <span className="mt-1 block text-xs text-muted-foreground">Nutrition updates as you type. Examples: rice, fish, banana, egg, milk, chicken, bread, potato, papaya, mango, oatmeal.</span>
              </label>
              <label className="text-sm text-foreground sm:col-span-2">
                Serving size per food (g)
                <input required min="1" type="number" value={mealForm.servingGrams} onChange={(event) => setMealForm((current) => ({ ...current, servingGrams: event.target.value }))} className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2.5" />
                <span className="mt-1 block text-xs text-muted-foreground">Estimated nutrition uses this portion for each listed food.</span>
              </label>
              <label className="text-sm text-foreground">
                Calories (kcal)
                <input readOnly value={mealEstimate.calories} className="mt-1 w-full rounded-lg border border-input bg-muted px-3 py-2.5" />
              </label>
              <label className="text-sm text-foreground">
                Protein (g)
                <input readOnly value={mealEstimate.protein} className="mt-1 w-full rounded-lg border border-input bg-muted px-3 py-2.5" />
              </label>
              <label className="text-sm text-foreground">
                Carbs (g)
                <input readOnly value={mealEstimate.carbs} className="mt-1 w-full rounded-lg border border-input bg-muted px-3 py-2.5" />
              </label>
              <label className="text-sm text-foreground">
                Fat (g)
                <input readOnly value={mealEstimate.fat} className="mt-1 w-full rounded-lg border border-input bg-muted px-3 py-2.5" />
              </label>
              {mealEstimate.unrecognizedFoods.length > 0 && <p className="text-xs text-destructive sm:col-span-2">No nutrition data for: {mealEstimate.unrecognizedFoods.join(", ")}. Select foods supported by the nutrition estimator.</p>}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsMealDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={myChildren.length === 0 || !mealFoods.length || !mealEstimate.recognizedFoods.length || mealEstimate.unrecognizedFoods.length > 0}>
                Save Meal Entry
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

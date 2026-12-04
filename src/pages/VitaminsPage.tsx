import { useState } from "react";
import { CalendarDays, History, Pencil, Pill } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useNutriData } from "@/hooks/useNutriData";

type Section = "edit" | "history";
const units = ["tablet", "capsule", "drop", "ml", "dose"];

export default function VitaminsPage() {
  const { children, nutritionRecords, updateNutritionRecord } = useNutriData();
  const [section, setSection] = useState<Section>("history");
  const [selectedChild, setSelectedChild] = useState("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ childId: "", date: "", itemName: "", amount: "1", unit: "dose", notes: "" });

  const vitaminRecords = nutritionRecords
    .filter((record) => record.kind === "vitamin" && (selectedChild === "all" || record.childId === selectedChild))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const childName = (childId: string) => children.find((child) => child.id === childId)?.name || "Unknown child";

  const beginEdit = (recordId: string) => {
    const record = vitaminRecords.find((item) => item.id === recordId);
    if (!record) return;
    setForm({ childId: record.childId, date: record.date, itemName: record.itemName, amount: String(record.amount), unit: record.unit.toLowerCase(), notes: record.notes || "" });
    setError("");
    setEditingId(record.id);
  };

  const saveEdit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingId) return;
    try {
      await updateNutritionRecord(editingId, { ...form, kind: "vitamin", amount: Number(form.amount) });
      setEditingId(null);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to update this vitamin record.");
    }
  };

  return <div className="space-y-6">
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#35205f] via-[#6548a0] to-[#9b7ad0] p-6 text-white shadow-lg shadow-purple-950/10 sm:p-8">
      <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full border-[28px] border-white/10" />
      <div className="relative flex min-w-0 flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 sm:h-14 sm:w-14"><Pill className="h-6 w-6 sm:h-7 sm:w-7" /></span><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-purple-100">Nutrition records</p><h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Vitamins</h1><p className="mt-2 max-w-xl text-sm leading-5 text-purple-100">Review vitamin doses given to children and correct saved entries.</p></div></div>
    </section>

    <section className="overflow-hidden rounded-2xl border border-[#e3ebf7] bg-white shadow-sm">
      <div className="flex min-w-0 flex-col gap-4 border-b border-[#edf2f8] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0"><h2 className="font-bold text-[#142650]">Vitamin records</h2><p className="mt-1 text-xs text-[#8091ad]">{vitaminRecords.length} record{vitaminRecords.length === 1 ? "" : "s"} in this view</p></div>
        <div className="flex w-full min-w-0 flex-col items-stretch gap-2 sm:w-auto sm:flex-row sm:items-center">
          <label className="sr-only" htmlFor="vitamin-child-filter">Filter by child</label>
          <select id="vitamin-child-filter" value={selectedChild} onChange={(event) => setSelectedChild(event.target.value)} className="h-10 w-full min-w-0 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm font-medium text-[#1d3153] sm:w-auto sm:min-w-[170px]"><option value="all">All children</option>{children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}</select>
          <div role="tablist" aria-label="Vitamin record options" className="inline-flex w-full rounded-xl bg-[#f1f5fb] p-1 sm:w-auto">
            <button type="button" role="tab" aria-selected={section === "edit"} onClick={() => setSection("edit")} className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold sm:flex-none ${section === "edit" ? "bg-white text-[#315b96] shadow-sm" : "text-[#7184a2] hover:text-[#315b96]"}`}><Pencil className="h-3.5 w-3.5" />Edit</button>
            <button type="button" role="tab" aria-selected={section === "history"} onClick={() => setSection("history")} className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold sm:flex-none ${section === "history" ? "bg-white text-[#315b96] shadow-sm" : "text-[#7184a2] hover:text-[#315b96]"}`}><History className="h-3.5 w-3.5" />History</button>
          </div>
        </div>
      </div>

      {vitaminRecords.length === 0 ? <div className="px-5 py-12 text-center"><Pill className="mx-auto h-8 w-8 text-[#a091c7]" /><p className="mt-3 text-sm font-semibold text-[#334b70]">No vitamin records yet</p><p className="mt-1 text-xs text-[#8293ad]">Vitamin entries will appear here after they are recorded.</p></div> : <div className="divide-y divide-[#edf2f8]">
        {vitaminRecords.map((record) => <article key={record.id} className="flex min-w-0 flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex min-w-0 items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0eaff] text-[#7654b5]"><Pill className="h-4 w-4" /></span><div className="min-w-0 flex-1"><p className="break-words font-bold text-[#1c3154]">{record.itemName}</p><p className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-[#7184a2]"><span className="break-words">{childName(record.childId)}</span><span aria-hidden="true">·</span><CalendarDays className="h-3.5 w-3.5 shrink-0" /><time className="whitespace-nowrap">{record.date}</time></p><p className="mt-1 text-sm text-[#526783]">{record.amount} {record.unit}</p>{record.notes && <p className="mt-1 break-words text-xs text-[#7184a2]">{record.notes}</p>}</div></div>
          {section === "edit" && <Button type="button" variant="outline" onClick={() => beginEdit(record.id)} className="w-full shrink-0 gap-2 sm:w-auto"><Pencil className="h-4 w-4" />Edit record</Button>}
        </article>)}
      </div>}
    </section>

    <Dialog open={Boolean(editingId)} onOpenChange={(open) => { if (!open) setEditingId(null); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto p-4 sm:w-full sm:max-w-xl sm:p-6">
        <DialogHeader><DialogTitle>Edit vitamin record</DialogTitle><DialogDescription>Correct the saved dose, date, or notes for this child.</DialogDescription></DialogHeader>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <form onSubmit={saveEdit} className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium text-[#526783] sm:col-span-2">Child<input readOnly value={childName(form.childId)} className="h-11 rounded-xl border border-[#dbe5f2] bg-[#f5f7fb] px-3 text-sm" /></label>
          <label className="grid gap-1.5 text-sm font-medium text-[#526783]">Date given<input required type="date" value={form.date} onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm" /></label>
          <label className="grid gap-1.5 text-sm font-medium text-[#526783]">Vitamin / supplement<input required maxLength={180} value={form.itemName} onChange={(event) => setForm((current) => ({ ...current, itemName: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm" /></label>
          <label className="grid gap-1.5 text-sm font-medium text-[#526783]">Amount<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm" /></label>
          <label className="grid gap-1.5 text-sm font-medium text-[#526783]">Unit<select required value={form.unit} onChange={(event) => setForm((current) => ({ ...current, unit: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm">{units.map((unit) => <option key={unit} value={unit}>{unit}</option>)}</select></label>
          <label className="grid gap-1.5 text-sm font-medium text-[#526783] sm:col-span-2">Notes (optional)<input value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} className="h-11 rounded-xl border border-[#dbe5f2] bg-white px-3 text-sm" /></label>
          <DialogFooter className="flex-col-reverse gap-2 sm:col-span-2 sm:flex-row sm:gap-0"><Button type="button" variant="outline" onClick={() => setEditingId(null)} className="w-full sm:w-auto">Cancel</Button><Button type="submit" className="w-full sm:w-auto">Save changes</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>;
}

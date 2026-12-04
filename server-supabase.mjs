import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { createHash, randomUUID } from "node:crypto";
import { createSessionToken, isPublicApiRequest, readSession, sessionHasRole } from "./server-auth.mjs";

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const db = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
const hash = (value) => createHash("sha256").update(value).digest("hex");
const json = (res, status, data) => { res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" }); res.end(JSON.stringify(data)); };
async function readBody(req) { const chunks = []; for await (const chunk of req) chunks.push(chunk); const raw = Buffer.concat(chunks).toString(); return raw ? JSON.parse(raw) : {}; }
const errorText = (error) => error?.message || "Supabase request failed.";
const guardianTypes = new Set(["Mother", "Father", "Aunt", "Uncle", "Grandmother", "Grandfather"]);
const upperText = (value) => String(value ?? "").trim().toUpperCase();
function normalizeChildText(c) {
  if (!c) return c;
  for (const key of ["firstName", "middleName", "lastName", "parentName", "motherName", "fatherName", "address", "allergies", "assignedBhwName"]) if (typeof c[key] === "string") c[key] = upperText(c[key]);
  if (c.guardianAddress) for (const key of ["purok", "hacienda", "street", "barangay", "cityMunicipality", "province"]) c.guardianAddress[key] = upperText(c.guardianAddress[key]);
  c.name = [c.firstName, c.middleName, c.lastName].filter(Boolean).join(" ");
  c.guardianId ||= `guardian-${randomUUID()}`;
  return c;
}
const guardianProfileRow = (c) => ({ id: c.guardianId, linked_user_email: c.createdByEmail || null, name: c.parentName || c.motherName || "GUARDIAN NOT RECORDED", guardian_type: c.guardianType || null, mother_name: c.motherName || null, father_name: c.fatherName || null, resident_address: c.address || null, guardian_purok: c.guardianAddress?.purok || null, guardian_hacienda: c.guardianAddress?.hacienda || null, guardian_street: c.guardianAddress?.street || null, guardian_barangay: c.guardianAddress?.barangay || null, guardian_city_municipality: c.guardianAddress?.cityMunicipality || null, guardian_province: c.guardianAddress?.province || null });
const user = (r) => ({ name: r.name, email: r.email, designation: r.designation || "", assignedArea: r.assigned_area || "", residentAddress: r.resident_address || "", contactNumber: r.contact_number || "", residencyConfirmed: Boolean(r.residency_confirmed), verificationStatus: r.verification_status || "pending" });
const bhw = (r) => ({ id: r.id || r.email, name: r.name, email: r.email, designation: r.designation || "", assignedArea: r.assigned_area || "", contactNumber: r.contact_number || "" });
const child = (r) => ({ id: r.id, guardianId: r.guardian_id || undefined, firstName: r.first_name, middleName: r.middle_name || undefined, lastName: r.last_name, name: r.name, birthDate: r.birth_date, age: r.age, ageDisplay: r.age_display, gender: r.gender, weight: Number(r.weight), height: Number(r.height), bmi: Number(r.bmi), status: r.status, avatar: r.avatar, parentName: r.parent_name, guardianType: r.guardian_type || undefined, motherName: r.mother_name, fatherName: r.father_name, address: r.parent_address || "", guardianAddress: { purok: r.guardian_purok || "", hacienda: r.guardian_hacienda || "", street: r.guardian_street || "", barangay: r.guardian_barangay || "", cityMunicipality: r.guardian_city_municipality || "", province: r.guardian_province || "" }, assignedArea: r.assigned_area || "", assignedBhwName: r.assigned_bhw_name || "", assignedBhwEmail: r.assigned_bhw_email || "", allergies: r.allergies || "", createdByEmail: r.created_by_email || undefined, updatedAt: r.updated_at || undefined });
const meal = (r) => ({ id: r.id, childId: r.child_id, date: r.date_value, mealType: r.meal_type, foods: r.foods || [], preparationNotes: r.preparation_notes || "", calories: r.calories, protein: Number(r.protein), carbs: Number(r.carbs), fat: Number(r.fat) });
const nutritionRecord = (r) => ({ id: r.id, childId: r.child_id, date: r.date_value, kind: r.record_type, itemName: r.item_name, amount: Number(r.amount), unit: r.unit, notes: r.notes || "" });
const growth = (r) => ({ date: r.date_value, weight: Number(r.weight), height: Number(r.height) });
const actionPlan = (r) => ({ childId: r.child_id, severity: r.severity, summary: r.summary, recommendations: r.recommendations || [], followUpDate: r.follow_up_date, targetSummary: r.target_summary, bhwNotes: r.bhw_notes || "", completedAt: r.completed_at || undefined, updatedAt: r.updated_at || undefined });
async function rows(query) { const result = await query; if (result.error) throw result.error; return result.data || []; }
function getAreaForAddress(address) { const value = String(address || "").toLowerCase(); if (/\bpurok\s*2\b/.test(value) || value.includes("proper")) return "Purok 2 - Proper"; if (/\bpurok\s*3\b/.test(value) || value.includes("hillside")) return "Purok 3 - Hillside"; return "Purok 1 - Riverside"; }
function childRow(c, update = false) { const r = { id: c.id, guardian_id: c.guardianId || null, first_name: c.firstName, middle_name: c.middleName || null, last_name: c.lastName, name: c.name, birth_date: c.birthDate, age: c.age, age_display: c.ageDisplay, gender: c.gender, weight: c.weight, height: c.height, bmi: c.bmi, status: c.status, avatar: c.avatar, parent_name: c.parentName, guardian_type: c.guardianType || null, mother_name: c.motherName || c.parentName, father_name: c.fatherName || "Not recorded", parent_address: c.address || "", guardian_purok: c.guardianAddress?.purok || "", guardian_hacienda: c.guardianAddress?.hacienda || "", guardian_street: c.guardianAddress?.street || "", guardian_barangay: c.guardianAddress?.barangay || "", guardian_city_municipality: c.guardianAddress?.cityMunicipality || "", guardian_province: c.guardianAddress?.province || "", assigned_area: c.assignedArea || "Purok 1 - Riverside", assigned_bhw_name: c.assignedBhwName || "BHW Demo", assigned_bhw_email: c.assignedBhwEmail || "bhw@nutritrack.gov.ph", allergies: c.allergies || "", updated_at: c.updatedAt || null }; if (!update) r.created_by_email = c.createdByEmail || null; return r; }
async function nutrition() { const [cs, ms, gs, aps, records] = await Promise.all([rows(db.from("children").select("*").order("created_at", { ascending: false })), rows(db.from("meal_entries").select("*").order("date_value", { ascending: false })), rows(db.from("growth_records").select("*").order("date_value", { ascending: true })), rows(db.from("nutrition_action_plans").select("*")), rows(db.from("nutrition_records").select("*").order("date_value", { ascending: false }))]); const growthData = {}; gs.forEach((r) => (growthData[r.child_id] ||= []).push(growth(r))); return { children: cs.map(child), mealEntries: ms.map(meal), nutritionRecords: records.map(nutritionRecord), growthData, actionPlans: aps.map(actionPlan) }; }
async function nutritionForSession(session) {
  const data = await nutrition();
  if (session.role === "admin") return data;
  let visibleChildren;
  if (session.role === "user") visibleChildren = data.children.filter((entry) => String(entry.createdByEmail || "").toLowerCase() === session.email);
  else {
    const staff = await rows(db.from("users").select("assigned_area").eq("email", session.email).eq("role", "bhw").limit(1));
    const area = staff[0]?.assigned_area || "";
    visibleChildren = data.children.filter((entry) => entry.assignedArea === area);
  }
  const ids = new Set(visibleChildren.map((entry) => entry.id));
  return { children: visibleChildren, mealEntries: data.mealEntries.filter((entry) => ids.has(entry.childId)), nutritionRecords: data.nutritionRecords.filter((entry) => ids.has(entry.childId)), growthData: Object.fromEntries(Object.entries(data.growthData).filter(([id]) => ids.has(id))), actionPlans: data.actionPlans.filter((entry) => ids.has(entry.childId)) };
}
async function publicSummary() {
  const count = async (table, filters = []) => {
    let query = db.from(table).select("id", { count: "exact", head: true });
    filters.forEach(([column, value]) => { query = query.eq(column, value); });
    const result = await query;
    if (result.error) throw result.error;
    return result.count || 0;
  };
  const [totalChildren, totalMeals, growthRecordCount, normalChildren] = await Promise.all([
    count("children"), count("meal_entries"), count("growth_records"), count("children", [["status", "Normal"]]),
  ]);
  return { totalChildren, totalMeals, growthRecordCount, normalChildren, childrenWithAlerts: totalChildren - normalChildren };
}

export async function requestHandler(req, res) {
  try {
    if (!db) { json(res, 500, { message: "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY." }); return; }
    const { pathname } = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
    if (!isPublicApiRequest(req.method, pathname) && !readSession(req)) { json(res, 401, { message: "A valid signed-in session is required." }); return; }
    if (req.method === "GET" && pathname === "/api/health") { const result = await db.from("users").select("id").limit(1); if (result.error) throw result.error; json(res, 200, { ok: true, database: "supabase" }); return; }
    if (req.method === "GET" && pathname === "/api/public-summary") { json(res, 200, await publicSummary()); return; }
    if (req.method === "GET" && pathname === "/api/nutrition") { json(res, 200, await nutritionForSession(readSession(req))); return; }
    if (req.method === "GET" && pathname === "/api/bhws") { if (!sessionHasRole(req, "admin")) { json(res, 403, { message: "Admin access is required to view BHW accounts." }); return; } const data = await rows(db.from("users").select("id,name,email,designation,assigned_area,contact_number").eq("role", "bhw").order("assigned_area").order("name")); json(res, 200, { bhws: data.map(bhw) }); return; }
    if (req.method === "GET" && pathname === "/api/guardians") {
      const session = sessionHasRole(req, "admin", "bhw");
      if (!session) { json(res, 403, { message: "Staff access is required to view guardians." }); return; }
      let childrenQuery = db.from("children").select("id,name,status,age_display,created_by_email");
      let assignedArea = "";
      if (session.role === "bhw") {
        const staff = await rows(db.from("users").select("assigned_area").eq("email", session.email).eq("role", "bhw").limit(1));
        assignedArea = staff[0]?.assigned_area || "";
        childrenQuery = childrenQuery.eq("assigned_area", assignedArea);
      }
      const children = await rows(childrenQuery);
      const guardianEmails = new Set(children.map((entry) => String(entry.created_by_email || "").trim().toLowerCase()).filter(Boolean));
      const guardians = await rows(db.from("users").select("id,name,email,resident_address,contact_number,residency_confirmed,verification_status,created_at").eq("role", "user").order("name"));
      const visibleGuardians = session.role === "admin" ? guardians : guardians.filter((guardian) => guardianEmails.has(String(guardian.email).toLowerCase()) || (String(guardian.resident_address || "").trim() && getAreaForAddress(guardian.resident_address) === assignedArea));
      const guardiansWithChildren = visibleGuardians.map((guardian) => ({
        id: guardian.id || guardian.email,
        name: guardian.name,
        email: guardian.email,
        residentAddress: guardian.resident_address || "",
        contactNumber: guardian.contact_number || "",
        residencyConfirmed: Boolean(guardian.residency_confirmed),
        verificationStatus: guardian.verification_status || "pending",
        createdAt: guardian.created_at || "",
        children: children.filter((entry) => String(entry.created_by_email || "").toLowerCase() === String(guardian.email).toLowerCase()).map((entry) => ({ id: entry.id, name: entry.name, status: entry.status, ageDisplay: entry.age_display || "" })),
      }));
      json(res, 200, { guardians: guardiansWithChildren });
      return;
    }

    const guardianReviewMatch = pathname.match(/^\/api\/guardians\/([^/]+)\/(id-document|verification)$/);
    if (guardianReviewMatch && (req.method === "GET" || req.method === "PATCH")) {
      const session = sessionHasRole(req, "admin", "bhw");
      if (!session) { json(res, 403, { message: "Staff access is required to review guardian accounts." }); return; }
      const email = decodeURIComponent(guardianReviewMatch[1]).trim().toLowerCase();
      const action = guardianReviewMatch[2];
      const guardianRows = await rows(db.from("users").select("email,resident_address,verification_status,id_document_name,id_document_type,id_document_data").eq("email", email).eq("role", "user").limit(1));
      const guardian = guardianRows[0];
      if (!guardian) { json(res, 404, { message: "Guardian account not found." }); return; }
      if (session.role === "bhw") {
        const staffRows = await rows(db.from("users").select("assigned_area").eq("email", session.email).eq("role", "bhw").limit(1));
        const assignedArea = staffRows[0]?.assigned_area || "";
        const linkedChildren = await rows(db.from("children").select("id").eq("created_by_email", email).eq("assigned_area", assignedArea).limit(1));
        if (!linkedChildren[0] && (!String(guardian.resident_address || "").trim() || getAreaForAddress(guardian.resident_address) !== assignedArea)) { json(res, 403, { message: "This guardian is outside your assigned area." }); return; }
      }
      if (action === "id-document" && req.method === "GET") {
        if (!guardian.id_document_data || !guardian.id_document_type) { json(res, 404, { message: "No ID document was submitted for this account." }); return; }
        json(res, 200, { name: guardian.id_document_name || "Guardian ID", type: guardian.id_document_type, data: guardian.id_document_data });
        return;
      }
      if (action === "verification" && req.method === "PATCH") {
        const { status } = await readBody(req);
        if (!["approved", "rejected"].includes(status)) { json(res, 400, { message: "Verification status must be approved or rejected." }); return; }
        if (!guardian.id_document_data) { json(res, 400, { message: "This guardian has no submitted ID document to review." }); return; }
        const result = await db.from("users").update({ verification_status: status }).eq("email", email).eq("role", "user");
        if (result.error) throw result.error;
        json(res, 200, { email, verificationStatus: status });
        return;
      }
    }

    const actionPlanMatch = pathname.match(/^\/api\/children\/([^/]+)\/action-plan$/);
    if (req.method === "PUT" && actionPlanMatch) { const session = sessionHasRole(req, "admin", "bhw"); if (!session) { json(res, 403, { message: "Staff access is required to update nutrition action plans." }); return; } const b = await readBody(req); const p = b.plan; const childId = decodeURIComponent(actionPlanMatch[1]); if (!p || p.childId !== childId || !p.severity || !p.summary || !p.followUpDate || !p.targetSummary) { json(res, 400, { message: "A complete action plan is required." }); return; } if (session.role === "bhw") { const staff = await rows(db.from("users").select("assigned_area").eq("email", session.email).eq("role", "bhw").limit(1)); const assigned = await rows(db.from("children").select("id").eq("id", childId).eq("assigned_area", staff[0]?.assigned_area || "").limit(1)); if (!assigned[0]) { json(res, 403, { message: "This child is outside your assigned area." }); return; } } const record = { child_id: childId, severity: p.severity, summary: upperText(p.summary), recommendations: Array.isArray(p.recommendations) ? p.recommendations.map(upperText) : [], follow_up_date: String(p.followUpDate).slice(0, 10), target_summary: upperText(p.targetSummary), bhw_notes: upperText(p.bhwNotes), completed_at: p.completedAt ? String(p.completedAt).slice(0, 10) : null, updated_at: new Date().toISOString() }; const result = await db.from("nutrition_action_plans").upsert(record, { onConflict: "child_id" }).select("*").single(); if (result.error) throw result.error; json(res, 200, { plan: actionPlan(result.data) }); return; }

    if (req.method === "POST" && (pathname === "/api/auth/admin-login" || pathname === "/api/auth/bhw-login" || pathname === "/api/auth/user-login")) {
      const { email, password } = await readBody(req);
      const role = pathname.includes("admin") ? "admin" : pathname.includes("bhw") ? "bhw" : "user";
      const data = await rows(db.from("users").select("name,email,designation,assigned_area,resident_address,contact_number,residency_confirmed,verification_status").eq("email", String(email || "").trim().toLowerCase()).eq("password_hash", hash(String(password || ""))).eq("role", role).limit(1));
      if (!data[0]) { json(res, 401, { success: false, message: "Invalid email or password." }); return; }
      if (role === "user" && data[0].verification_status === "rejected") {
        json(res, 403, { success: false, message: "This guardian account was rejected and cannot log in. Contact an Admin or BHW for help." });
        return;
      }
      json(res, 200, { success: true, user: user(data[0]), sessionToken: createSessionToken(data[0].email, role) });
      return;
    }

    if (req.method === "POST" && pathname === "/api/bhws") { if (!sessionHasRole(req, "admin")) { json(res, 403, { message: "Admin access is required to manage BHW accounts." }); return; } const b = await readBody(req); const record = { name: upperText(b.name), email: String(b.email || "").trim().toLowerCase(), password_hash: hash(String(b.password || "")), role: "bhw", designation: upperText(b.designation), assigned_area: String(b.assignedArea || "").trim(), contact_number: String(b.contactNumber || "").trim() || null, residency_confirmed: false }; const result = await db.from("users").insert(record).select("id,name,email,designation,assigned_area,contact_number").single(); if (result.error) { json(res, result.error.code === "23505" ? 409 : 400, { message: result.error.code === "23505" ? "An account with this email already exists." : errorText(result.error) }); return; } json(res, 201, { bhw: bhw(result.data) }); return; }
    const bm = pathname.match(/^\/api\/bhws\/([^/]+)$/); if (bm && req.method === "PUT" && !sessionHasRole(req, "admin")) { json(res, 403, { message: "Admin access is required to manage BHW accounts." }); return; } if (bm && req.method === "PUT") { const b = await readBody(req); const values = { name: upperText(b.name), email: String(b.email || "").trim().toLowerCase(), designation: upperText(b.designation), assigned_area: String(b.assignedArea || "").trim(), contact_number: String(b.contactNumber || "").trim() || null }; if (b.password) values.password_hash = hash(String(b.password)); const result = await db.from("users").update(values).eq("email", decodeURIComponent(bm[1]).toLowerCase()).eq("role", "bhw").select("id,name,email,designation,assigned_area,contact_number").single(); if (result.error) { json(res, 404, { message: "BHW account not found." }); return; } json(res, 200, { bhw: bhw(result.data) }); return; }

    if (bm && req.method === "DELETE") { if (!sessionHasRole(req, "admin")) { json(res, 403, { message: "Admin access is required to manage BHW accounts." }); return; } const result = await db.from("users").delete().eq("email", decodeURIComponent(bm[1]).toLowerCase()).eq("role", "bhw"); if (result.error) throw result.error; json(res, 200, { success: true }); return; }

    if (req.method === "POST" && pathname === "/api/auth/register") { const b = await readBody(req); const address = upperText(b.residentAddress); if (!address.toLowerCase().includes("tinampa-an") || b.residencyConfirmed !== true || b.faceVerified !== true || !b.idDocument?.name || !b.idDocument?.type || !b.idDocument?.data) { json(res, 400, { success: false, message: "A Tinampa-an address, confirmation, and ID document are required before registration." }); return; } const email = String(b.email || "").trim().toLowerCase(); const result = await db.from("users").insert({ name: upperText(b.name), email, password_hash: hash(String(b.password || "")), role: "user", resident_address: address, contact_number: String(b.contactNumber || "").trim() || null, residency_confirmed: true, verification_status: "pending", id_document_name: upperText(String(b.idDocument.name).slice(0, 255)), id_document_type: String(b.idDocument.type), id_document_data: String(b.idDocument.data) }).select("name,email,resident_address,contact_number,residency_confirmed,verification_status").single(); if (result.error) { json(res, result.error.code === "23505" ? 409 : 400, { success: false, message: errorText(result.error) }); return; } json(res, 201, { success: true, user: user(result.data), sessionToken: createSessionToken(email, "user") }); return; }
    if (req.method === "GET" && pathname === "/api/auth/session") {
      const session = sessionHasRole(req, "user");
      if (!session) { json(res, 403, { success: false, message: "A Guardian session is required." }); return; }
      const data = await rows(db.from("users").select("name,email,designation,assigned_area,resident_address,contact_number,residency_confirmed,verification_status").eq("email", session.email).eq("role", "user").limit(1));
      if (!data[0]) { json(res, 404, { success: false, message: "Guardian account not found." }); return; }
      json(res, 200, { success: true, user: user(data[0]) });
      return;
    }
    if (req.method === "PUT" && pathname === "/api/auth/profile") { const b = await readBody(req); const session = sessionHasRole(req, "user"); const email = String(b.email || "").trim().toLowerCase(); if (!session || email !== session.email) { json(res, 403, { success: false, message: "You can only update your own guardian profile." }); return; } const result = await db.from("users").update({ name: upperText(b.name), resident_address: upperText(b.residentAddress), contact_number: String(b.contactNumber || "").trim() || null, residency_confirmed: true }).eq("email", email).eq("role", "user").select("name,email,resident_address,contact_number,residency_confirmed,verification_status").single(); if (result.error) { json(res, 404, { success: false, message: "User account not found." }); return; } await db.from("guardian_profiles").update({ name: result.data.name, resident_address: result.data.resident_address, contact_number: result.data.contact_number }).eq("linked_user_email", email); json(res, 200, { success: true, message: "Profile updated successfully.", user: user(result.data) }); return; }
    if (req.method === "PUT" && pathname === "/api/auth/staff-profile") { const b = await readBody(req); const session = sessionHasRole(req, "bhw"); const email = String(b.email || "").trim().toLowerCase(); if (!session || email !== session.email || b.role !== "bhw") { json(res, 403, { success: false, message: "You can only update your own BHW profile." }); return; } const result = await db.from("users").update({ name: upperText(b.name), contact_number: String(b.contactNumber || "").trim() || null }).eq("email", email).eq("role", "bhw").select("name,email,designation,assigned_area,resident_address,contact_number,residency_confirmed,verification_status").single(); if (result.error) { json(res, 404, { success: false, message: "BHW account not found." }); return; } await db.from("children").update({ assigned_bhw_name: upperText(b.name) }).eq("assigned_bhw_email", email); json(res, 200, { success: true, message: "Profile updated successfully.", user: user(result.data) }); return; }
    if (req.method === "POST" && pathname === "/api/auth/reset-password") { const b = await readBody(req); if (String(b.newPassword || "").length < 8) { json(res, 400, { success: false, message: "Use at least 8 characters for your new password." }); return; } const result = await db.from("users").update({ password_hash: hash(String(b.newPassword)) }).eq("email", String(b.email || "").trim().toLowerCase()).eq("password_hash", hash(String(b.currentPassword || ""))).eq("role", b.role); if (result.error) throw result.error; json(res, 200, { success: true, message: "Password reset successfully." }); return; }

    if (req.method === "POST" && pathname === "/api/children") {
      const b = await readBody(req);
      const session = readSession(req);
      const c = b.child;
      if (!c) { json(res, 400, { message: "A child profile is required." }); return; }
      if (session.role === "user") {
        const guardianRows = await rows(db.from("users").select("name,email,resident_address").eq("email", session.email).eq("role", "user").limit(1));
        const guardian = guardianRows[0];
        const guardianAddress = String(guardian?.resident_address || "").trim();
        if (!guardian?.email || !guardian.name || !guardianAddress) { json(res, 400, { message: "A registered guardian account with a home address is required to register a child." }); return; }
        c.createdByEmail = guardian.email;
        c.guardianId = `guardian-user-${hash(guardian.email).slice(0, 24)}`;
        c.parentName = guardian.name;
        c.motherName = guardian.name;
        c.address = guardianAddress;
        c.guardianType = undefined;
        c.guardianAddress = undefined;
        c.assignedArea = getAreaForAddress(guardianAddress);
      } else {
        if (!guardianTypes.has(c.guardianType) || !c.motherName || !c.guardianAddress?.purok || !c.guardianAddress?.barangay || !c.guardianAddress?.cityMunicipality || !c.guardianAddress?.province) { json(res, 400, { message: "Guardian type, guardian name, and complete guardian address are required." }); return; }
        if (session.role === "bhw") {
          const staff = await rows(db.from("users").select("name,email,assigned_area").eq("email", session.email).eq("role", "bhw").limit(1));
          c.assignedArea = staff[0]?.assigned_area || "";
          c.assignedBhwName = staff[0]?.name || "";
          c.assignedBhwEmail = staff[0]?.email || session.email;
        }
      }
      if (c) normalizeChildText(c);
      if (!c.id || !c.firstName || !c.lastName || !c.birthDate || !c.gender || !Number.isFinite(c.weight) || c.weight <= 0 || !Number.isFinite(c.height) || c.height <= 0) {
        json(res, 400, { message: "Child name, birthdate, gender, weight, and height are required." });
        return;
      }
      const guardian = await db.from("guardian_profiles").upsert(guardianProfileRow(c), { onConflict: "id" });
      if (guardian.error) throw guardian.error;
      const result = await db.from("children").insert(childRow(c));
      if (result.error) throw result.error;
      if (b.growthRecord) {
        const g = await db.from("growth_records").insert({ child_id: c.id, date_value: b.growthRecord.date, weight: b.growthRecord.weight, height: b.growthRecord.height });
        if (g.error) throw g.error;
      }
      json(res, 201, { child: c });
      return;
    }
    const cm = pathname.match(/^\/api\/children\/([^/]+)$/); if (cm && req.method === "PUT") { const session = sessionHasRole(req, "admin", "bhw"); if (!session) { json(res, 403, { message: "Staff access is required to update child records." }); return; } const b = await readBody(req); const childId = decodeURIComponent(cm[1]); if (!b.child || b.child.id !== childId) { json(res, 400, { message: "The child record does not match the requested profile." }); return; } normalizeChildText(b.child); if (!guardianTypes.has(b.child.guardianType) || !b.child.motherName || !b.child.guardianAddress?.purok || !b.child.guardianAddress?.barangay || !b.child.guardianAddress?.cityMunicipality || !b.child.guardianAddress?.province) { json(res, 400, { message: "Guardian type, guardian name, and complete guardian address are required." }); return; } if (session.role === "bhw") { const staff = await rows(db.from("users").select("name,email,assigned_area").eq("email", session.email).eq("role", "bhw").limit(1)); b.child.assignedArea = staff[0]?.assigned_area || ""; const existing = await rows(db.from("children").select("id").eq("id", childId).eq("assigned_area", b.child.assignedArea).limit(1)); if (!existing[0]) { json(res, 403, { message: "This child is outside your assigned area." }); return; } b.child.assignedBhwName = staff[0]?.name || ""; b.child.assignedBhwEmail = staff[0]?.email || session.email; } const guardian = await db.from("guardian_profiles").upsert(guardianProfileRow(b.child), { onConflict: "id" }); if (guardian.error) throw guardian.error; const result = await db.from("children").update(childRow(b.child, true)).eq("id", childId); if (result.error) throw result.error; json(res, 200, { child: b.child }); return; }
    if (req.method === "POST" && pathname === "/api/meals") {
      const session = sessionHasRole(req, "user", "bhw");
      if (!session) { json(res, 403, { message: "Guardian or BHW access is required to add a meal record." }); return; }
      const b = await readBody(req);
      const m = b.meal;
      if (!m || !m.id || !m.childId || !m.date || !["Breakfast", "Lunch", "Dinner", "Snack"].includes(m.mealType) || !Array.isArray(m.foods) || !m.foods.length || ![m.calories, m.protein, m.carbs, m.fat].every((value) => Number.isFinite(value) && value >= 0)) { json(res, 400, { message: "A valid child, date, food list, and non-negative nutrition estimate are required." }); return; }
      let childQuery = db.from("children").select("id").eq("id", m.childId);
      if (session.role === "user") childQuery = childQuery.eq("created_by_email", session.email);
      else {
        const staff = await rows(db.from("users").select("assigned_area").eq("email", session.email).eq("role", "bhw").limit(1));
        childQuery = childQuery.eq("assigned_area", staff[0]?.assigned_area || "");
      }
      const accessibleChild = await rows(childQuery.limit(1));
      if (!accessibleChild[0]) { json(res, 403, { message: session.role === "user" ? "You can only add meals for a child linked to your guardian account." : "This child is outside your assigned area." }); return; }
      m.foods = m.foods.map(upperText);
      m.preparationNotes = upperText(m.preparationNotes);
      const result = await db.from("meal_entries").insert({ id: m.id, child_id: m.childId, date_value: m.date, meal_type: m.mealType, foods: m.foods, calories: m.calories, protein: m.protein, carbs: m.carbs, fat: m.fat, preparation_notes: m.preparationNotes });
      if (result.error) throw result.error;
      json(res, 201, { meal: m });
      return;
    }
    if (req.method === "POST" && pathname === "/api/nutrition-records") {
      const session = sessionHasRole(req, "user", "bhw");
      if (!session) { json(res, 403, { message: "Guardian or BHW access is required to add a vitamin or additional-food record." }); return; }
      const b = await readBody(req);
      const record = b.record;
      if (!record?.id || !record.childId || !/^\d{4}-\d{2}-\d{2}$/.test(record.date) || !["vitamin", "additional_food"].includes(record.kind) || !String(record.itemName || "").trim() || String(record.itemName).trim().length > 180 || !Number.isFinite(record.amount) || record.amount <= 0 || !String(record.unit || "").trim() || String(record.unit).trim().length > 40) { json(res, 400, { message: "Choose a child, record type, date, item (up to 180 characters), positive amount, and unit (up to 40 characters)." }); return; }
      let childQuery = db.from("children").select("id").eq("id", record.childId);
      if (session.role === "user") childQuery = childQuery.eq("created_by_email", session.email);
      else {
        const staff = await rows(db.from("users").select("assigned_area").eq("email", session.email).eq("role", "bhw").limit(1));
        childQuery = childQuery.eq("assigned_area", staff[0]?.assigned_area || "");
      }
      const accessibleChild = await rows(childQuery.limit(1));
      if (!accessibleChild[0]) { json(res, 403, { message: session.role === "user" ? "You can only record items for a child linked to your guardian account." : "This child is outside your assigned area." }); return; }
      record.itemName = upperText(record.itemName);
      record.unit = upperText(record.unit);
      record.notes = upperText(record.notes);
      const result = await db.from("nutrition_records").insert({ id: record.id, child_id: record.childId, date_value: record.date, record_type: record.kind, item_name: record.itemName, amount: record.amount, unit: record.unit, notes: record.notes });
      if (result.error) throw result.error;
      json(res, 201, { record });
      return;
    }
    if (req.method === "PATCH" && pathname.startsWith("/api/nutrition-records/")) {
      const session = sessionHasRole(req, "admin", "bhw");
      if (!session) { json(res, 403, { message: "BHW or Admin access is required to edit vitamin records." }); return; }
      const recordId = decodeURIComponent(pathname.slice("/api/nutrition-records/".length));
      const b = await readBody(req);
      const record = b.record;
      if (!recordId || record?.id !== recordId || !record.childId || !/^\d{4}-\d{2}-\d{2}$/.test(record.date) || record.kind !== "vitamin" || !String(record.itemName || "").trim() || String(record.itemName).trim().length > 180 || !Number.isFinite(record.amount) || record.amount <= 0 || !String(record.unit || "").trim() || String(record.unit).trim().length > 40) { json(res, 400, { message: "A valid vitamin date, item, positive amount, and unit are required." }); return; }
      const existing = await rows(db.from("nutrition_records").select("id, child_id, record_type").eq("id", recordId).eq("record_type", "vitamin").limit(1));
      if (!existing[0] || existing[0].child_id !== record.childId) { json(res, 403, { message: "This vitamin record is not available in your account scope." }); return; }
      if (session.role === "bhw") {
        const staff = await rows(db.from("users").select("assigned_area").eq("email", session.email).eq("role", "bhw").limit(1));
        const childRows = await rows(db.from("children").select("id").eq("id", record.childId).eq("assigned_area", staff[0]?.assigned_area || "").limit(1));
        if (!childRows[0]) { json(res, 403, { message: "This vitamin record is outside your assigned area." }); return; }
      }
      record.itemName = upperText(record.itemName);
      record.unit = upperText(record.unit);
      record.notes = upperText(record.notes);
      const result = await db.from("nutrition_records").update({ date_value: record.date, item_name: record.itemName, amount: record.amount, unit: record.unit, notes: record.notes }).eq("id", recordId).eq("record_type", "vitamin");
      if (result.error) throw result.error;
      json(res, 200, { record });
      return;
    }
    if (req.method === "POST" && pathname === "/api/growth-records") { const b = await readBody(req); const session = readSession(req); if (!b.childId || b.child?.id !== b.childId || !b.record?.date || !Number.isFinite(b.record.weight) || b.record.weight <= 0 || !Number.isFinite(b.record.height) || b.record.height <= 0) { json(res, 400, { message: "Child, date, weight, and height are required for a growth update." }); return; } let childQuery = db.from("children").select("id").eq("id", b.childId); if (session.role === "user") childQuery = childQuery.eq("created_by_email", session.email); if (session.role === "bhw") { const staff = await rows(db.from("users").select("assigned_area").eq("email", session.email).eq("role", "bhw").limit(1)); childQuery = childQuery.eq("assigned_area", staff[0]?.assigned_area || ""); } const accessibleChild = await rows(childQuery.limit(1)); if (!accessibleChild[0]) { json(res, 403, { message: "You do not have access to update this child's growth record." }); return; } const g = await db.from("growth_records").insert({ child_id: b.childId, date_value: b.record.date, weight: b.record.weight, height: b.record.height }); if (g.error) throw g.error; const c = await db.from("children").update({ age: b.child.age, age_display: b.child.ageDisplay, weight: b.child.weight, height: b.child.height, bmi: b.child.bmi, status: b.child.status, updated_at: b.child.updatedAt }).eq("id", b.childId); if (c.error) throw c.error; json(res, 201, { record: b.record, child: b.child }); return; }
    json(res, 404, { message: "API route not found." });
  } catch (error) { console.error(error); json(res, 500, { message: errorText(error) }); }
}

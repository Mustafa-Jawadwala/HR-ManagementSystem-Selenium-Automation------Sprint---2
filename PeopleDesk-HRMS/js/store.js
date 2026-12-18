// Tiny data layer: collections live in memory (db) and are mirrored to localStorage.
import { STORAGE_KEYS } from "./config.js";
import { buildSeed } from "./data/seed.js";

const read = key => { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; } };

export const db = {};
export function save(name) {
  try { localStorage.setItem(STORAGE_KEYS[name], JSON.stringify(db[name])); } catch { /* storage full/blocked: keep in-memory */ }
}

// Records saved by the original single-file app lack newer fields; fill them in.
const normalizeEmployee = e => ({
  department: "Unassigned", employmentType: "Full-time", email: "", phone: "", joinDate: "", status: "Active", ...e,
  name: e.name || `${e.firstName} ${e.lastName}`,
});

const seeds = buildSeed();
for (const name of Object.keys(STORAGE_KEYS)) {
  const stored = read(STORAGE_KEYS[name]);
  db[name] = Array.isArray(stored) ? stored : seeds[name];
}
db.employees = db.employees.map(normalizeEmployee);
Object.keys(STORAGE_KEYS).forEach(save);

/** Next sequential id, e.g. nextId("PD", employees, 1001) -> "PD-1009". */
export function nextId(prefix, list, start) {
  const nums = list.map(x => parseInt(String(x.id).split("-")[1], 10)).filter(Number.isFinite);
  return `${prefix}-${nums.length ? Math.max(...nums) + 1 : start}`;
}

export function logActivity(message, module) {
  db.activity.unshift({ message, module, at: Date.now() });
  db.activity.length = Math.min(db.activity.length, 50);
  save("activity");
}

export function resetAll() {
  Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
  sessionStorage.clear();
}

// Business rules shared by several modules.
import { db } from "./store.js";
import { LEAVE_TYPES } from "./config.js";

export const employeeById = id => db.employees.find(e => e.id === id) || null;

/** Per leave type: entitlement, approved days used, pending days and what is still available. */
export function leaveBalance(employeeId) {
  return Object.entries(LEAVE_TYPES).map(([type, total]) => {
    const mine = db.leaves.filter(l => l.employeeId === employeeId && l.type === type);
    const sum = status => mine.filter(l => l.status === status).reduce((n, l) => n + l.days, 0);
    const used = sum("Approved"), pending = sum("Pending");
    return { type, total, used, pending, available: total - used - pending };
  });
}

export function hasLeaveOverlap(employeeId, from, to, ignoreId = null) {
  return db.leaves.some(l =>
    l.employeeId === employeeId && l.id !== ignoreId && ["Pending", "Approved"].includes(l.status) && l.from <= to && from <= l.to);
}

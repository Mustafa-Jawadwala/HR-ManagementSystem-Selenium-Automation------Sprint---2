import { db, save, logActivity } from "./store.js";
import { SESSION_AUTH, SESSION_USER } from "./config.js";

export const isAdmin = user => user?.role === "Administrator";
export const employeeOf = user => db.employees.find(e => e.id === user?.employeeId) || null;

export function currentUser() {
  if (sessionStorage.getItem(SESSION_AUTH) !== "true") return null;
  const name = sessionStorage.getItem(SESSION_USER) || "Admin"; // sessions from the old app had no user key
  const user = db.users.find(u => u.username === name);
  return user && user.status === "Enabled" ? user : null;
}

export function login(username, password) {
  const user = db.users.find(u => u.username === username);
  if (!user || user.password !== password) return { error: "Invalid credentials. Please check your username and password." };
  if (user.status !== "Enabled") return { error: "This account is disabled. Please contact your administrator." };
  sessionStorage.setItem(SESSION_AUTH, "true");
  sessionStorage.setItem(SESSION_USER, user.username);
  return { user };
}

export function logout() {
  sessionStorage.removeItem(SESSION_AUTH);
  sessionStorage.removeItem(SESSION_USER);
}

/** Returns an error string, or null on success. */
export function changePassword(user, current, next, confirm) {
  if (user.password !== current) return "Current password is incorrect.";
  if (next.length < 6) return "New password must be at least 6 characters.";
  if (next !== confirm) return "New password and confirmation do not match.";
  user.password = next;
  save("users");
  logActivity(`${user.username} changed their password`, "Admin");
  return null;
}

import { db, save, logActivity } from "../store.js";
import { heading, stat, badge, emptyRow, options, openModal, toast } from "../ui.js";
import { $, esc } from "../utils.js";
import { ROLES } from "../config.js";
import { employeeById } from "../services.js";

export function render(root, { user }) {
  const state = { term: "", role: "", status: "" };

  root.innerHTML = `
    ${heading("Admin", "Manage system users and access.", '<button class="primary-btn small-btn" id="add-user">＋ Add User</button>')}
    <section class="stats-grid" id="admin-stats"></section>
    <section class="table-card"><div class="table-toolbar"><h2>System Users</h2>
      <div class="toolbar-filters">
        <select id="admin-role-filter" class="filter-select" aria-label="Filter by role"><option value="">All roles</option>${options(ROLES)}</select>
        <select id="admin-status-filter" class="filter-select" aria-label="Filter by status"><option value="">All statuses</option><option>Enabled</option><option>Disabled</option></select>
        <div class="toolbar-search"><input id="admin-search" type="search" placeholder="Search users" aria-label="Search users"></div>
      </div></div>
      <table class="data-table"><thead><tr><th>USERNAME</th><th>USER ROLE</th><th>EMPLOYEE NAME</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody id="admin-rows"></tbody></table></section>`;

  const adminCount = () => db.users.filter(u => u.role === "Administrator" && u.status === "Enabled").length;

  function paint() {
    const u = db.users;
    $("#admin-stats", root).innerHTML = [
      stat("System Users", u.length, "Registered accounts", "♙"),
      stat("Enabled", u.filter(x => x.status === "Enabled").length, "Active user accounts", "✓"),
      stat("Disabled", u.filter(x => x.status === "Disabled").length, "Blocked from signing in", "⚿"),
      stat("Administrators", u.filter(x => x.role === "Administrator").length, "Full-access accounts", "◉"),
    ].join("");

    const rows = u.filter(x =>
      (!state.role || x.role === state.role) && (!state.status || x.status === state.status) &&
      `${x.username} ${x.role} ${employeeById(x.employeeId)?.name || ""} ${x.status}`.toLowerCase().includes(state.term));
    $("#admin-rows", root).innerHTML = rows.length
      ? rows.map(x => `<tr><td>${esc(x.username)}</td><td>${esc(x.role)}</td><td>${esc(employeeById(x.employeeId)?.name || "—")}</td><td>${badge(x.status)}</td>
          <td><div class="table-actions"><button class="text-btn" data-action="edit" data-user="${esc(x.username)}">Edit</button>
          <button class="text-btn" data-action="toggle" data-user="${esc(x.username)}">${x.status === "Enabled" ? "Disable" : "Enable"}</button>
          <button class="text-btn danger" data-action="delete" data-user="${esc(x.username)}">Delete</button></div></td></tr>`).join("")
      : emptyRow(5, "No users found.");
  }

  function openUserModal(existing = null) {
    const taken = new Set(db.users.filter(x => x.username !== existing?.username).map(x => x.employeeId));
    const free = db.employees.filter(e => !taken.has(e.id));
    openModal({
      modalId: "user-modal", formId: "user-form", title: existing ? "Edit User" : "Add User",
      body: `<div class="form-grid">
        <div class="field"><label for="user-username">Username</label><input id="user-username" name="username" required minlength="3" value="${esc(existing?.username)}" ${existing ? "readonly" : ""}></div>
        <div class="field"><label for="user-employee">Employee</label><select id="user-employee" name="employeeId">${free.map(e => `<option value="${esc(e.id)}" ${e.id === existing?.employeeId ? "selected" : ""}>${esc(e.name)} (${esc(e.id)})</option>`).join("")}</select></div>
        <div class="field"><label for="user-role">User Role</label><select id="user-role" name="role">${options(ROLES, existing?.role || "ESS")}</select></div>
        <div class="field"><label for="user-status">Status</label><select id="user-status" name="status">${options(["Enabled", "Disabled"], existing?.status || "Enabled")}</select></div>
        <div class="field"><label for="user-password">${existing ? "New Password (optional)" : "Password"}</label><input id="user-password" name="password" type="password" ${existing ? "" : "required"} autocomplete="new-password"></div>
        <div class="field"><label for="user-password-confirm">Confirm Password</label><input id="user-password-confirm" name="confirm" type="password" autocomplete="new-password"></div>
      </div>${free.length ? "" : '<div class="field-hint">Every employee already has a user account.</div>'}`,
      onSubmit: fd => {
        const username = String(fd.get("username")).trim();
        const employeeId = fd.get("employeeId"), role = fd.get("role"), status = fd.get("status");
        const password = String(fd.get("password") || ""), confirmPw = String(fd.get("confirm") || "");
        if (!existing) {
          if (username.length < 3) return "Username must be at least 3 characters.";
          if (!/^[\w.-]+$/.test(username)) return "Username may only contain letters, numbers, dots, dashes and underscores.";
          if (db.users.some(x => x.username.toLowerCase() === username.toLowerCase())) return "That username is already taken.";
        }
        if (!employeeId) return "Select an employee for this user.";
        if (password || !existing) {
          if (password.length < 6) return "Password must be at least 6 characters.";
          // if (password !== confirmPw) return "Password and confirmation do not match.";
        }
        const demotesLastAdmin = existing && existing.role === "Administrator" && existing.status === "Enabled" &&
          (role !== "Administrator" || status !== "Enabled") && adminCount() === 1;
        if (demotesLastAdmin) return "At least one enabled Administrator account is required.";

        if (existing) {
          Object.assign(existing, { employeeId, role, status, ...(password ? { password } : {}) });
          logActivity(`System user ${existing.username} was updated`, "Admin");
          toast(`User ${existing.username} updated.`);
        } else {
          db.users.push({ username, password, role, employeeId, status });
          logActivity(`System user ${username} was created`, "Admin");
          toast(`User ${username} created.`);
        }
        save("users");
        paint();
      },
    });
  }

  $("#add-user", root).addEventListener("click", () => openUserModal());
  $("#admin-search", root).addEventListener("input", ev => { state.term = ev.target.value.trim().toLowerCase(); paint(); });
  $("#admin-role-filter", root).addEventListener("change", ev => { state.role = ev.target.value; paint(); });
  $("#admin-status-filter", root).addEventListener("change", ev => { state.status = ev.target.value; paint(); });

  $("#admin-rows", root).addEventListener("click", ev => {
    const button = ev.target.closest("button[data-action]");
    const target = button && db.users.find(x => x.username === button.dataset.user);
    if (!target) return;
    const action = button.dataset.action;
    const isLastAdmin = target.role === "Administrator" && target.status === "Enabled" && adminCount() === 1;

    if (action === "edit") openUserModal(target);
    if (action === "toggle") {
      if (target.username === user.username) return toast("You cannot disable your own account.", "error");
      if (isLastAdmin) return toast("At least one enabled Administrator account is required.", "error");
      target.status = target.status === "Enabled" ? "Disabled" : "Enabled";
      save("users");
      logActivity(`System user ${target.username} was ${target.status.toLowerCase()}`, "Admin");
      toast(`${target.username} ${target.status.toLowerCase()}.`);
      paint();
    }
    if (action === "delete") {
      if (target.username === user.username) return toast("You cannot delete your own account.", "error");
      if (isLastAdmin) return toast("At least one enabled Administrator account is required.", "error");
      if (!confirm(`Delete user ${target.username}?`)) return;
      db.users = db.users.filter(x => x !== target);
      save("users");
      logActivity(`System user ${target.username} was deleted`, "Admin");
      toast(`User ${target.username} deleted.`);
      paint();
    }
  });

  paint();
}

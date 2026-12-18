import { db, save, nextId, logActivity } from "../store.js";
import { heading, stat, badge, emptyRow, options, openModal, toast } from "../ui.js";
import { $, esc, todayISO, isEmail } from "../utils.js";
import { isAdmin } from "../auth.js";
import { DEPARTMENTS, EMPLOYMENT_TYPES } from "../config.js";

const DEPT_CHOICES = ["Unassigned", ...DEPARTMENTS];

export function render(root, { user }) {
  const admin = isAdmin(user);
  const state = { term: "", dept: "", status: "" };

  root.innerHTML = `
    ${heading("PIM", "Manage employee records and personal information.", admin ? '<button class="primary-btn small-btn" id="add-employee">＋ Add Employee</button>' : "")}
    <section class="stats-grid" id="pim-stats"></section>
    <section class="table-card">
      <div class="table-toolbar"><h2>Employee Information</h2>
        <div class="toolbar-filters">
          <select id="employee-dept-filter" class="filter-select" aria-label="Filter by department"><option value="">All departments</option>${options(DEPT_CHOICES)}</select>
          <select id="employee-status-filter" class="filter-select" aria-label="Filter by status"><option value="">All statuses</option><option>Active</option><option>Inactive</option></select>
          <div class="toolbar-search"><input id="employee-search" type="search" placeholder="Search by name or employee ID" aria-label="Search employees"></div>
        </div>
      </div>
      <table class="data-table"><thead><tr><th>EMPLOYEE ID</th><th>EMPLOYEE NAME</th><th>JOB TITLE</th><th>DEPARTMENT</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody id="employee-rows"></tbody></table>
    </section>`;

  function paint() {
    const all = db.employees;
    $("#pim-stats", root).innerHTML = [
      stat("Total Employees", all.length, "Employee records", "♙"),
      stat("Active Employees", all.filter(e => e.status === "Active").length, "Currently active", "✓"),
      stat("Departments", new Set(all.map(e => e.department)).size, "Departments in use", "▦"),
      stat("Employment Type", new Set(all.map(e => e.employmentType)).size, "Types in use", "▤"),
    ].join("");

    const list = all.filter(e =>
      (!state.dept || e.department === state.dept) &&
      (!state.status || e.status === state.status) &&
      `${e.name} ${e.id} ${e.jobTitle} ${e.email}`.toLowerCase().includes(state.term));

    $("#employee-rows", root).innerHTML = list.length
      ? list.map(e => `<tr><td>${esc(e.id)}</td><td><b>${esc(e.name)}</b></td><td>${esc(e.jobTitle)}</td><td>${esc(e.department)}</td><td>${badge(e.status)}</td>
          <td><div class="table-actions"><button class="text-btn" data-action="view" data-id="${esc(e.id)}">View</button>${admin
            ? `<button class="text-btn" data-action="edit" data-id="${esc(e.id)}">Edit</button><button class="text-btn danger" data-action="delete" data-id="${esc(e.id)}">Delete</button>` : ""}</div></td></tr>`).join("")
      : emptyRow(6, "No employees found.");
  }

  function openEmployeeModal(employee = null) {
    const e = employee || {};
    openModal({
      modalId: "employee-modal", formId: "employee-form", title: employee ? "Edit Employee" : "Add Employee",
      body: `<div class="form-grid">
        <div class="field"><label for="first-name">First Name</label><input id="first-name" name="firstName" required value="${esc(e.firstName)}"></div>
        <div class="field"><label for="last-name">Last Name</label><input id="last-name" name="lastName" required value="${esc(e.lastName)}"></div>
        <div class="field"><label for="job-title">Job Title</label><input id="job-title" name="jobTitle" required value="${esc(e.jobTitle)}"></div>
        <div class="field"><label for="employee-status">Status</label><select id="employee-status" name="status">${options(["Active", "Inactive"], e.status || "Active")}</select></div>
        <div class="field"><label for="employee-email">Email</label><input id="employee-email" name="email" type="email" placeholder="name@company.com" value="${esc(e.email)}"></div>
        <div class="field"><label for="employee-phone">Phone</label><input id="employee-phone" name="phone" type="tel" placeholder="+1 555 0100" value="${esc(e.phone)}"></div>
        <div class="field"><label for="employee-department">Department</label><select id="employee-department" name="department">${options(DEPT_CHOICES, e.department || "Unassigned")}</select></div>
        <div class="field"><label for="employee-type">Employment Type</label><select id="employee-type" name="employmentType">${options(EMPLOYMENT_TYPES, e.employmentType || "Full-time")}</select></div>
        <div class="field"><label for="employee-join-date">Join Date</label><input id="employee-join-date" name="joinDate" type="date" value="${esc(e.joinDate || todayISO())}"></div>
      </div>`,
      onSubmit: fd => {
        const get = k => String(fd.get(k) ?? "").trim();
        const firstName = get("firstName"), lastName = get("lastName"), jobTitle = get("jobTitle"), email = get("email"), phone = get("phone");
        if (!firstName || !lastName || !jobTitle) return "First name, last name and job title are required.";
        if (email && !isEmail(email)) return "Enter a valid email address.";
        // if (email && db.employees.some(x => x.id !== e.id && x.email.toLowerCase() === email.toLowerCase())) return "Another employee already uses this email address.";
        // if (phone && !/^\+?[\d\s()-]{7,}$/.test(phone)) return "Enter a valid phone number.";

        const record = {
          ...e, id: e.id || nextId("PD", db.employees, 1001), firstName, lastName, name: `${firstName} ${lastName}`,
          jobTitle, status: get("status"), email, phone, department: get("department"),
          employmentType: get("employmentType"), joinDate: get("joinDate"),
        };
        if (employee) {
          db.employees = db.employees.map(x => (x.id === e.id ? record : x));
          db.leaves.forEach(l => { if (l.employeeId === record.id) l.employee = record.name; });
          save("leaves");
          logActivity(`Employee ${record.name} (${record.id}) was updated`, "PIM");
          toast(`${record.name} updated successfully.`);
        } else {
          db.employees.push(record);
          logActivity(`New employee ${record.name} (${record.id}) was added`, "PIM");
          toast(`${record.name} added successfully.`);
        }
        save("employees");
        paint();
      },
    });
  }

  function openViewModal(e) {
    const row = (label, value) => `<dt>${label}</dt><dd>${esc(value || "—")}</dd>`;
    openModal({
      modalId: "employee-view-modal", formId: "employee-view-form", title: e.name, showSubmit: false, cancelText: "Close",
      body: `<dl class="detail-list">${row("Employee ID", e.id)}${row("Job Title", e.jobTitle)}${row("Department", e.department)}${row("Employment Type", e.employmentType)}${row("Email", e.email)}${row("Phone", e.phone)}${row("Join Date", e.joinDate)}${row("Status", e.status)}</dl>`,
    });
  }

  $("#add-employee", root)?.addEventListener("click", () => openEmployeeModal());
  $("#employee-search", root).addEventListener("input", ev => { state.term = ev.target.value.trim(); paint(); });
  $("#employee-dept-filter", root).addEventListener("change", ev => { state.dept = ev.target.value; paint(); });
  $("#employee-status-filter", root).addEventListener("change", ev => { state.status = ev.target.value; paint(); });

  $("#employee-rows", root).addEventListener("click", ev => {
    const button = ev.target.closest("button[data-action]");
    if (!button) return;
    const employee = db.employees.find(x => x.id === button.dataset.id);
    if (!employee) return;
    const action = button.dataset.action;
    if (action === "view") openViewModal(employee);
    if (!admin) return;
    if (action === "edit") openEmployeeModal(employee);
    if (action === "delete") {
      if (db.users.some(u => u.employeeId === employee.id)) return toast(`${employee.name} is linked to a system user. Remove that user in Admin first.`, "error");
      if (!confirm(`Delete ${employee.name}?`)) return;
      db.employees = db.employees.filter(x => x.id !== employee.id);
      db.leaves = db.leaves.filter(l => l.employeeId !== employee.id);
      save("employees"); save("leaves");
      logActivity(`Employee ${employee.name} (${employee.id}) was deleted`, "PIM");
      toast(`${employee.name} deleted.`);
      paint();
    }
  });

  paint();
}

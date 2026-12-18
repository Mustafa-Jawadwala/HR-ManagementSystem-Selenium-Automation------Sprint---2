import { db, save, nextId, logActivity } from "../store.js";
import { heading, stat, badge, emptyRow, options, openModal, toast } from "../ui.js";
import { $, esc, todayISO, businessDays } from "../utils.js";
import { isAdmin } from "../auth.js";
import { LEAVE_TYPES } from "../config.js";
import { leaveBalance, hasLeaveOverlap, employeeById } from "../services.js";

export function render(root, { user }) {
  const admin = isAdmin(user);
  const state = { status: "", term: "" };
  const scope = () => db.leaves.filter(l => admin || l.employeeId === user.employeeId);

  root.innerHTML = `
    ${heading("Leave", admin ? "Review and manage employee leave requests." : "Apply for leave and track your requests.",
      `<select id="leave-filter" class="filter-select" aria-label="Filter by status"><option value="">All Requests</option><option>Pending</option><option>Approved</option><option>Rejected</option><option>Cancelled</option></select>
       <button class="primary-btn small-btn" id="apply-leave">＋ Apply Leave</button>`)}
    <section class="stats-grid" id="leave-stats"></section>
    <section class="panel spaced"><h2 class="panel-title">My Leave Balance</h2><div class="balance-grid" id="leave-balance"></div></section>
    <section class="table-card"><div class="table-toolbar"><h2>Leave Requests</h2><div class="toolbar-search"><input id="leave-search" type="search" placeholder="Search by employee, type or ID" aria-label="Search leave requests"></div></div>
      <table class="data-table"><thead><tr><th>REQUEST ID</th><th>EMPLOYEE</th><th>LEAVE TYPE</th><th>FROM</th><th>TO</th><th>DAYS</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody id="leave-rows"></tbody></table></section>`;

  function actionsFor(l) {
    if (l.status !== "Pending") return "—";
    const buttons = [];
    if (admin) buttons.push(`<button class="text-btn" data-leave="Approved" data-id="${l.id}">Approve</button><button class="text-btn danger" data-leave="Rejected" data-id="${l.id}">Reject</button>`);
    if (l.employeeId === user.employeeId) buttons.push(`<button class="text-btn" data-cancel="${l.id}">Cancel</button>`);
    return buttons.join("") || "—";
  }

  function paint() {
    const all = scope();
    const count = s => all.filter(l => l.status === s).length;
    $("#leave-stats", root).innerHTML = [
      stat("Total Requests", all.length, "Recorded requests", "◷"),
      stat("Pending", count("Pending"), "Awaiting review", "⌛"),
      stat("Approved", count("Approved"), "Approved requests", "✓"),
      stat("Rejected", count("Rejected"), "Rejected requests", "×"),
    ].join("");

    $("#leave-balance", root).innerHTML = leaveBalance(user.employeeId).map(b => `
      <div class="balance-card"><span>${esc(b.type)}</span><b>${b.available}</b><small>${b.used} used · ${b.pending} pending · ${b.total} per year</small></div>`).join("");

    const rows = all.filter(l =>
      (!state.status || l.status === state.status) &&
      `${l.id} ${l.employee} ${l.type}`.toLowerCase().includes(state.term));
    $("#leave-rows", root).innerHTML = rows.length
      ? rows.map(l => `<tr><td>${l.id}</td><td>${esc(l.employee)}</td><td>${esc(l.type)}</td><td>${l.from}</td><td>${l.to}</td><td>${l.days}</td><td>${badge(l.status)}</td><td>${actionsFor(l)}</td></tr>`).join("")
      : emptyRow(8, "No leave requests found.");
  }

  function openApplyModal() {
    const people = admin ? db.employees.filter(e => e.status === "Active") : [employeeById(user.employeeId)].filter(Boolean);
    if (!people.length) return toast("Your account is not linked to an active employee record.", "error");
    const today = todayISO();
    const { backdrop } = openModal({
      modalId: "leave-modal", formId: "leave-form", title: "Apply for Leave", submitText: "Submit Request",
      body: `<div class="form-grid">
        <div class="field full"><label for="leave-employee">Employee</label><select id="leave-employee" name="employeeId" ${admin ? "" : "disabled"}>${people.map(p => `<option value="${esc(p.id)}" ${p.id === user.employeeId ? "selected" : ""}>${esc(p.name)} (${esc(p.id)})</option>`).join("")}</select></div>
        <div class="field full"><label for="leave-type">Leave Type</label><select id="leave-type" name="type">${options(Object.keys(LEAVE_TYPES))}</select></div>
        <div class="field"><label for="leave-from">From</label><input id="leave-from" name="from" type="date" required value="${today}"></div>
        <div class="field"><label for="leave-to">To</label><input id="leave-to" name="to" type="date" required value="${today}"></div>
        <div class="field full"><label for="leave-reason">Reason (optional)</label><textarea id="leave-reason" name="reason" maxlength="200"></textarea><div class="field-hint" id="leave-summary"></div></div>
      </div>`,
      onSubmit: fd => {
        const employeeId = admin ? fd.get("employeeId") : user.employeeId;
        const employee = employeeById(employeeId);
        const type = fd.get("type"), from = fd.get("from"), to = fd.get("to");
        if (!employee) return "Select a valid employee.";
        if (!from || !to) return "Select both a from and a to date.";
        if (to < from) return "The 'To' date cannot be earlier than the 'From' date.";
        const days = businessDays(from, to);
        if (days < 1) return "The selected dates contain no working days (Mon–Fri).";
        // if (hasLeaveOverlap(employeeId, from, to)) return "This employee already has a pending or approved leave overlapping these dates.";
        const bal = leaveBalance(employeeId).find(b => b.type === type);
        // if (days > bal.available) return `Insufficient ${type} balance: ${bal.available} day(s) available, ${days} requested.`;

        const record = {
          id: nextId("LV", db.leaves, 2001), employeeId, employee: employee.name, type, from, to, days,
          reason: String(fd.get("reason") || "").trim(), status: "Pending", createdOn: todayISO(), decidedBy: null, decidedOn: null,
        };
        db.leaves.unshift(record);
        save("leaves");
        logActivity(`${employee.name} requested ${days} day(s) of ${type} (${record.id})`, "Leave");
        toast(`Leave request ${record.id} submitted.`);
        paint();
      },
    });

    const form = $("#leave-form", backdrop);
    const summary = () => {
      const from = $("#leave-from", form).value, to = $("#leave-to", form).value;
      const employeeId = admin ? $("#leave-employee", form).value : user.employeeId;
      const bal = leaveBalance(employeeId).find(b => b.type === $("#leave-type", form).value);
      const days = from && to && to >= from ? businessDays(from, to) : 0;
      $("#leave-summary", form).textContent = `${days} working day(s) requested · ${bal.available} available`;
    };
    form.addEventListener("input", summary);
    summary();
  }

  $("#apply-leave", root).addEventListener("click", openApplyModal);
  $("#leave-filter", root).addEventListener("change", ev => { state.status = ev.target.value; paint(); });
  $("#leave-search", root).addEventListener("input", ev => { state.term = ev.target.value.trim().toLowerCase(); paint(); });

  $("#leave-rows", root).addEventListener("click", ev => {
    const decide = ev.target.closest("button[data-leave]");
    const cancel = ev.target.closest("button[data-cancel]");
    if (decide && admin) {
      const l = db.leaves.find(x => x.id === decide.dataset.id);
      if (!l || l.status !== "Pending") return;
      l.status = "Approved"; l.decidedBy = user.username; l.decidedOn = todayISO();
      save("leaves");
      logActivity(`Leave ${l.id} for ${l.employee} was ${l.status.toLowerCase()}`, "Leave");
      toast(`Leave ${l.id} ${l.status.toLowerCase()}.`);
      paint();
    }
    if (cancel) {
      const l = db.leaves.find(x => x.id === cancel.dataset.cancel);
      if (!l || l.status !== "Pending" || l.employeeId !== user.employeeId) return;
      l.status = "Cancelled";
      save("leaves");
      logActivity(`Leave ${l.id} for ${l.employee} was cancelled`, "Leave");
      toast(`Leave ${l.id} cancelled.`);
      paint();
    }
  });

  paint();
}

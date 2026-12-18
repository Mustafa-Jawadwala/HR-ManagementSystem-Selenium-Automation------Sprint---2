import { db } from "../store.js";
import { heading, stat } from "../ui.js";
import { esc, todayISO, timeAgo } from "../utils.js";
import { isAdmin } from "../auth.js";
import { leaveBalance } from "../services.js";

const QUICK_LINKS = [
  { href: "#/pim/viewPimModule", icon: "♙", title: "Employee Management", sub: "View and manage employees" },
  { href: "#/leave/viewLeaveList", icon: "◷", title: "Leave Management", sub: "Review and apply for leave" },
  { href: "#/admin/viewSystemUsers", icon: "⚙", title: "Administration", sub: "System user overview", adminOnly: true },
  { href: "#/recruitment/viewCandidates", icon: "♧", title: "Recruitment", sub: "Track candidates", adminOnly: true },
];

export function render(root, { user }) {
  const admin = isAdmin(user);
  const today = todayISO();
  const onLeave = db.leaves.filter(l => l.status === "Approved" && l.from <= today && today <= l.to).length;
  const mine = db.leaves.filter(l => l.employeeId === user.employeeId);
  const annual = leaveBalance(user.employeeId).find(b => b.type === "Annual Leave");

  const cards = admin
    ? [
        stat("Total Employees", db.employees.filter(e => e.status === "Active").length, "People in your organisation", "♙"),
        stat("On Leave Today", onLeave, "Approved leave requests", "◷"),
        stat("Open Vacancies", db.vacancies.filter(v => v.status === "Open").length, "Active recruitment records", "♧"),
        stat("Pending Requests", db.leaves.filter(l => l.status === "Pending").length, "Awaiting your review", "⌛"),
      ]
    : [
        stat("Total Employees", db.employees.length, "People in your organisation", "♙"),
        stat("On Leave Today", onLeave, "Approved leave requests", "◷"),
        stat("My Pending Requests", mine.filter(l => l.status === "Pending").length, "Awaiting approval", "⌛"),
        stat("Annual Leave Left", annual ? annual.available : 0, "Days available", "✓"),
      ];

  const byDept = {};
  db.employees.filter(e => e.status === "Active").forEach(e => { byDept[e.department] = (byDept[e.department] || 0) + 1; });
  const deptRows = Object.entries(byDept).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...deptRows.map(r => r[1]));

  root.innerHTML = `
    ${heading("Dashboard", "Here is what's happening across your organisation today.")}
    <section class="stats-grid">${cards.join("")}</section>
    <section class="dashboard-grid">
      <article class="panel"><h2 class="panel-title">Quick Launch</h2><div class="quick-grid">
        ${QUICK_LINKS.filter(q => admin || !q.adminOnly).map(q => `<a class="quick-link" href="${q.href}"><span class="quick-icon">${q.icon}</span><span><b>${q.title}</b><small>${q.sub}</small></span></a>`).join("")}
      </div></article>
      <article class="panel"><h2 class="panel-title">Recent Activity</h2><div class="activity-list" id="activity-list">
        ${db.activity.slice(0, 6).map(a => `<div class="activity-item"><i class="activity-dot"></i><div>${esc(a.message)}<small>${esc(a.module)} · ${timeAgo(a.at)}</small></div></div>`).join("") || '<div class="empty-state">No recent activity.</div>'}
      </div></article>
    </section>
    <section class="panel" style="margin-top:17px"><h2 class="panel-title">Active Employees by Department</h2>
      <div class="bar-list" id="dept-chart">
        ${deptRows.map(([name, n]) => `<div class="bar-row"><span>${esc(name)}</span><div class="bar-track"><div class="bar-fill" style="width:${(n / max) * 100}%"></div></div><b>${n}</b></div>`).join("") || '<div class="empty-state">No active employees.</div>'}
      </div>
    </section>`;
}

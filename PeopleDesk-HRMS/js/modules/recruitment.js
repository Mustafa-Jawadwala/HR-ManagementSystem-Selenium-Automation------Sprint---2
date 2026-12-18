import { db, save, nextId, logActivity } from "../store.js";
import { heading, stat, badge, emptyRow, options, openModal, toast } from "../ui.js";
import { $, esc, todayISO, isEmail } from "../utils.js";
import { DEPARTMENTS, STAGES } from "../config.js";

const ALL_STAGES = [...STAGES, "Rejected"];
const vacancyTitle = id => db.vacancies.find(v => v.id === id)?.title || "—";

export function render(root) {
  const state = { tab: "candidates", term: "", stage: "" };

  root.innerHTML = `
    ${heading("Recruitment", "Track candidates and their progress through hiring.",
      '<button class="primary-btn small-btn" id="add-candidate">＋ Add Candidate</button><button class="secondary-btn" id="add-vacancy">＋ Add Vacancy</button>')}
    <section class="stats-grid" id="rec-stats"></section>
    <div class="tabs" role="tablist">
      <button class="tab-btn" id="tab-candidates" data-tab="candidates" role="tab">Candidates</button>
      <button class="tab-btn" id="tab-vacancies" data-tab="vacancies" role="tab">Vacancies</button>
    </div>
    <section class="table-card" id="rec-table"></section>`;

  function paintStats() {
    const c = db.candidates;
    $("#rec-stats", root).innerHTML = [
      stat("Candidates", c.length, "Candidate records", "♧"),
      stat("Interview", c.filter(x => x.stage === "Interview").length, "At interview stage", "▤"),
      stat("Shortlisted", c.filter(x => x.stage === "Shortlisted").length, "Shortlisted candidates", "✓"),
      stat("Vacancies", db.vacancies.filter(v => v.status === "Open").length, "Open positions", "＋"),
    ].join("");
  }

  const nextStage = c => STAGES[STAGES.indexOf(c.stage) + 1];

  function mountCandidates() {
    $("#rec-table", root).innerHTML = `
      <div class="table-toolbar"><h2>Candidate Records</h2><div class="toolbar-filters">
        <select id="candidate-stage-filter" class="filter-select" aria-label="Filter by stage"><option value="">All stages</option>${options(ALL_STAGES, state.stage)}</select>
        <div class="toolbar-search"><input id="candidate-search" type="search" placeholder="Search candidates" value="${esc(state.term)}" aria-label="Search candidates"></div></div></div>
      <table class="data-table"><thead><tr><th>CANDIDATE ID</th><th>CANDIDATE NAME</th><th>VACANCY</th><th>STAGE</th><th>ACTIONS</th></tr></thead><tbody id="candidate-rows"></tbody></table>`;
    $("#candidate-search", root).addEventListener("input", ev => { state.term = ev.target.value.trim().toLowerCase(); paintCandidateRows(); });
    $("#candidate-stage-filter", root).addEventListener("change", ev => { state.stage = ev.target.value; paintCandidateRows(); });
  }

  function paintCandidateRows() {
    const rows = db.candidates.filter(c =>
      (!state.stage || c.stage === state.stage) &&
      `${c.id} ${c.name} ${c.email} ${vacancyTitle(c.vacancyId)} ${c.stage}`.toLowerCase().includes(state.term));
    $("#candidate-rows", root).innerHTML = rows.length ? rows.map(c => `<tr><td>${c.id}</td><td><b>${esc(c.name)}</b></td><td>${esc(vacancyTitle(c.vacancyId))}</td><td>${badge(c.stage)}</td>
        <td><div class="table-actions">
          ${nextStage(c) ? `<button class="text-btn" data-action="advance" data-id="${c.id}">Move to ${nextStage(c)}</button>` : ""}
          ${c.stage !== "Rejected" && c.stage !== "Hired" ? `<button class="text-btn danger" data-action="reject" data-id="${c.id}">Reject</button>` : ""}
          <button class="text-btn" data-action="edit" data-id="${c.id}">Edit</button>
          <button class="text-btn danger" data-action="delete" data-id="${c.id}">Delete</button></div></td></tr>`).join("") : emptyRow(5, "No candidates found.");
  }

  function paintVacancies() {
    const rows = db.vacancies;
    $("#rec-table", root).innerHTML = `
      <div class="table-toolbar"><h2>Job Vacancies</h2></div>
      <table class="data-table"><thead><tr><th>VACANCY ID</th><th>JOB TITLE</th><th>DEPARTMENT</th><th>OPENINGS</th><th>CANDIDATES</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody id="vacancy-rows">
      ${rows.length ? rows.map(v => `<tr><td>${v.id}</td><td><b>${esc(v.title)}</b></td><td>${esc(v.department)}</td><td>${v.openings}</td><td>${db.candidates.filter(c => c.vacancyId === v.id).length}</td><td>${badge(v.status)}</td>
        <td><div class="table-actions"><button class="text-btn" data-vacancy="edit" data-id="${v.id}">Edit</button>
        <button class="text-btn" data-vacancy="toggle" data-id="${v.id}">${v.status === "Open" ? "Close" : "Reopen"}</button>
        <button class="text-btn danger" data-vacancy="delete" data-id="${v.id}">Delete</button></div></td></tr>`).join("") : emptyRow(7, "No vacancies found.")}
      </tbody></table>`;
  }

  function paint() {
    paintStats();
    $("#tab-candidates", root).classList.toggle("active", state.tab === "candidates");
    $("#tab-vacancies", root).classList.toggle("active", state.tab === "vacancies");
    $("#add-candidate", root).classList.toggle("hidden", state.tab !== "candidates");
    $("#add-vacancy", root).classList.toggle("hidden", state.tab !== "vacancies");
    if (state.tab === "vacancies") paintVacancies();
    else if ($("#candidate-rows", root)) paintCandidateRows();
    else { mountCandidates(); paintCandidateRows(); }
  }

  // ---- candidates -------------------------------------------------------
  function openCandidateModal(candidate = null) {
    const c = candidate || {};
    const vacancies = db.vacancies.filter(v => v.status === "Open" || v.id === c.vacancyId);
    if (!vacancies.length) return toast("Create an open vacancy first.", "error");
    openModal({
      modalId: "candidate-modal", formId: "candidate-form", title: candidate ? "Edit Candidate" : "Add Candidate",
      body: `<div class="form-grid">
        <div class="field"><label for="candidate-name">Full Name</label><input id="candidate-name" name="name" required value="${esc(c.name)}"></div>
        <div class="field"><label for="candidate-email">Email</label><input id="candidate-email" name="email" type="email" required value="${esc(c.email)}"></div>
        <div class="field"><label for="candidate-vacancy">Vacancy</label><select id="candidate-vacancy" name="vacancyId">${vacancies.map(v => `<option value="${v.id}" ${v.id === c.vacancyId ? "selected" : ""}>${esc(v.title)}</option>`).join("")}</select></div>
        <div class="field"><label for="candidate-stage">Stage</label><select id="candidate-stage" name="stage" ${candidate?.stage === "Hired" ? "disabled" : ""}>${options(candidate?.stage === "Hired" ? ["Hired"] : ALL_STAGES.filter(s => s !== "Hired"), c.stage || "Applied")}</select></div>
      </div>`,
      onSubmit: fd => {
        const name = String(fd.get("name")).trim(), email = String(fd.get("email")).trim();
        if (!name) return "Candidate name is required.";
        if (!isEmail(email)) return "Enter a valid email address.";
        // if (db.candidates.some(x => x.id !== c.id && x.vacancyId === fd.get("vacancyId") && x.email.toLowerCase() === email.toLowerCase())) return "This candidate has already applied for that vacancy.";
        const values = { name, email, vacancyId: fd.get("vacancyId"), stage: candidate?.stage === "Hired" ? "Hired" : fd.get("stage") };
        if (candidate) { Object.assign(candidate, values); logActivity(`Candidate ${name} (${c.id}) was updated`, "Recruitment"); toast(`${name} updated.`); }
        else {
          const record = { id: nextId("RC", db.candidates, 3001), appliedOn: todayISO(), ...values };
          db.candidates.push(record);
          logActivity(`Candidate ${name} applied for ${vacancyTitle(record.vacancyId)}`, "Recruitment");
          toast(`${name} added.`);
        }
        save("candidates"); paint();
      },
    });
  }

  function hire(candidate) {
    const vacancy = db.vacancies.find(v => v.id === candidate.vacancyId);
    if (!confirm(`Hire ${candidate.name}? An employee record will be created.`)) return;
    const [firstName, ...rest] = candidate.name.split(/\s+/);
    const lastName = rest.join(" ") || "-";
    const employee = {
      id: nextId("PD", db.employees, 1001), firstName, lastName, name: candidate.name, jobTitle: vacancy?.title || "New Hire",
      department: vacancy?.department || "Unassigned", employmentType: "Full-time", joinDate: todayISO(), email: candidate.email, phone: "", status: "Active",
    };
    db.employees.push(employee);
    candidate.stage = "Hired"; candidate.employeeId = employee.id;
    if (vacancy && db.candidates.filter(c => c.vacancyId === vacancy.id && c.stage === "Hired").length >= vacancy.openings) vacancy.status = "Closed";
    save("employees"); save("candidates"); save("vacancies");
    logActivity(`${candidate.name} was hired as ${employee.jobTitle} (${employee.id})`, "Recruitment");
    toast(`${candidate.name} hired — employee ${employee.id} created.`);
  }

  // ---- vacancies --------------------------------------------------------
  function openVacancyModal(vacancy = null) {
    const v = vacancy || {};
    openModal({
      modalId: "vacancy-modal", formId: "vacancy-form", title: vacancy ? "Edit Vacancy" : "Add Vacancy",
      body: `<div class="form-grid">
        <div class="field full"><label for="vacancy-title">Job Title</label><input id="vacancy-title" name="title" required value="${esc(v.title)}"></div>
        <div class="field"><label for="vacancy-department">Department</label><select id="vacancy-department" name="department">${options(DEPARTMENTS, v.department)}</select></div>
        <div class="field"><label for="vacancy-openings">Openings</label><input id="vacancy-openings" name="openings" type="number" min="1" max="50" required value="${v.openings || 1}"></div>
      </div>`,
      onSubmit: fd => {
        const title = String(fd.get("title")).trim(), openings = parseInt(fd.get("openings"), 10);
        if (!title) return "Job title is required.";
        if (!Number.isInteger(openings) || openings < 1) return "Openings must be at least 1.";
        if (db.vacancies.some(x => x.id !== v.id && x.title.toLowerCase() === title.toLowerCase() && x.status === "Open")) return "An open vacancy with this title already exists.";
        const values = { title, department: fd.get("department"), openings };
        if (vacancy) { Object.assign(vacancy, values); logActivity(`Vacancy ${title} (${v.id}) was updated`, "Recruitment"); toast(`${title} updated.`); }
        else { db.vacancies.push({ id: nextId("VC", db.vacancies, 4001), status: "Open", ...values }); logActivity(`Vacancy ${title} was opened`, "Recruitment"); toast(`${title} vacancy created.`); }
        save("vacancies"); paint();
      },
    });
  }

  // ---- events -----------------------------------------------------------
  $("#add-candidate", root).addEventListener("click", () => openCandidateModal());
  $("#add-vacancy", root).addEventListener("click", () => openVacancyModal());
  root.addEventListener("click", ev => {
    const tab = ev.target.closest("[data-tab]");
    if (tab) { state.tab = tab.dataset.tab; state.term = ""; state.stage = ""; $("#rec-table", root).innerHTML = ""; return paint(); }

    const cb = ev.target.closest("button[data-action]");
    if (cb) {
      const c = db.candidates.find(x => x.id === cb.dataset.id);
      if (!c) return;
      if (cb.dataset.action === "edit") return openCandidateModal(c);
      if (cb.dataset.action === "reject") { c.stage = "Rejected"; logActivity(`Candidate ${c.name} was rejected`, "Recruitment"); toast(`${c.name} rejected.`); }
      if (cb.dataset.action === "advance") {
        const next = STAGES[STAGES.indexOf(c.stage) + 1];
        if (next === "Hired") { hire(c); } else { c.stage = next; logActivity(`Candidate ${c.name} moved to ${next}`, "Recruitment"); toast(`${c.name} moved to ${next}.`); }
      }
      if (cb.dataset.action === "delete") {
        if (!confirm(`Delete candidate ${c.name}?`)) return;
        db.candidates = db.candidates.filter(x => x.id !== c.id);
        logActivity(`Candidate ${c.name} was deleted`, "Recruitment"); toast(`${c.name} deleted.`);
      }
      save("candidates"); return paint();
    }

    const vb = ev.target.closest("button[data-vacancy]");
    if (vb) {
      const v = db.vacancies.find(x => x.id === vb.dataset.id);
      if (!v) return;
      if (vb.dataset.vacancy === "edit") return openVacancyModal(v);
      if (vb.dataset.vacancy === "toggle") { v.status = v.status === "Open" ? "Closed" : "Open"; logActivity(`Vacancy ${v.title} was ${v.status === "Open" ? "reopened" : "closed"}`, "Recruitment"); toast(`${v.title} ${v.status === "Open" ? "reopened" : "closed"}.`); }
      if (vb.dataset.vacancy === "delete") {
        if (db.candidates.some(c => c.vacancyId === v.id)) return toast("Remove this vacancy's candidates before deleting it.", "error");
        if (!confirm(`Delete vacancy ${v.title}?`)) return;
        db.vacancies = db.vacancies.filter(x => x.id !== v.id);
        logActivity(`Vacancy ${v.title} was deleted`, "Recruitment"); toast(`${v.title} deleted.`);
      }
      save("vacancies"); paint();
    }
  });

  paint();
}

// App shell: login, routing, role guards, profile menu.
import { $, $$, esc } from "./utils.js";
import { currentUser, login, logout, isAdmin, employeeOf, changePassword } from "./auth.js";
import { resetAll } from "./store.js";
import { openModal, toast } from "./ui.js";
import * as dashboard from "./modules/dashboard.js";
import * as pim from "./modules/pim.js";
import * as leave from "./modules/leave.js";
import * as admin from "./modules/admin.js";
import * as recruitment from "./modules/recruitment.js";

const ROUTES = {
  dashboard: { label: "Dashboard", module: dashboard },
  pim: { label: "PIM", module: pim },
  leave: { label: "Leave", module: leave },
  admin: { label: "Admin", module: admin, adminOnly: true },
  recruitment: { label: "Recruitment", module: recruitment, adminOnly: true },
};

const loginView = $("#login-view"), appView = $("#app-view"), pageContent = $("#page-content");
const loginForm = $("#login-form"), loginError = $("#login-error");

function showLogin() {
  appView.classList.add("hidden");
  loginView.classList.remove("hidden");
  loginForm.reset();
  loginError.textContent = "";
  history.replaceState(null, "", location.pathname + location.search);
}

function renderRoute() {
  const user = currentUser();
  if (!user) return showLogin(); // protected routes redirect to login

  loginView.classList.add("hidden");
  appView.classList.remove("hidden");
  $("#profile-name").textContent = user.username;
  $("#profile-avatar").textContent = user.username[0].toUpperCase();
  $$("[data-admin-only]").forEach(el => el.classList.toggle("hidden", !isAdmin(user)));

  let key = (location.hash || "#/dashboard").split("/")[1] || "dashboard";
  if (!ROUTES[key]) key = "dashboard";
  if (ROUTES[key].adminOnly && !isAdmin(user)) {
    toast("You do not have permission to access that page.", "error");
    history.replaceState(null, "", "#/dashboard");
    key = "dashboard";
  }

  $$(".nav-link[data-route]").forEach(link => link.classList.toggle("active", link.dataset.route === key));
  $("#breadcrumb-current").textContent = ROUTES[key].label;
  $("#sidebar").classList.remove("open");
  $("#profile-menu").classList.add("hidden");
  document.querySelector(".modal-backdrop")?.remove();

  const root = document.createElement("div"); // fresh root per render => no stacked listeners
  pageContent.replaceChildren(root);
  try {
    ROUTES[key].module.render(root, { user });
  } catch (err) {
    console.error(err);
    root.innerHTML = '<div class="panel"><div class="empty-state">Something went wrong while loading this page.</div></div>';
  }
}

loginForm.addEventListener("submit", event => {
  event.preventDefault();
  const result = login($("#username").value.trim(), $("#password").value);
  if (result.error) { loginError.textContent = result.error; return; }
  if (!location.hash) location.hash = "/dashboard";
  renderRoute();
});

function doLogout() { logout(); showLogin(); }
$("#sidebar-logout").addEventListener("click", doLogout);
$("#profile-logout").addEventListener("click", doLogout);
$("#menu-toggle").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
$("#profile-button").addEventListener("click", e => { e.stopPropagation(); $("#profile-menu").classList.toggle("hidden"); });
document.addEventListener("click", () => $("#profile-menu").classList.add("hidden"));

$("#reset-data").addEventListener("click", () => {
  if (!confirm("Reset all demo data to its original state? You will be signed out.")) return;
  resetAll();
  history.replaceState(null, "", location.pathname);
  location.reload();
});

$("#profile-view").addEventListener("click", () => {
  const user = currentUser(), emp = employeeOf(user);
  const row = (k, v) => `<dt>${k}</dt><dd>${esc(v || "—")}</dd>`;
  $("#profile-menu").classList.add("hidden");
  openModal({
    modalId: "profile-modal", formId: "profile-form", title: "My Profile", submitText: "Update Password",
    body: `<dl class="detail-list">${row("Username", user.username)}${row("Role", user.role)}${row("Employee", emp?.name)}${row("Job Title", emp?.jobTitle)}${row("Department", emp?.department)}${row("Email", emp?.email)}</dl>
      <h3 class="panel-title" style="margin:22px 0 12px">Change Password</h3>
      <div class="form-grid">
        <div class="field full"><label for="profile-current-password">Current Password</label><input id="profile-current-password" name="current" type="password" required autocomplete="current-password"></div>
        <div class="field"><label for="profile-new-password">New Password</label><input id="profile-new-password" name="next" type="password" required autocomplete="new-password"></div>
        <div class="field"><label for="profile-confirm-password">Confirm Password</label><input id="profile-confirm-password" name="confirm" type="password" required autocomplete="new-password"></div>
      </div>`,
    onSubmit: fd => {
      const error = changePassword(user, fd.get("current"), fd.get("next"), fd.get("confirm"));
      if (error) return error;
      toast("Password updated successfully.");
    },
  });
});

window.addEventListener("hashchange", renderRoute);
renderRoute();

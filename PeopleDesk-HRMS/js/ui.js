import { esc, $ } from "./utils.js";

export const heading = (title, subtitle, action = "") => `
  <div class="page-heading">
    <div><h1>${title}</h1><p>${subtitle}</p></div>
    ${action ? `<div class="heading-actions">${action}</div>` : ""}
  </div>`;

export const stat = (label, number, foot, icon) => `
  <article class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div>
  <div class="stat-number">${number}</div><div class="stat-foot">${foot}</div></article>`;

const STATUS_CLASS = {
  Approved: "", Active: "", Enabled: "", Hired: "", Open: "",
  Rejected: "rejected",
  Inactive: "off", Disabled: "off", Closed: "off", Cancelled: "off",
};
export const badge = status => `<span class="status ${STATUS_CLASS[status] ?? "pending"}">${esc(status)}</span>`;
export const emptyRow = (cols, message) => `<tr><td colspan="${cols}"><div class="empty-state">${message}</div></td></tr>`;
export const options = (list, selected) => list.map(v => `<option ${v === selected ? "selected" : ""}>${esc(v)}</option>`).join("");

export function toast(message, type = "success") {
  const root = $("#toast-root");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.setAttribute("role", "status");
  el.textContent = message;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

/**
 * Opens a modal form. `onSubmit(formData, form)` may return an error string to keep the modal open.
 * Element ids (modal-x, cancel-modal, modal-save, modal-error) are stable for Selenium.
 */
export function openModal({ modalId, formId, title, body, submitText = "Save", showSubmit = true, cancelText = "Cancel", onSubmit }) {
  document.querySelector(".modal-backdrop")?.remove();
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.id = modalId;
  backdrop.innerHTML = `<form class="modal" id="${formId}">
    <div class="modal-head"><h2>${esc(title)}</h2><button type="button" class="modal-close" id="modal-x" aria-label="Close">×</button></div>
    <div class="modal-body">${body}<div id="modal-error" class="form-error" role="alert"></div></div>
    <div class="modal-actions"><button type="button" class="secondary-btn" id="cancel-modal">${cancelText}</button>${showSubmit ? `<button type="submit" class="primary-btn small-btn" id="modal-save">${submitText}</button>` : ""}</div>
  </form>`;
  document.body.appendChild(backdrop);

  const onKey = e => { if (e.key === "Escape") close(); };
  function close() { document.removeEventListener("keydown", onKey); backdrop.remove(); }
  document.addEventListener("keydown", onKey);

  $("#modal-x", backdrop).addEventListener("click", close);
  $("#cancel-modal", backdrop).addEventListener("click", close);
  backdrop.addEventListener("mousedown", e => { if (e.target === backdrop) close(); });
  $(`#${formId}`, backdrop).addEventListener("submit", event => {
    event.preventDefault();
    const error = onSubmit?.(new FormData(event.currentTarget), event.currentTarget);
    if (typeof error === "string") $("#modal-error", backdrop).textContent = error;
    else close();
  });
  $("input:not([type=hidden]), select, textarea", backdrop)?.focus();
  return { close, backdrop };
}

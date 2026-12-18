# PeopleDesk HRMS – Local Selenium Test Application

A working, OrangeHRM-inspired HR management app built with HTML, CSS and vanilla JavaScript (ES modules). It is the local **application under test** for a Java + Selenium WebDriver + TestNG project.

> Original practice application – not the OrangeHRM product and not affiliated with it.

## Project structure

```
PeopleDesk-HRMS/
├── index.html               # page shell (login view + app layout)
├── css/
│   ├── base.css             # tokens, resets
│   ├── login.css            # login screen
│   ├── app.css              # sidebar, topbar, tables, modals
│   ├── components.css       # filters, tabs, toasts, balance cards
│   └── responsive.css       # breakpoints
└── js/
    ├── main.js              # routing, role guards, profile menu
    ├── config.js            # departments, leave types, stages, storage keys
    ├── store.js             # localStorage-backed data layer + activity log
    ├── auth.js              # login / logout / change password / roles
    ├── services.js          # leave balance + overlap rules
    ├── ui.js                # modal, toast, badges, table helpers
    ├── utils.js             # dates, escaping, validation helpers
    ├── data/seed.js         # demo data
    └── modules/
        ├── dashboard.js
        ├── pim.js
        ├── leave.js
        ├── admin.js
        └── recruitment.js
```

## Run locally

ES modules do not load from `file://`, so serve the folder over HTTP:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/` in Chrome. (VS Code Live Server also works.)

## Demo accounts

| Username | Password | Role | Notes |
|---|---|---|---|
| `Admin` | `admin123` | Administrator | Full access |
| `john.smith` | `john123` | ESS (employee) | No Admin/Recruitment; PIM read-only; sees only own leave |
| `sara.taylor` | `sara123` | ESS | **Disabled** – login shows "account is disabled" |

## Features

- **Login/Logout** – validation, disabled accounts, protected routes redirect to login, role-based menus
- **Dashboard** – live stats, recent activity feed, employees-by-department chart
- **PIM** – search + department/status filters; add, view, edit, delete; email/phone validation, unique email, auto-incrementing IDs; employees linked to a system user cannot be deleted
- **Leave** – apply for leave (working-day calculation, balance check, overlap check), approve/reject (admin), cancel own pending request, status filter, search, per-type balances
- **Admin** – add/edit users, enable/disable, reset password, delete; role/status filters; cannot disable/delete yourself or the last administrator
- **Recruitment** – Candidates and Vacancies tabs; add/edit candidates, move through stages, reject, delete; hiring a candidate **creates an employee record** and auto-closes a filled vacancy
- **My Profile** – view details and change password
- Everything persists in `localStorage`; **Reset Demo Data** is in the profile menu

## Stable locators

| Element | Locator |
|---|---|
| Username / Password | `By.name("username")` / `By.name("password")` |
| Login form / button | `By.id("login-form")` / `By.cssSelector("button[type='submit']")` |
| Login error | `By.id("login-error")` |
| Menu items | `By.cssSelector("a[data-route='pim']")`, `a[href*='pim/viewPimModule']` |
| Logout | `By.id("sidebar-logout")` / `By.id("profile-logout")` |
| Profile menu | `#profile-button`, `#profile-view`, `#reset-data` |
| Toast messages | `By.cssSelector(".toast")` |
| Modal | `#modal-x`, `#cancel-modal`, `#modal-save`, `#modal-error` |
| **PIM** | `#add-employee`, `#employee-search`, `#employee-dept-filter`, `#employee-status-filter`, `#employee-rows`; form: `#first-name #last-name #job-title #employee-status #employee-email #employee-phone #employee-department #employee-type #employee-join-date`; row buttons `button[data-action='edit'|'view'|'delete'][data-id='PD-1001']` |
| **Leave** | `#apply-leave`, `#leave-filter`, `#leave-search`, `#leave-rows`; form: `#leave-employee #leave-type #leave-from #leave-to #leave-reason`; row buttons `button[data-leave='Approved'|'Rejected'][data-id]`, `button[data-cancel]` |
| **Admin** | `#add-user`, `#admin-search`, `#admin-role-filter`, `#admin-status-filter`, `#admin-rows`; form: `#user-username #user-employee #user-role #user-status #user-password #user-password-confirm`; row buttons `button[data-action='edit'|'toggle'|'delete'][data-user]` |
| **Recruitment** | `#tab-candidates`, `#tab-vacancies`, `#add-candidate`, `#add-vacancy`, `#candidate-search`, `#candidate-stage-filter`, `#candidate-rows`, `#vacancy-rows`; candidate form: `#candidate-name #candidate-email #candidate-vacancy #candidate-stage`; vacancy form: `#vacancy-title #vacancy-department #vacancy-openings`; row buttons `button[data-action='advance'|'reject'|'edit'|'delete'][data-id]`, `button[data-vacancy='edit'|'toggle'|'delete']` |

Delete actions use a native `confirm()` dialog, so tests can practise `driver.switchTo().alert()`.

## Notes for existing tests

- PIM table gained a **DEPARTMENT** column (after Job Title); Leave table gained a **DAYS** column (after TO). Index-based cell locators need a +1 shift after those columns.
- Leave's `#leave-filter` is now a `<select>` (it was a button).
- The extra employee form fields (email, phone, department, type, join date) are optional, so the original 4-field "add employee" flow still works.

## Suggested test scenarios

1. Valid / invalid / empty / disabled-account login; logout; protected-route redirect
2. ESS login hides Admin/Recruitment and blocks `#/admin/...`
3. PIM: search, filters, add (valid + invalid email + duplicate email), view, edit, delete, delete-blocked for linked user
4. Leave: apply, overlapping dates rejected, insufficient balance, approve, reject, cancel, filter
5. Admin: create user, duplicate username, password mismatch, disable/enable, cannot delete self
6. Recruitment: add candidate, advance through stages, hire → employee appears in PIM, vacancy auto-closes
7. Change password then log in with the new one
8. Reset Demo Data restores the seed

## Limitations

Front-end only: no server, real authentication or security. Passwords are stored in plain text in `localStorage` for demo purposes.

// Central place for constants used across modules.
export const DEPARTMENTS = ["Human Resources", "Engineering", "Finance", "Marketing", "Sales", "Operations"];
export const EMPLOYMENT_TYPES = ["Full-time", "Part-time", "Contract"];
export const LEAVE_TYPES = { "Annual Leave": 20, "Sick Leave": 10, "Casual Leave": 7 }; // yearly entitlement in days
export const STAGES = ["Applied", "Shortlisted", "Interview", "Offered", "Hired"]; // "Rejected" is a terminal side-state
export const ROLES = ["Administrator", "ESS"];
export const STORAGE_KEYS = {
  employees: "peopledesk-employees",
  leaves: "peopledesk-leaves",
  users: "peopledesk-users",
  vacancies: "peopledesk-vacancies",
  candidates: "peopledesk-candidates",
  activity: "peopledesk-activity",
};
export const SESSION_AUTH = "peopledesk-auth";
export const SESSION_USER = "peopledesk-user";

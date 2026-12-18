// Demo data used on first load (and after "Reset Demo Data").
import { addDays, todayISO, businessDays } from "../utils.js";

const emp = (id, first, last, jobTitle, department, employmentType, joinDate, phone = "", status = "Active") => ({
  id, firstName: first, lastName: last, name: `${first} ${last}`, jobTitle, department, employmentType, joinDate,
  email: `${first}.${last}@peopledesk.test`.toLowerCase(), phone, status,
});

export function buildSeed() {
  const today = todayISO();
  const days = (from, to) => Math.max(1, businessDays(from, to));
  const leave = (id, employeeId, employee, type, from, to, status, reason, createdOn) => ({
    id, employeeId, employee, type, from, to, days: days(from, to), reason, status, createdOn,
    decidedBy: status === "Pending" ? null : "Admin", decidedOn: status === "Pending" ? null : createdOn,
  });

  return {
    employees: [
      emp("PD-1001", "Linda", "Anderson", "HR Manager", "Human Resources", "Full-time", "2021-03-15", "+1 555 0101"),
      emp("PD-1002", "John", "Smith", "Software Engineer", "Engineering", "Full-time", "2022-06-01", "+1 555 0102"),
      emp("PD-1003", "Sara", "Taylor", "QA Analyst", "Engineering", "Full-time", "2023-01-09", "+1 555 0103"),
      emp("PD-1004", "Michael", "Brown", "Finance Manager", "Finance", "Full-time", "2020-09-21", "+1 555 0104"),
      emp("PD-1005", "Emily", "Davis", "Marketing Executive", "Marketing", "Part-time", "2023-08-14", "+1 555 0105"),
      emp("PD-1006", "David", "Wilson", "DevOps Engineer", "Engineering", "Contract", "2024-02-05", "+1 555 0106"),
      emp("PD-1007", "Priya", "Sharma", "Payroll Specialist", "Finance", "Full-time", "2022-11-28", "+1 555 0107"),
      emp("PD-1008", "Robert", "Johnson", "Sales Lead", "Sales", "Full-time", "2019-05-13", "+1 555 0108", "Inactive"),
    ],
    leaves: [
      leave("LV-2001", "PD-1001", "Linda Anderson", "Annual Leave", "2026-12-22", "2026-12-24", "Pending", "Year-end family trip", "2026-12-01"),
      leave("LV-2002", "PD-1002", "John Smith", "Sick Leave", "2026-12-10", "2026-12-10", "Approved", "Fever", "2026-12-10"),
      leave("LV-2003", "PD-1003", "Sara Taylor", "Casual Leave", today, today, "Approved", "Personal errand", today),
      leave("LV-2004", "PD-1004", "Michael Brown", "Annual Leave", addDays(today, 30), addDays(today, 34), "Pending", "Vacation", today),
      leave("LV-2005", "PD-1006", "David Wilson", "Sick Leave", addDays(today, -20), addDays(today, -19), "Rejected", "Medical appointment", addDays(today, -21)),
    ],
    users: [
      { username: "Admin", password: "admin123", role: "Administrator", employeeId: "PD-1001", status: "Enabled" },
      { username: "john.smith", password: "john123", role: "ESS", employeeId: "PD-1002", status: "Enabled" },
      { username: "sara.taylor", password: "sara123", role: "ESS", employeeId: "PD-1003", status: "Disabled" },
    ],
    vacancies: [
      { id: "VC-4001", title: "QA Engineer", department: "Engineering", openings: 1, status: "Open" },
      { id: "VC-4002", title: "Frontend Developer", department: "Engineering", openings: 2, status: "Open" },
      { id: "VC-4003", title: "Accountant", department: "Finance", openings: 1, status: "Closed" },
    ],
    candidates: [
      { id: "RC-3001", name: "Alex Morgan", email: "alex.morgan@mail.test", vacancyId: "VC-4001", stage: "Interview", appliedOn: addDays(today, -9) },
      { id: "RC-3002", name: "Jamie Lee", email: "jamie.lee@mail.test", vacancyId: "VC-4002", stage: "Shortlisted", appliedOn: addDays(today, -6) },
      { id: "RC-3003", name: "Nina Patel", email: "nina.patel@mail.test", vacancyId: "VC-4001", stage: "Applied", appliedOn: addDays(today, -2) },
      { id: "RC-3004", name: "Omar Khan", email: "omar.khan@mail.test", vacancyId: "VC-4002", stage: "Rejected", appliedOn: addDays(today, -12) },
    ],
    activity: [
      { message: "Employee directory is ready for review.", module: "PIM", at: Date.now() - 3600e3 },
      { message: "Leave requests are awaiting approval.", module: "Leave", at: Date.now() - 7200e3 },
      { message: "Recruitment pipeline has been updated.", module: "Recruitment", at: Date.now() - 86400e3 },
    ],
  };
}

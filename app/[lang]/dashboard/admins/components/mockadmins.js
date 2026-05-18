export const MOCK_ADMINS = [
  {
    id: 1,
    name: "Ahmed ehab",
    email: "ahmed.ehab@company.com",
    mobile: "01012345678",
    email_confirm: true,
    mobile_confirm: true,
    pin_code: "4587",
    role: "super admin",
    status: 1,
    suspended: true,
    created_at: "2024-01-15T10:30:00Z",
    last_login: "2024-12-20T08:15:00Z",
  },
  {
    id: 2,
    name: "Sara Mohamed",
    email: "sara.mohamed@company.com",
    mobile: "01198765432",
    email_confirm: false,
    mobile_confirm: true,
    pin_code: "7741",
    role: "admin",
    status: 2,
    suspended: false,
    created_at: "2024-02-20T09:00:00Z",
    last_login: "2024-12-19T14:22:00Z",
  },
];

export const ROLE_OPTIONS = [
  { value: "super_admin", label: "Super Admin" },
  { value: "admin", label: "Admin" },
  { value: "moderator", label: "Moderator" },
];

export const ROLE_LABELS = {
  super_admin: "Super Admin",
  admin: "Admin",
  moderator: "Moderator",
};

export const ROLE_COLORS = {
  super_admin: "bg-purple-100 text-purple-700 border-purple-200",
  admin: "bg-blue-100 text-blue-700 border-blue-200",
  moderator: "bg-amber-100 text-amber-700 border-amber-200",
};
export const MOCK_ADMINS = [
  {
    id: 1,
    name: "Ahmed Hassan",
    email: "ahmed.hassan@company.com",
    role: "super_admin",
    status: 1,
    suspended: false,
    created_at: "2024-01-15T10:30:00Z",
    last_login: "2024-12-20T08:15:00Z",
  },
  {
    id: 2,
    name: "Sara Mohamed",
    email: "sara.mohamed@company.com",
    role: "admin",
    status: 1,
    created_at: "2024-02-20T09:00:00Z",
    suspended: false,
    last_login: "2024-12-19T14:22:00Z",
  },
  {
    id: 3,
    name: "Omar Khaled",
    email: "omar.khaled@company.com",
    role: "moderator",
    status: 0,
    created_at: "2024-03-10T11:00:00Z",
    suspended: false,
    last_login: "2024-11-30T10:00:00Z",
  },
  {
    id: 4,
    name: "Nour Ali",
    email: "nour.ali@company.com",
    suspended: false,
    role: "admin",
    status: 1,
    created_at: "2024-04-05T08:30:00Z",
    last_login: "2024-12-18T16:45:00Z",
  },
  {
    id: 5,
    name: "Youssef Ibrahim",
    email: "youssef.ibrahim@company.com",
    suspended: false,
    role: "moderator",
    status: 1,
    created_at: "2024-05-12T13:00:00Z",
    last_login: "2024-12-17T09:30:00Z",
  },
  {
    id: 6,
    name: "Mona Tarek",
    email: "mona.tarek@company.com",
    role: "admin",
    suspended: false,
    status: 0,
    created_at: "2024-06-01T10:00:00Z",
    last_login: "2024-10-15T11:00:00Z",
  },
  {
    id: 7,
    name: "Karim Sayed",
    email: "karim.sayed@company.com",
    role: "moderator",
    suspended: true,
    status: 1,
    created_at: "2024-07-20T14:00:00Z",
    last_login: "2024-12-20T07:00:00Z",
  },
  {
    id: 8,
    name: "Dina Mahmoud",
    email: "dina.mahmoud@company.com",
    role: "admin",
    suspended: false,
    status: 1,
    created_at: "2024-08-08T09:00:00Z",
    last_login: "2024-12-19T12:30:00Z",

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
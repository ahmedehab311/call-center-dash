export const frequencyOptions = [
  {
    id: "daily",
    title: "Daily",
    description: "Every day",
  },
  {
    id: "weekly",
    title: "Weekly",
    description: "Choose day & time",
  },
  {
    id: "monthly",
    title: "Monthly",
    description: "Choose day & time",
  },
  {
    id: "quarterly",
    title: "Quarterly",
    description: "Choose day & time",
  },
];

export const reportsMock = [
  {
    id: "orders",
    title: "Orders",
    description: "Customer order analytics",
    icon: "chart",
    items: [
      { id: "overview", title: "Overview", checked: true },
      { id: "summary", title: "Summary", checked: true },
      { id: "orders-by-time", title: "Orders By Time", checked: false },
      { id: "order-type-analysis", title: "Order Type Analysis", checked: false },
    ],
  },
  {
    id: "operations",
    title: "Operations",
    description: "Agents, delivery & sources",
    icon: "sliders",
    items: [
      { id: "agents", title: "Agents", checked: false },
      { id: "delivery", title: "Delivery", checked: false },
      { id: "sources", title: "Sources", checked: false },
    ],
  },
  {
    id: "cairo-downtown",
    title: "Cairo Downtown",
    description: "Branch performance",
    icon: "building",
    items: [
      { id: "sales", title: "Sales", checked: true },
      { id: "orders", title: "Orders", checked: true },
      { id: "customers", title: "Customers", checked: true },
      { id: "performance", title: "Performance", checked: true },
      { id: "refunds", title: "Refunds", checked: false },
    ],
  },
  {
    id: "alexandria-corniche",
    title: "Alexandria Corniche",
    description: "Branch performance",
    icon: "building",
    items: [
      { id: "sales", title: "Sales", checked: true },
      { id: "orders", title: "Orders", checked: true },
      { id: "customers", title: "Customers", checked: true },
      { id: "performance", title: "Performance", checked: true },
      { id: "refunds", title: "Refunds", checked: false },
    ],
  },
  {
    id: "giza-plaza",
    title: "Giza Plaza",
    description: "Branch performance",
    icon: "building",
    items: [
      { id: "sales", title: "Sales", checked: true },
      { id: "orders", title: "Orders", checked: true },
      { id: "customers", title: "Customers", checked: true },
      { id: "performance", title: "Performance", checked: true },
      { id: "refunds", title: "Refunds", checked: false },
    ],
  },
];

export const recipientsMock = [
  "ahmedehab",
  "ahmedehab4@gm.com",
  "ops@company.com",
  "reports@company.com",
];
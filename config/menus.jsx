import {
  DashBoard,
  Admin,
  Branch,
  CreateOrder,
  Mendeley,
  Cube,
  Restaurant,
  Menu,
  GiftCard, ComplaintIcon, SettingsIcon, ReportsIcon
} from "../components/icons/index";
const extraAllowedPaths = {
  callcenter: [
    "/dashboard/order/view/:id",
    "/dashboard/edit-order",
    // "/dashboard/orders",
    "/dashboard/complaints",
    "/dashboard/menus",
    "/dashboard/create-menu",
    "/dashboard/menu/:id/view",
    "/dashboard/menus/:id",
    "/dashboard/menu/:id",

    "/dashboard/sections",
    "/dashboard/create-section",
    "/dashboard/section/:id/view",
    // "/dashboard/section/:id",
    "/dashboard/sections/:id",

    "/dashboard/items",
    "/dashboard/create-item",
    "/dashboard/item/:id/view",
    "/dashboard/section/:id",
    "/dashboard/sizes/:id",
    "/dashboard/size/:id/view",
    "/dashboard/restaurants",
    "/dashboard/create-restaurant",
    "/dashboard/restaurant/:id/view",
    "/dashboard/restaurant/:id",
  ],
  restaurantManagement: [
    "/dashboard/restaurants",
    "/dashboard/create-restaurant",
    "/dashboard/restaurant/:id/view",
    "/dashboard/restaurant/:id",
  ],
  menuManagement: [
    "/dashboard/menus",
    "/dashboard/create-menu",
    "/dashboard/menu/:id/view",
    "/dashboard/menus/:id",
    "/dashboard/menu/:id",

    "/dashboard/sections",
    "/dashboard/create-section",
    "/dashboard/section/:id/view",
    // "/dashboard/section/:id",
    "/dashboard/sections/:id",

    "/dashboard/items",
    "/dashboard/create-item",
    "/dashboard/item/:id/view",
    "/dashboard/section/:id",
    "/dashboard/sizes/:id",
    "/dashboard/size/:id/view",
  ],
};
// const extraAllowedPaths = {
//   callcenter: [
//     "/en/dashboard/order/view/:id",
//     "/en/dashboard/edit-order",
//     "/en/dashboard/complaints",
//   ],
//   restaurantManagement: [
//     "/en/dashboard/restaurants",
//     "/en/dashboard/create-restaurant",
//     "/en/dashboard/restaurant/:id/view",
//     "/en/dashboard/restaurant/:id",
//   ],
//   menuManagement: [
//     "/en/dashboard/menus",
//     "/en/dashboard/create-menu",
//     "/en/dashboard/menu/:id/view",
//     "/en/dashboard/menus/:id",
//     "/en/dashboard/menu/:id",

//     "/en/dashboard/sections",
//     "/en/dashboard/create-section",
//     "/en/dashboard/section/:id/view",
//     // "/en/dashboard/section/:id",
//     "/en/dashboard/sections/:id",

//     "/en/dashboard/items",
//     "/en/dashboard/create-item",
//     "/en/dashboard/item/:id/view",
//     "/en/dashboard/section/:id",
//     "/en/dashboard/sizes/:id",
//     "/en/dashboard/size/:id/view",
//   ],
// };

const getLocalizedLinks = (language, userRoles = []) => {
  const config = {
    sidebarNav: {
      // classic: [
      //   {
      //     isHeader: true,
      //     title: "menu",
      //   },
      //   {
      //     title: "general",
      //     icon: DashBoard,
      //     href: `/${language}/dashboard`,
      //     isOpen: true,
      //     label: "callcenter",
      //     child: [
      //       {
      //         title: "dashboard",
      //         icon: CreateOrder,
      //         label: "callcenter",
      //         href: `/${language}/dashboard`,
      //       },
      //     ]
      //   },
      //   {
      //     title: "order management",
      //     icon: DashBoard,
      //     href: `/${language}/dashboard`,
      //     isOpen: true,
      //     label: "callcenter",
      //     child: [
      //       // {
      //       //   title: "Orders",
      //       //   icon: CreateOrder,
      //       //   href: `/${language}/dashboard/orders`,
      //       //   isOpen: false,
      //       //   isHide: false,
      //       //   label: "callcenter",
      //       // },
      //       {
      //         title: "Create Order",
      //         icon: CreateOrder,
      //         href: `/${language}/dashboard/create-order`,
      //         isOpen: false,
      //         isHide: false,
      //         label: "callcenter",
      //       },
      //       {
      //         title: "Complaints",
      //         icon: ComplaintIcon,
      //         href: `/${language}/dashboard/complaints`,
      //         isOpen: false,
      //         isHide: false,
      //         label: "callcenter",
      //       },
      //     ]
      //   },
      //   {
      //     title: "menu management",
      //     icon: DashBoard,
      //     // href: `/${language}/dashboard`,
      //     isOpen: true,
      //     label: "callcenter",
      //     child: [
      //       {
      //         title: "Restaurants",
      //         icon: Restaurant,
      //         href: `/${language}/dashboard/restaurants`,
      //         isOpen: false,
      //         isHide: false,
      //         label: "callcenter",
      //       },
      //       {
      //         title: "Menus",
      //         icon: Menu,
      //         href: `/${language}/dashboard/menus`,
      //         isOpen: false,
      //         isHide: false,
      //         label: "callcenter",
      //       },
      //       {
      //         title: "Sections",
      //         icon: Mendeley,
      //         href: `/${language}/dashboard/sections`,
      //         isOpen: false,
      //         isHide: false,
      //         label: "callcenter",
      //       },
      //       {
      //         title: "Items",
      //         icon: Cube,
      //         href: `/${language}/dashboard/items`,
      //         isOpen: false,
      //         isHide: false,
      //         label: "callcenter",
      //       },
      //     ]
      //   },

      //   //  {
      //   //         title: "locations",
      //   //         icon: DashBoard,
      //   //         href: `/${language}/dashboard`,
      //   //         isOpen: true,
      //   //         label: "callcenter",
      //   //         child: [
      //   //           {
      //   //             title: "branches",
      //   //             icon: CreateOrder,
      //   //             href: `/${language}/dashboard/branches`,
      //   //             isOpen: false,
      //   //             isHide: false,
      //   //             label: "callcenter",
      //   //           },
      //   //           {
      //   //             title: "areas",
      //   //             icon: ComplaintIcon,
      //   //             href: `/${language}/dashboard/areas`,
      //   //             isOpen: false,
      //   //             isHide: false,
      //   //             label: "callcenter",
      //   //           },
      //   //         ]
      //   //       },
      //   //  {
      //   //         title: "User Management",
      //   //         icon: DashBoard,
      //   //         href: `/${language}/dashboard`,
      //   //         isOpen: true,
      //   //         label: "callcenter",
      //   //         child: [
      //   //           {
      //   //             title: "Users",
      //   //             icon: CreateOrder,
      //   //             href: `/${language}/dashboard/Users`,
      //   //             isOpen: false,
      //   //             isHide: false,
      //   //             label: "callcenter",
      //   //           },
      //   //           {
      //   //             title: "Admins",
      //   //             icon: ComplaintIcon,
      //   //             href: `/${language}/dashboard/Admins`,
      //   //             isOpen: false,
      //   //             isHide: false,
      //   //             label: "callcenter",
      //   //           },
      //   //         ]
      //   //       },
      //   {
      //     title: "Promotions & Sales",
      //     icon: DashBoard,
      //     href: `/${language}/dashboard`,
      //     isOpen: true,
      //     label: "callcenter",
      //     child: [
      //       {
      //         title: "Gift Cards",
      //         icon: GiftCard,
      //         href: `/${language}/dashboard/gift-cards`,
      //         isOpen: false,
      //         isHide: false,
      //         label: "giftcards",
      //       },
      //       // {
      //       //   title: "Coupons",
      //       //   icon: ComplaintIcon,
      //       //   href: `/${language}/dashboard/coupons`,
      //       //   isOpen: false,
      //       //   isHide: false,
      //       //   label: "callcenter",
      //       // },
      //     ]
      //   },

      // {
      //   title: "Analytics & Reports",
      //   icon: ReportsIcon,
      //   label: "callcenter",
      //   child: [
      //     {
      //       title: "orders",
      //       icon: CreateOrder,
      //       label: "callcenter",
      //       multi_menu: [
      //         {
      //           title: "Overview",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/orders/overview`,
      //           label: "callcenter",
      //         },
      //         {
      //           title: "Summary",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/orders/orders-summary`,
      //           label: "callcenter",
      //         },
      //         {
      //           title: "Orders by Time",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/orders/orders-by-time`,
      //           label: "callcenter",
      //         },
      //         {
      //           title: "Order Type Analysis",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/orders/order-type-analysis`,
      //           label: "callcenter",
      //         },
      //       ],
      //     },
      //     {
      //       title: "items",
      //       icon: CreateOrder,
      //       label: "callcenter",
      //       href: `/${language}/dashboard/reports/items/best-selling`,
      //       multi_menu: [
      //         {
      //           title: "best selling",
      //           icon: "heroicons:information-circle",
      //           label: "callcenter",
      //           href: `/${language}/dashboard/reports/items/best-selling`,
      //         },

      //       ],
      //     },

      //     {
      //       title: "branches",
      //       icon: CreateOrder,
      //       label: "callcenter",
      //       href: `/${language}/dashboard/reports/branches`,
      //       multi_menu: [
      //         {
      //           title: "overview",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/branches/overview`,
      //           label: "callcenter",
      //         },
      //         {
      //           title: "Best Selling",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/branches/best-selling`,
      //           label: "callcenter",
      //         },
      //         {
      //           title: "Sales Comparison",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/branches/comparison`,
      //           label: "callcenter",
      //         },
      //         {
      //           title: "Analysis",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/branches/analysis`,
      //           label: "callcenter",
      //         },
      //         {
      //           title: "Growth Analysis",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/branches/growth-analysis`,
      //           label: "callcenter",
      //         },
      //       ],
      //     },
      //     {
      //       title: "customers",
      //       icon: CreateOrder,
      //       label: "callcenter",
      //       multi_menu: [
      //         {
      //           title: "overview",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/customers/overview`,
      //           label: "callcenter",
      //         },
      //         {
      //           title: "Top Customers",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/customers/top-customers`,
      //           label: "callcenter",
      //         },
      //         {
      //           title: "New Customers",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/customers/new-customers`,
      //           label: "callcenter",
      //         },
      //         {
      //           title: "Customers Recency",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/customers/customer-recency`,
      //           label: "callcenter",
      //         },

      //       ],
      //     },
      //     {
      //       title: "areas",
      //       icon: CreateOrder,
      //       label: "callcenter",
      //       href: `/${language}/dashboard/reports/areas`,
      //       multi_menu: [
      //         {
      //           title: "overview",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/areas/overview`,
      //           label: "callcenter",
      //         },
      //         {
      //           title: "Best Selling",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/areas/best-selling`,
      //           label: "callcenter",
      //         },
      //         {
      //           title: "Sales Distribution",
      //           icon: "heroicons:information-circle",
      //           href: `/${language}/dashboard/reports/areas/sales-distribution`,
      //           label: "callcenter",
      //         },
      //       ],
      //     },
      //     {
      //       title: "gift cards",
      //       icon: CreateOrder,
      //       label: "callcenter",
      //       // href: `/${language}/dashboard/reports/gift cards`,
      //       multi_menu: [
      //         {
      //           title: "summary",
      //           icon: CreateOrder,
      //           label: "callcenter",
      //           href: `/${language}/dashboard/reports/gift-cards/summary`,

      //         },
      //       ],
      //     },
      //     {
      //       title: "Operations",
      //       icon: CreateOrder,
      //       label: "callcenter",
      //       multi_menu: [
      //         {
      //           title: "agent",
      //           icon: CreateOrder,
      //           label: "callcenter",
      //           href: `/${language}/dashboard/reports/agent-summary`,
      //         },
      //         {
      //           title: "delivery",
      //           icon: CreateOrder,
      //           label: "callcenter",
      //           href: `/${language}/dashboard/reports/delivery-summary`,
      //         },
      //         {
      //           title: "source",
      //           icon: CreateOrder,
      //           label: "callcenter",
      //           href: `/${language}/dashboard/reports/source/summary`,
      //         },
      //       ]
      //     },



      //   ],
      // },
      //   {
      //     title: "System Settings",
      //     icon: SettingsIcon,
      //     label: "callcenter",
      //     child: [
      //       {
      //         title: "Settings",
      //         icon: CreateOrder,
      //         label: "callcenter",
      //         multi_menu: [
      //           {
      //             title: "App",
      //             icon: "heroicons:information-circle",
      //             href: `/${language}/dashboard/settings/app`,
      //             label: "callcenter",
      //           },
      //           {
      //             title: "Authentication",
      //             icon: "heroicons:information-circle",
      //             href: `/${language}/dashboard/settings/authentication`,
      //             label: "callcenter",
      //           },
      //           {
      //             title: "Restaurants",
      //             icon: "heroicons:information-circle",
      //             href: `/${language}/dashboard/settings/restaurants`,
      //             label: "callcenter",
      //           },
      //           {
      //             title: "Payments",
      //             icon: "heroicons:information-circle",
      //             href: `/${language}/dashboard/settings/payments`,
      //             label: "callcenter",
      //           },
      //           {
      //             title: "System",
      //             icon: "heroicons:information-circle",
      //             href: `/${language}/dashboard/settings/system`,
      //             label: "callcenter",
      //           },
      //         ],
      //       }

      //     ],
      //   }
      // ],




      classic: [
        {
          isHeader: true,
          title: "general",
        },
        {
          title: "dashboard",
          icon: DashBoard,
          label: "callcenter",
          href: `/${language}/dashboard`,
        },

        {
          isHeader: true,
          title: "order management",
        },
        {
          title: "Create Order",
          icon: CreateOrder,
          href: `/${language}/dashboard/create-order`,
          isOpen: false,
          isHide: false,
          label: "callcenter",
        },
        {
          title: "Complaints",
          icon: ComplaintIcon,
          href: `/${language}/dashboard/complaints`,
          isOpen: false,
          isHide: false,
          label: "callcenter",
        },
        {
          isHeader: true,
          title: "menu management",
        },
        {
          title: "Restaurants",
          icon: Restaurant,
          href: `/${language}/dashboard/restaurants`,
          isOpen: false,
          isHide: false,
          label: "callcenter",
        },
        {
          title: "Menus",
          icon: Menu,
          href: `/${language}/dashboard/menus`,
          isOpen: false,
          isHide: false,
          label: "callcenter",
        },
        {
          title: "Sections",
          icon: Mendeley,
          href: `/${language}/dashboard/sections`,
          isOpen: false,
          isHide: false,
          label: "callcenter",
        },
        {
          title: "Items",
          icon: Cube,
          href: `/${language}/dashboard/items`,
          isOpen: false,
          isHide: false,
          label: "callcenter",
        },
        // {
        //   isHeader: true,
        //   title: "locations",
        // },
        // {
        //   title: "branches",
        //   icon: CreateOrder,
        //   href: `/${language}/dashboard/branches`,
        //   isOpen: false,
        //   isHide: false,
        //   label: "callcenter",
        // },
        // {
        //   title: "areas",
        //   icon: ComplaintIcon,
        //   href: `/${language}/dashboard/areas`,
        //   isOpen: false,
        //   isHide: false,
        //   label: "callcenter",
        // },
        // {
        //   isHeader: true,
        //   title: "User Management",
        // },

        // {
        //   title: "Users",
        //   icon: CreateOrder,
        //   href: `/${language}/dashboard/Users`,
        //   isOpen: false,
        //   isHide: false,
        //   label: "callcenter",
        // },
        // {
        //   title: "Admins",
        //   icon: ComplaintIcon,
        //   href: `/${language}/dashboard/Admins`,
        //   isOpen: false,
        //   isHide: false,
        //   label: "callcenter",
        // },
        {
          isHeader: true,
          title: "Promotions & Sales",
        },

        {
          title: "Gift Cards",
          icon: GiftCard,
          href: `/${language}/dashboard/gift-cards`,
          isOpen: false,
          isHide: false,
          label: "giftcards",
        },
        {
          isHeader: true,
          title: "Analytics & Reports",
        },
        {
          title: "Reports",
          icon: ReportsIcon,
          label: "callcenter",
          child: [
            {
              title: "Operations",
              icon: CreateOrder,
              label: "callcenter",
              multi_menu: [
                {
                  title: "agent",
                  icon: CreateOrder,
                  label: "callcenter",
                  href: `/${language}/dashboard/reports/agent-summary`,
                },
                {
                  title: "delivery",
                  icon: CreateOrder,
                  label: "callcenter",
                  href: `/${language}/dashboard/reports/delivery-summary`,
                },
                {
                  title: "source",
                  icon: CreateOrder,
                  label: "callcenter",
                  href: `/${language}/dashboard/reports/source/summary`,
                },
              ]
            },

            {
              title: "orders",
              icon: CreateOrder,
              label: "callcenter",
              multi_menu: [
                {
                  title: "Overview",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/orders/overview`,
                  label: "callcenter",
                },
                {
                  title: "Summary",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/orders/orders-summary`,
                  label: "callcenter",
                },
                {
                  title: "Orders by Time",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/orders/orders-by-time`,
                  label: "callcenter",
                },
                {
                  title: "Order Type Analysis",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/orders/order-type-analysis`,
                  label: "callcenter",
                },
              ],
            },

            {
              title: "items",
              icon: CreateOrder,
              label: "callcenter",
              multi_menu: [
                {
                  title: "best selling",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/items/best-selling`,
                  label: "callcenter",
                },
              ],
            },
            {
              title: "branches",
              icon: CreateOrder,
              label: "callcenter",
              href: `/${language}/dashboard/reports/branches`,
              multi_menu: [
                {
                  title: "overview",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/branches/overview`,
                  label: "callcenter",
                },
                {
                  title: "Best Selling",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/branches/best-selling`,
                  label: "callcenter",
                },
                {
                  title: "Sales Comparison",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/branches/comparison`,
                  label: "callcenter",
                },
                {
                  title: "Analysis",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/branches/analysis`,
                  label: "callcenter",
                },
                {
                  title: "Growth Analysis",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/branches/growth-analysis`,
                  label: "callcenter",
                },
              ],
            },
            {
              title: "customers",
              icon: CreateOrder,
              label: "callcenter",
              multi_menu: [
                {
                  title: "overview",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/customers/overview`,
                  label: "callcenter",
                },
                {
                  title: "Top Customers",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/customers/top-customers`,
                  label: "callcenter",
                },
                {
                  title: "New Customers",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/customers/new-customers`,
                  label: "callcenter",
                },
                {
                  title: "Customers Recency",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/customers/customer-recency`,
                  label: "callcenter",
                },

              ],
            },
            {
              title: "areas",
              icon: CreateOrder,
              label: "callcenter",
              href: `/${language}/dashboard/reports/areas`,
              multi_menu: [
                {
                  title: "overview",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/areas/overview`,
                  label: "callcenter",
                },
                {
                  title: "Best Selling",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/areas/best-selling`,
                  label: "callcenter",
                },
                {
                  title: "Sales Distribution",
                  icon: "heroicons:information-circle",
                  href: `/${language}/dashboard/reports/areas/sales-distribution`,
                  label: "callcenter",
                },
              ],
            },
            {
              title: "gift cards",
              icon: CreateOrder,
              label: "callcenter",
              // href: `/${language}/dashboard/reports/gift cards`,
              multi_menu: [
                {
                  title: "summary",
                  icon: CreateOrder,
                  label: "callcenter",
                  href: `/${language}/dashboard/reports/gift-cards/summary`,

                },
              ],
            },
          ],
        },
        {
          isHeader: true,
          title: "System Settings",
        },
        {
          title: "System",
          icon: SettingsIcon,
          label: "callcenter",
          child: [
            {
              title: "App",
              icon: "heroicons:information-circle",
              href: `/${language}/dashboard/settings/app`,
              label: "callcenter",
            },
            {
              title: "Authentication",
              icon: "heroicons:information-circle",
              href: `/${language}/dashboard/settings/authentication`,
              label: "callcenter",
            },
            {
              title: "Restaurants",
              icon: "heroicons:information-circle",
              href: `/${language}/dashboard/settings/restaurants`,
              label: "callcenter",
            },
            {
              title: "Payments",
              icon: "heroicons:information-circle",
              href: `/${language}/dashboard/settings/payments`,
              label: "callcenter",
            },
            {
              title: "System",
              icon: "heroicons:information-circle",
              href: `/${language}/dashboard/settings/system`,
              label: "callcenter",
            },

          ],
        }
        // {
        //   title: "Coupons",
        //   icon: ComplaintIcon,
        //   href: `/${language}/dashboard/coupons`,
        //   isOpen: false,
        //   isHide: false,
        //   label: "callcenter",
        // },

      ]
    },
  };
  const collectPaths = (links = []) => {
    const paths = [];

    for (const link of links) {
      // top-level href
      if (typeof link?.href === "string" && link.href && link.href !== "#") {
        paths.push(link.href);
      }

      // child href
      if (Array.isArray(link?.child)) {
        for (const child of link.child) {
          if (typeof child?.href === "string" && child.href && child.href !== "#") {
            paths.push(child.href);
          }

          // multi_menu href
          if (Array.isArray(child?.multi_menu)) {
            for (const m of child.multi_menu) {
              if (typeof m?.href === "string" && m.href && m.href !== "#") {
                paths.push(m.href);
              }
            }
          }
        }
      }
    }

    return paths;
  };


  const filteredLinks = config.sidebarNav.classic.filter((link) => {
    if (link.isHeader) return true;
    if (link.isHide) return false;

    if (Array.isArray(link.child) && link.child.length) return true;

    return !!link.label && userRoles.includes(link.label);
  });


  // const sidebarPaths = filteredLinks
  //   .filter((link) => !link.isHeader)
  //   .map((link) => link.href);
  const sidebarPaths = collectPaths(filteredLinks);

  const extraPaths = userRoles.flatMap(
    (role) => extraAllowedPaths[role] || []
  );


  // const allAllowedPaths = [...new Set([...sidebarPaths, ...extraPaths])];
  const allAllowedPaths = [...new Set([...sidebarPaths, ...extraPaths])].map(path =>
    path.replace(/^\/(en|ar)/, "")
  );


  return {
    sidebarNav: {
      classic: filteredLinks,
    },
    allowedPaths: allAllowedPaths,
  };

};

export const menusConfig = (language, userRoles = []) =>
  getLocalizedLinks(language, userRoles);

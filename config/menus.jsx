// import {
//   DashBoard,
//   Admin,
//   Branch,
//   CreateOrder, Mendeley,
//   Cube,
//   Restaurant,
//   Menu, GiftCard
// } from "../components/icons/index";
// const getLocalizedLinks = (language) => {
//   return {
//     sidebarNav: {
//       classic: [
//         {
//           isHeader: true,
//           title: "menu",
//         },
//         {
//           title: "Dashboard",
//           icon: DashBoard,
//           href: `/${language}/dashboard`,
//           isOpen: true,
//           label: "callcenter",
//         },

//         {
//           title: "Create Order",
//           icon: CreateOrder,
//           href: `/${language}/dashboard/create-order`,
//           isOpen: false,
//           isHide: false, 
//           label: "callcenter",
//         },
//         {
//           title: "Restaurants",
//           icon: Restaurant,
//           href: `/${language}/dashboard/restaurants`,
//           isOpen: false,
//           isHide: false,
//           label: "restaurantManagement",
//         },
//         {
//           title: "Menus",
//           icon: Menu,
//           href: `/${language}/dashboard/menus`,
//           isOpen: false,
//           isHide: false,
//           label: "menuManagement",
//         },
//         {
//           title: "Sections",
//           icon: Mendeley,
//           href: `/${language}/dashboard/sections`,
//           isOpen: false,
//           isHide: false,
//           label: "menuManagement",
//         },
//         {
//           title: "Items",
//           icon: Cube,
//           href: `/${language}/dashboard/items`,
//           isOpen: false,
//           isHide: false,
//           label: "menuManagement",
//         },
//         {
//           title: "Gift Cards",
//           icon: GiftCard,
//           href: `/${language}/dashboard/gift-cards`,
//           isOpen: false,
//           isHide: false,
//           label: "giftcards",
//         },
//         // {
//         //   title: "Condiments",
//         //   icon: Branch,
//         //   href: `/${language}/dashboard/condiments`,
//         //   isOpen: false,
//         //   isHide: false,
//         // },
//       ],
//     },
//   };
// };

// export const menusConfig = (language) => getLocalizedLinks(language);
import {
  DashBoard,
  Admin,
  Branch,
  CreateOrder,
  Mendeley,
  Cube,
  Restaurant,
  Menu,
  GiftCard, ComplaintIcon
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
      classic: [
        {
          isHeader: true,
          title: "menu",
        },
        {
          title: "Dashboard",
          icon: DashBoard,
          href: `/${language}/dashboard`,
          isOpen: true,
          label: "callcenter",
        },
        // {
        //   title: "Orders",
        //   icon: CreateOrder,
        //   href: `/${language}/dashboard/orders`,
        //   isOpen: false,
        //   isHide: false,
        //   label: "callcenter",
        // },
        {
          title: "Create Order",
          icon: CreateOrder,
          href: `/${language}/dashboard/create-order`,
          isOpen: false,
          isHide: false,
          label: "callcenter",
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
        {
          title: "Gift Cards",
          icon: GiftCard,
          href: `/${language}/dashboard/gift-cards`,
          isOpen: false,
          isHide: false,
          label: "giftcards",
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
          title: "Settings",
          icon: ComplaintIcon,
          href: `/${language}/dashboard/settings`,
          isOpen: false,
          isHide: false,
          label: "callcenter",
        },
    
    {
  title: "Reports",
  icon: CreateOrder,
  label: "callcenter",
  child: [
    // {
    //   title: "orders",
    //   icon: CreateOrder,
    //   label: "callcenter",
    //   multi_menu: [
    //     {
    //       title: "Orders Summary",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/orders-summary`,
    //       label: "callcenter",
    //     },
    //     {
    //       title: "Orders by Time",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/orders-by-time`,
    //       label: "callcenter",
    //     },
    //     {
    //       title: "Order Type Analysis",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/order-type-analysis`,
    //       label: "callcenter",
    //     },
    //   ],
    // },


    { 
      title: "items",
      icon: CreateOrder,
      label: "callcenter",
      multi_menu: [
        {
          title: "Best Selling",
          icon: "heroicons:information-circle",
          href: `/${language}/dashboard/reports/items/best-selling`,
          label: "callcenter",
        },
        // {
        //   title: "Item Performance Over Time",
        //   icon: "heroicons:information-circle",
        //   href: `/${language}/dashboard/items/item-performance`,
        //   label: "callcenter",
        // },
        // {
        //   title: "Low Performing",
        //   icon: "heroicons:information-circle",
        //   href: `/${language}/dashboard/items/low-performing`,
        //   label: "callcenter",
        // },
      ],
    },

    // {
    //   title: "branches",
    //   icon: CreateOrder,
    //   label: "callcenter",
    //   multi_menu: [
    //     {
    //       title: "Best Selling",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/branches/best-selling`,
    //       label: "callcenter",
    //     },
    //     {
    //       title: "Branch Sales Comparison",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/branches/sales-comparison`,
    //       label: "callcenter",
    //     },
    //     {
    //       title: "Branch Growth Analysis",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/branches/growth-analysis`,
    //       label: "callcenter",
    //     },
    //   ],
    // },

    // {
    //   title: "customers",
    //   icon: CreateOrder,
    //   label: "callcenter",
    //   multi_menu: [
    //     {
    //       title: "Top Customers",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/customers/top-customers`,
    //       label: "callcenter",
    //     },
    //     {
    //       title: "New Customers",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/customers/new-customers`,
    //       label: "callcenter",
    //     },
    //     {
    //       title: "Customer Recency",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/customers/customer-recency`,
    //       label: "callcenter",
    //     },
    //     {
    //       title: "Customer Analysis",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/customers/customer-analysis`,
    //       label: "callcenter",
    //     },
    //     {
    //       title: "Frequency",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/customers/frequency`,
    //       label: "callcenter",
    //     },
    //   ],
    // },


    // {
    //   title: "areas_zones",
    //   icon: CreateOrder,
    //   label: "callcenter",
    //   multi_menu: [
    //     {
    //       title: "Best Selling Areas",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/areas/best-selling`,
    //       label: "callcenter",
    //     },
    //     {
    //       title: "Zone Analysis",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/areas/zone-analysis`,
    //       label: "callcenter",
    //     },
    //     {
    //       title: "Area Sales Distribution",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/areas/sales-distribution`,
    //       label: "callcenter",
    //     },
    //   ],
    // },


    // {
    //   title: "recency_engagement",
    //   icon: CreateOrder,
    //   label: "callcenter",
    //   multi_menu: [
    //     {
    //       title: "Recency",
    //       icon: "heroicons:information-circle",
    //       href: `/${language}/dashboard/recency`,
    //       label: "callcenter",
    //     },
    //   ],
    // },

  ],
},

        // {
        //   title: "Branches",
        //   icon: GiftCard,
        //   href: `/${language}/dashboard/branches`,
        //   isOpen: false,
        //   isHide: false,
        //   label: "callcenter",
        // },
      ],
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

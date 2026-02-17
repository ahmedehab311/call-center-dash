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
        title: "Components",
        icon: CreateOrder,
        label: "callcenter",
        href: "#",
        child: [
          {
            title: "Base Ui",
            icon: CreateOrder,
                 label: "callcenter",
            multi_menu: [
              {
                title: "accordion",
                icon: "heroicons:information-circle",
                href: "/accordion",
                     label: "callcenter",
              },
              {
                title: "alert",
                icon: "heroicons:information-circle",
                href: "/alert",
                     label: "callcenter",
              },
              {
                title: "avatar",
                icon: "heroicons:information-circle",
                href: "/avatar",
              },
              {
                title: "badge",
                icon: "heroicons:cube",
                href: "/badge",
              },
              {
                title: "breadcrumb",
                icon: "heroicons:cube",
                href: "/breadcrumb",
              },
          
            ],
          },
        
        ],
      },
        {
          title: "Branches",
          icon: GiftCard,
          href: `/${language}/dashboard/branches`,
          isOpen: false,
          isHide: false,
          label: "callcenter",
        },
      ],
    },
  };


  const filteredLinks = config.sidebarNav.classic.filter((link) => {
    if (link.isHeader) return true;
    return userRoles.includes(link.label);
  });


  const sidebarPaths = filteredLinks
    .filter((link) => !link.isHeader)
    .map((link) => link.href);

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

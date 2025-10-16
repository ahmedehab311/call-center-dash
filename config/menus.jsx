import {
  DashBoard,
  Admin,
  Branch,
  CreateOrder, Mendeley,
  Cube,
  Restaurant,
  Menu, GiftCard
} from "../components/icons/index";
const getLocalizedLinks = (language) => {
  return {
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
          label: "restaurantManagement",
        },
        {
          title: "Menus",
          icon: Menu,
          href: `/${language}/dashboard/menus`,
          isOpen: false,
          isHide: false,
          label: "menuManagement",
        },
        {
          title: "Sections",
          icon: Mendeley,
          href: `/${language}/dashboard/sections`,
          isOpen: false,
          isHide: false,
          label: "menuManagement",
        },
        {
          title: "Items",
          icon: Cube,
          href: `/${language}/dashboard/items`,
          isOpen: false,
          isHide: false,
          label: "menuManagement",
        },
        {
          title: "Gift Cards",
          icon: GiftCard,
          href: `/${language}/dashboard/gift-cards`,
          isOpen: false,
          isHide: false,
          label: "giftcards",
        },
        // {
        //   title: "Condiments",
        //   icon: Branch,
        //   href: `/${language}/dashboard/condiments`,
        //   isOpen: false,
        //   isHide: false,
        // },
      ],
    },
  };
};

export const menusConfig = (language) => getLocalizedLinks(language);

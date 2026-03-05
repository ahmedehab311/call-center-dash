"use client";
import React, { useMemo, useState, useCallback } from "react";

import { cn, isLocationMatch, getDynamicPath } from "@/lib/utils";
import SidebarLogo from "../logo";
  import { menusConfig } from "@/config/menus";
  // import MenuLabel from "../common/menu-label";
  import SingleMenuItem from "./single-menu-item";
  import SubMenuHandler from "./sub-menu-handler";
  import NestedSubMenu from "../common/nested-menus";
  import { useSidebar, useThemeStore } from "@/store";
  import { Separator } from "@/components/ui/separator";
  import { ScrollArea } from "@/components/ui/scroll-area";
  import { usePathname } from "next/navigation";
  import { useSelector } from "react-redux";
  import Link from "next/link";

  const PopoverSidebar = ({ trans, lang }) => {
    const { collapsed, sidebarBg } = useSidebar();
    const { layout, isRtl } = useThemeStore();
    const currentLang = useSelector((state) => state.language.language);

    const { roleData, loading, error } = useSelector((state) => state.systemRole);
    const allowedModules = roleData?.response?.data || [];
    const { sidebarNav } = menusConfig(currentLang, allowedModules);
    const menus = sidebarNav.classic
const didInitRef = React.useRef(false);

    const [activeMultiMenu, setMultiMenu] = useState(null);
    const [activeSubmenu, setActiveSubmenu] = useState(null);
    const pathname = usePathname();
    const locationName = getDynamicPath(pathname);

    // const toggleSubmenu = (i) => {
    //   if (activeSubmenu === i) {
    //     setActiveSubmenu(null);
    //   } else {
    //     setActiveSubmenu(i);
    //   }
    // };
const toggleSubmenu = (i) => {
  setActiveSubmenu((prev) => (prev === i ? null : i));
};
    const toggleMultiMenu = (subIndex) => {
      if (activeMultiMenu === subIndex) {
        setMultiMenu(null);
      } else {
        setMultiMenu(subIndex);
      }
    };
    // const initializeMenuState = useCallback(() => {
    //   let subMenuIndex = null;
    //   let multiMenuIndex = null;
    //   menus.forEach((item, i) => {
    //     if (item?.child) {
    //       item.child.forEach((childItem, j) => {
    //         if (isLocationMatch(childItem.href, locationName)) {
    //           subMenuIndex = i;
    //           multiMenuIndex = j;
    //         }
    //       });
    //     }
    //   });
    //   setActiveSubmenu(subMenuIndex);
    //   setMultiMenu(multiMenuIndex);
    // }, [locationName, menus]);
const initializeMenuState = useCallback(() => {
  if (didInitRef.current) return; // ✅ مرة واحدة فقط
  didInitRef.current = true;

  let subMenuIndex = null;
  let multiMenuIndex = null;

  menus.forEach((item, i) => {
    item?.child?.forEach((childItem, j) => {
      if (typeof childItem?.href === "string" && childItem.href) {
        if (getDynamicPath(childItem.href) === locationName) {
          subMenuIndex = i;
          multiMenuIndex = j;
        }
      }

      childItem?.multi_menu?.forEach((m) => {
        if (typeof m?.href === "string" && m.href) {
          if (getDynamicPath(m.href) === locationName) {
            subMenuIndex = i;
            multiMenuIndex = j;
          }
        }
      });
    });
  });

  if (subMenuIndex !== null) setActiveSubmenu(subMenuIndex);
  if (multiMenuIndex !== null) setMultiMenu(multiMenuIndex);
}, [locationName, menus]);

    React.useEffect(() => {
      initializeMenuState();
    }, [initializeMenuState]);


    return (
      <div
        className={cn("fixed  top-0  border-r  ", {
          "w-[248px]": !collapsed,
          "w-[72px]": collapsed,
          "m-6 bottom-0   bg-card rounded-md": layout === "semibox",
          "h-full   bg-card ": layout !== "semibox",
        })}
      >
        {sidebarBg !== "none" && (
          <div
            className=" absolute left-0 top-0   z-[-1] w-full h-full bg-cover bg-center opacity-[0.07]"
            style={{ backgroundImage: `url(${sidebarBg})` }}
          ></div>
        )}
        <SidebarLogo collapsed={collapsed} sidebar={true} />
        <Separator />
        <ScrollArea
          className={cn("sidebar-menu  h-[calc(100%-80px)] ", {
            "px-4": !collapsed,
          })}
        >
          <ul
            dir={isRtl ? "rtl" : "ltr"}
            className={cn(" space-y-1", {
              " space-y-2 text-center": collapsed,
            })}
          >
            {menus.map((item, i) => (
              <li key={`menu_key_${i}`}>
                {!item.child && !item.isHeader && (
                  <Link href={item.href}>
                    <SingleMenuItem
                      item={item}
                      collapsed={collapsed}
                      trans={trans}
                      lang={currentLang}
                    />
                  </Link>
                )}


                {item.child && (
                  <>
                    <SubMenuHandler
                      item={item}
                      toggleSubmenu={toggleSubmenu}
                      index={i}
                      activeSubmenu={activeSubmenu}
                      collapsed={collapsed}
                      menuTitle={item.title}
                      trans={trans}
                      lang={currentLang}
                    />
                    {!collapsed && (
                      <NestedSubMenu
                        toggleMultiMenu={toggleMultiMenu}
                        activeMultiMenu={activeMultiMenu}
                        activeSubmenu={activeSubmenu}
                        item={item}
                        index={i}
                        collapsed={collapsed}
                        trans={trans}
                        lang={currentLang}
                      />
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </ScrollArea>
      </div>
    );
  };

export default PopoverSidebar;

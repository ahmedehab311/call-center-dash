"use client";
import { createContext, useContext, useState, useEffect, useMemo, use } from "react";
import { usePathname } from "next/navigation";

const BreadcrumbHistoryContext = createContext()

export const useBreadcrumbHistory = () => useContext(BreadcrumbHistoryContext)

export const BreadcrumbHistoryProvider = ({ children }) => {
  const pathname = usePathname()
  const [breadcrumbs, setBreadcrumbsList] = useState([])


  const resetPaths = [
    "/en/dashboard",
    "/en/dashboard/create-order",
    "/en/dashboard/menus",
    "/en/dashboard/sections",
    "/en/dashboard/items",
    "/en/dashboard/restaurants",
    "/en/dashboard/gift-cards",
    "/en/dashboard/complaints",
    "/en/dashboard/reports",
    "/en/dashboard/settings",
  ];
const shouldReset = (pathname) => {
  if (resetPaths.includes(pathname)) return true;

  if (pathname.startsWith("/en/dashboard/reports/")) return true;
  if (pathname.startsWith("/en/dashboard/settings/")) return true;

  return false;
};
  const formatLabel = (path) => {
    if (!path) return '';
    const parts = path.split('/').filter(Boolean);
    let lastPart = parts[parts.length - 1];

    if (!isNaN(lastPart)) return '...';

    return lastPart.replace(/-/g, ' ');
  };

  useEffect(() => {
    const saved = localStorage.getItem("breadcrumbs");
    if (saved) {
      setBreadcrumbsList(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (breadcrumbs.length > 0) {
      localStorage.setItem("breadcrumbs", JSON.stringify(breadcrumbs));
    }
  }, [breadcrumbs]);

  useEffect(() => {
    if (!pathname) return;
    const parts = pathname.split("/").filter(Boolean);

    const lastPart = parts[parts.length - 1];

    if (lastPart === "view") return;


    setBreadcrumbsList((prev) => {

      if (shouldReset(pathname)) {
        const newList = [
          { label: formatLabel(pathname), path: pathname },
        ];
        localStorage.setItem("breadcrumbs", JSON.stringify(newList));
        return newList;
      }

      const exists = prev.some((b) => b.path === pathname);
      if (exists) return prev;

      const newList = [
        ...prev,
        { label: formatLabel(pathname), path: pathname },
      ];
      localStorage.setItem("breadcrumbs", JSON.stringify(newList));
      return newList;
    });
  }, [pathname]);

  const clearCustomBreadcrumbs = () => {
    setBreadcrumbsList((prev) => prev.filter((b) => b.path !== null));
  };

  const addCustomBreadcrumbs = (label) => {
    setBreadcrumbsList((prev) => {
      const filtered = prev.filter((b) => b.path !== null);
      return [
        ...filtered,
        { label, path: null }
      ];
    });
  };

  const updateBreadcrumbLabel = (path, nameLabel) => {
    setBreadcrumbsList((prev) => prev.map((b) => b.path === path ? { ...b, label: nameLabel } : b))
  }
  const trimBreadcrumbsAfter = (path) => {
    setBreadcrumbsList((prev) => {
      const index = prev.findIndex((b) => b.path === path);
      if (index === -1) return prev;
      return prev.slice(0, index + 1);
    });
  };


  return (
    <BreadcrumbHistoryContext.Provider
      value={{
        breadcrumbs,
        addCustomBreadcrumbs,
        clearCustomBreadcrumbs,
        updateBreadcrumbLabel, trimBreadcrumbsAfter, setBreadcrumbsList, breadcrumbs
      }}
    >
      {children}
    </BreadcrumbHistoryContext.Provider>

  )

}



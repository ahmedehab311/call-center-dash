"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useSections } from "@/app/[lang]/dashboard/sections/apisSection";
import { useSubdomin } from "./SubdomainContext";

const BreadcrumbContext = createContext();

export const BreadcrumbHistoryProvider = ({ children }) => {
  const { apiBaseUrl } = useSubdomin();
  const token = localStorage.getItem("token")
  const pathname = usePathname();
  const [breadcrumbs, setBreadcrumbs] = useState([]);

  const apiMap = {
    menus: pathname.includes("/menu"),
    sections: pathname.includes("/section"),
    items: pathname.includes("/item"),
  };


  const { data: Menus ,isLoading} = useSections(
    token && apiBaseUrl && apiMap.menus ? token : null,
    apiMap.menus ? apiBaseUrl : null,
    "menus"
  );

  const { data: Sections } = useSections(
    token && apiBaseUrl && apiMap.sections ? token : null,
    apiMap.sections ? apiBaseUrl : null,
    "sections"
  );

  const { data: Items } = useSections(
    token && apiBaseUrl && apiMap.items ? token : null,
    apiMap.items ? apiBaseUrl : null,
    "items"
  );
 useEffect(() => {
  if (!pathname || isLoading) return;

  const resetPaths = [
    "/en/dashboard",
    "/en/dashboard/create-order",
    "/en/dashboard/menus",
    "/en/dashboard/sections",
    "/en/dashboard/items",
    "/en/dashboard/restaurants",
  ];

  const label = getSmartLabel(pathname, Menus, Sections, Items);

  setBreadcrumbs((prev) => {
    // لو المسار الحالي واحد من resetPaths بالظبط
    if (resetPaths.includes(pathname)) {
      return [{ path: pathname, label }]; // نفضي ونبدأ من هنا
    }

    // لو المسار موجود بالفعل متضفش تاني
    if (prev.some((crumb) => crumb.path === pathname)) {
      return prev;
    }

    return [...prev, { path: pathname, label }];
  });
}, [pathname, Menus, Sections, Items, isLoading]);


  useEffect(() => {
    const loadSizeViewLabel = async () => {
      const parts = pathname.split("/").filter(Boolean);
      const langCodes = ["en", "ar", "fr"];
      const cleanedParts = langCodes.includes(parts[0])
        ? parts.slice(1)
        : parts;

      const last = cleanedParts.at(-1);
      const prev = cleanedParts.at(-2);
      const beforePrev = cleanedParts.at(-3);

      const isDashboard = pathname === '/en/dashboard' || pathname.endsWith('/dashboard');
      if (!isDashboard) {
        // نمسح فقط الـ breadcrumbs المخصصة (الأوردرز) لكن نستمر في إضافة العادية
        setBreadcrumbs(prev => prev.filter(b => b.path !== null));
      }
      // ✅ لو الصفحة هي /dashboard/size/:id/view
      if (last === "view" && beforePrev === "size") {
        const sizeId = prev;

        try {
          const res = await fetch(
            `${apiBaseUrl}/v1/call-center/size/${sizeId}?api_token=${token}`
          );

          const result = await res.json();

          const data = result.response.data;
          const name = data?.name_en || `Size ${sizeId} View`;

          console.log("data", data);
          console.log("name", name);
          setBreadcrumbs((prev) => {
            const existingIndex = prev.findIndex((b) => b.path === pathname);
            if (existingIndex !== -1) {
              return prev.slice(0, existingIndex + 1);
            }
            return [...prev, { path: pathname, label: `${name} View` }];
          });
        } catch (e) {
          console.error("Error fetching size:", e);
        }
        return;
      }

      // باقي logic الـ breadcrumbs العادي
      // if (!pathname || isLoading || !Menus?.length) return;
      if (!pathname || isLoading ) return;

      setBreadcrumbs((prev) => {
        const existingIndex = prev.findIndex((b) => b.path === pathname);
        if (existingIndex !== -1) {
          return prev.slice(0, existingIndex + 1);
        }

        const label = getSmartLabel(pathname, Menus, Sections, Items);
        return [...prev, { path: pathname, label }];
      });
    };

    loadSizeViewLabel();
  }, [pathname, Menus, isLoading, Sections, Items]);
  // جوة BreadcrumbHistoryProvider
  // في BreadcrumbHistoryProvider
  const addCustomBreadcrumb = (label) => {
    // ما نضيفش "Total Orders" عشان ميظهرش
    if (label.includes("Total Orders")) {
      return; // ما نضيفش حاجة
    }

    setBreadcrumbs((prev) => {
      const exists = prev.find((b) => b.label === label);
      if (exists) return prev; // لو موجود خلاص

      return [...prev, { path: null, label }];
    });
  };
  const clearCustomBreadcrumbs = () => {
    setBreadcrumbs(prev => {
      // نمسح كل الـ breadcrumbs المخصصة (اللي مالهاوش path)
      return prev.filter(b => b.path !== null);
    });
  };


  return (
    <BreadcrumbContext.Provider value={{ breadcrumbs, addCustomBreadcrumb, clearCustomBreadcrumbs }}>
      {children}
    </BreadcrumbContext.Provider>
  );
};

export const useBreadcrumbHistory = () => useContext(BreadcrumbContext);

// const getSmartLabel = (pathname, Menus, Sections, Items) => {
//   const parts = pathname.split("/").filter(Boolean);

//   //  تجاهل اللغة مثل "en" أو "ar"
//   const langCodes = ["en", "ar", "fr"]; // لو عندك لغات تانية ضيفها هنا
//   const cleanedParts = langCodes.includes(parts[0]) ? parts.slice(1) : parts;

//   const last = cleanedParts[cleanedParts.length - 1];
//   const prev = cleanedParts[cleanedParts.length - 2];
//   const beforePrev = cleanedParts[cleanedParts.length - 3];

//   //  باقي الكود بنفس الطريقة لكن استبدل `parts` بـ `cleanedParts`
//   if (
//     cleanedParts.length >= 3 &&
//     cleanedParts[0] === "dashboard" &&
//     cleanedParts[1] === "sections" &&
//     Menus?.length
//   ) {
//     const id = Number(cleanedParts[2]);
//     const found = Menus.find((m) => m.id === id);
//     return found?.name_en || `Menu ${id} ` || "Menu";
//   }
//   if (
//     cleanedParts.length >= 3 &&
//     cleanedParts[0] === "dashboard" &&
//     cleanedParts[1] === "sizes" &&
//     Items?.length
//   ) {
//     const id = Number(cleanedParts[2]);
//     const found = Items.find((m) => m.id === id);
//     return found?.name_en || `Item ${id}` || "item";
//   }
//   if (last === "view") {
//     const id = prev;
//     const type = beforePrev;

//     if (type === "menu" && Menus?.length) {
//       const found = Menus?.find((m) => m.id === Number(id));
//       return found ? `${found.name_en} View` : `Menu ${id} View`;
//     }
//     if (type === "section" && Sections?.length) {
//       const found = Sections?.find((m) => m.id === Number(id));
//       // console.log("found section", found);
//       return found ? `${found.name_en} View` : `Section ${id} View`;
//     }

//     if (type === "item" && Items?.length) {
//       const found = Items?.find((i) => i.id === Number(id));
//       // console.log("found Items", found);
//       return found ? `${found.name_en} View` : `item ${id} View`;
//     }
//   }

//   if (prev === "menu" && Menus?.length) {
//     const found = Menus?.find((m) => m.id === Number(last));
//     return found?.name_en || `Menu ${last}`;
//   }

//   if (prev === "section" && Sections?.length) {
//     const found = Sections?.find((s) => s.id === Number(last));
//     return found?.name_en || `Section ${last}`;
//   }

//   if (prev === "item" && Items?.length) {
//     const item = Items?.find((i) => i.id === Number(last));
//     return item?.name_en || `item ${last}`;
//   }

//   return formatLabel(last);
// };


const getSmartLabel = (pathname, Menus, Sections, Items) => {
  const parts = pathname.split("/").filter(Boolean);
  const langCodes = ["en", "ar", "fr"];
  const cleanedParts = langCodes.includes(parts[0]) ? parts.slice(1) : parts;

  const last = cleanedParts[cleanedParts.length - 1];
  const prev = cleanedParts[cleanedParts.length - 2];
  const beforePrev = cleanedParts[cleanedParts.length - 3];

  // لو API وقع أو البيانات مش موجودة → fallback
  const safeMenuLabel = (id) => Menus?.find((m) => m.id === Number(id))?.name_en || `Menu ${id}`;
  const safeSectionLabel = (id) => Sections?.find((s) => s.id === Number(id))?.name_en || `Section ${id}`;
  const safeItemLabel = (id) => Items?.find((i) => i.id === Number(id))?.name_en || `Item ${id}`;

  if (last === "view") {
    const id = prev;
    const type = beforePrev;
    if (type === "menu") return safeMenuLabel(id) + " View";
    if (type === "section") return safeSectionLabel(id) + " View";
    if (type === "item") return safeItemLabel(id) + " View";
  }

  if (prev === "menu") return safeMenuLabel(last);
  if (prev === "section") return safeSectionLabel(last);
  if (prev === "item") return safeItemLabel(last);

  // لو مفيش أي match → fallback للاسم نفسه
  return formatLabel(last);
};

const formatLabel = (label) => {
  if (label === "dashboard") return "Dashboard";
  return label.charAt(0).toUpperCase() + label.slice(1);
};

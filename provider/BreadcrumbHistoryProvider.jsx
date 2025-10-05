"use client";
import { createContext, useContext, useState, useEffect, useMemo } from "react";
import { usePathname } from "next/navigation";
import { useSections } from "@/app/[lang]/dashboard/sections/apisSection";
import { useSubdomin } from "./SubdomainContext";
import { useQuery } from "@tanstack/react-query";

// const BreadcrumbContext = createContext();

// export const BreadcrumbHistoryProvider = ({ children }) => {
//   const { apiBaseUrl } = useSubdomin();
//   const token = localStorage.getItem("token")
//   const pathname = usePathname();
//   const [breadcrumbs, setBreadcrumbs] = useState([]);

//   const apiMap = {
//     menus: pathname.includes("/menu"),
//     sections: pathname.includes("/section"),
//     items: pathname.includes("/item"),
//   };


//   const { data: Menus ,isLoading} = useSections(
//     token && apiBaseUrl && apiMap.menus ? token : null,
//     apiMap.menus ? apiBaseUrl : null,
//     "menus"
//   );

//   const { data: Sections } = useSections(
//     token && apiBaseUrl && apiMap.sections ? token : null,
//     apiMap.sections ? apiBaseUrl : null,
//     "sections"
//   );

//   const { data: Items } = useSections(
//     token && apiBaseUrl && apiMap.items ? token : null,
//     apiMap.items ? apiBaseUrl : null,
//     "items"
//   );
//  useEffect(() => {
//   if (!pathname || isLoading) return;

//   const resetPaths = [
//     "/en/dashboard",
//     "/en/dashboard/create-order",
//     "/en/dashboard/menus",
//     "/en/dashboard/sections",
//     "/en/dashboard/items",
//     "/en/dashboard/restaurants",
//   ];

//   const label = getSmartLabel(pathname, Menus, Sections, Items);

//   setBreadcrumbs((prev) => {
//     // لو المسار الحالي واحد من resetPaths بالظبط
//     if (resetPaths.includes(pathname)) {
//       return [{ path: pathname, label }]; // نفضي ونبدأ من هنا
//     }

//     // لو المسار موجود بالفعل متضفش تاني
//     if (prev.some((crumb) => crumb.path === pathname)) {
//       return prev;
//     }

//     return [...prev, { path: pathname, label }];
//   });
// }, [pathname, Menus, Sections, Items, isLoading]);


//   useEffect(() => {
//     const loadSizeViewLabel = async () => {
//       const parts = pathname.split("/").filter(Boolean);
//       const langCodes = ["en", "ar", "fr"];
//       const cleanedParts = langCodes.includes(parts[0])
//         ? parts.slice(1)
//         : parts;

//       const last = cleanedParts.at(-1);
//       const prev = cleanedParts.at(-2);
//       const beforePrev = cleanedParts.at(-3);

//       const isDashboard = pathname === '/en/dashboard' || pathname.endsWith('/dashboard');
//       if (!isDashboard) {
//         // نمسح فقط الـ breadcrumbs المخصصة (الأوردرز) لكن نستمر في إضافة العادية
//         setBreadcrumbs(prev => prev.filter(b => b.path !== null));
//       }
//       // ✅ لو الصفحة هي /dashboard/size/:id/view
//       if (last === "view" && beforePrev === "size") {
//         const sizeId = prev;

//         try {
//           const res = await fetch(
//             `${apiBaseUrl}/v1/call-center/size/${sizeId}?api_token=${token}`
//           );

//           const result = await res.json();

//           const data = result.response.data;
//           const name = data?.name_en || `Size ${sizeId} View`;

//           console.log("data", data);
//           console.log("name", name);
//           setBreadcrumbs((prev) => {
//             const existingIndex = prev.findIndex((b) => b.path === pathname);
//             if (existingIndex !== -1) {
//               return prev.slice(0, existingIndex + 1);
//             }
//             return [...prev, { path: pathname, label: `${name} View` }];
//           });
//         } catch (e) {
//           console.error("Error fetching size:", e);
//         }
//         return;
//       }

//       // باقي logic الـ breadcrumbs العادي
//       // if (!pathname || isLoading || !Menus?.length) return;
//       if (!pathname || isLoading ) return;

//       setBreadcrumbs((prev) => {
//         const existingIndex = prev.findIndex((b) => b.path === pathname);
//         if (existingIndex !== -1) {
//           return prev.slice(0, existingIndex + 1);
//         }

//         const label = getSmartLabel(pathname, Menus, Sections, Items);
//         return [...prev, { path: pathname, label }];
//       });
//     };

//     loadSizeViewLabel();
//   }, [pathname, Menus, isLoading, Sections, Items]);
//   // جوة BreadcrumbHistoryProvider
//   // في BreadcrumbHistoryProvider
//   const addCustomBreadcrumb = (label) => {
//     // ما نضيفش "Total Orders" عشان ميظهرش
//     if (label.includes("Total Orders")) {
//       return; // ما نضيفش حاجة
//     }

//     setBreadcrumbs((prev) => {
//       const exists = prev.find((b) => b.label === label);
//       if (exists) return prev; // لو موجود خلاص

//       return [...prev, { path: null, label }];
//     });
//   };
//   const clearCustomBreadcrumbs = () => {
//     setBreadcrumbs(prev => {
//       // نمسح كل الـ breadcrumbs المخصصة (اللي مالهاوش path)
//       return prev.filter(b => b.path !== null);
//     });
//   };


//   return (
//     <BreadcrumbContext.Provider value={{ breadcrumbs, addCustomBreadcrumb, clearCustomBreadcrumbs }}>
//       {children}
//     </BreadcrumbContext.Provider>
//   );
// };

// export const useBreadcrumbHistory = () => useContext(BreadcrumbContext);

// const getSmartLabel = (pathname, Menus, Sections, Items) => {
//   const parts = pathname.split("/").filter(Boolean);
//   const langCodes = ["en", "ar", "fr"];
//   const cleanedParts = langCodes.includes(parts[0]) ? parts.slice(1) : parts;

//   const last = cleanedParts[cleanedParts.length - 1];
//   const prev = cleanedParts[cleanedParts.length - 2];
//   const beforePrev = cleanedParts[cleanedParts.length - 3];

//   // لو API وقع أو البيانات مش موجودة → fallback
//   const safeMenuLabel = (id) => Menus?.find((m) => m.id === Number(id))?.name_en || `Menu ${id}`;
//   const safeSectionLabel = (id) => Sections?.find((s) => s.id === Number(id))?.name_en || `Section ${id}`;
//   const safeItemLabel = (id) => Items?.find((i) => i.id === Number(id))?.name_en || `Item ${id}`;

//   if (last === "view") {
//     const id = prev;
//     const type = beforePrev;
//     if (type === "menu") return safeMenuLabel(id) + " View";
//     if (type === "section") return safeSectionLabel(id) + " View";
//     if (type === "item") return safeItemLabel(id) + " View";
//   }

//   if (prev === "menu") return safeMenuLabel(last);
//   if (prev === "section") return safeSectionLabel(last);
//   if (prev === "item") return safeItemLabel(last);

//   // لو مفيش أي match → fallback للاسم نفسه
//   return formatLabel(last);
// };

// const formatLabel = (label) => {
//   if (label === "dashboard") return "Dashboard";
//   return label.charAt(0).toUpperCase() + label.slice(1);
// };
// const BreadcrumbContext = createContext();

// export const BreadcrumbHistoryProvider = ({ children }) => {
//   const { apiBaseUrl } = useSubdomin();
//   const token = localStorage.getItem("token");
//   const pathname = usePathname();
//   const [breadcrumbs, setBreadcrumbs] = useState([]);


//   const getBreadcrumbData = () => {
//     const parts = pathname.split("/").filter(Boolean);
//     const langCodes = ["en", "ar", "fr"];
//     const cleanedParts = langCodes.includes(parts[0]) ? parts.slice(1) : parts;

//     const last = cleanedParts.at(-1);
//     const prev = cleanedParts.at(-2);
//     const beforePrev = cleanedParts.at(-3);

//     // الحالات الأساسية
//     if (prev === "restaurant" && last && !isNaN(last)) {
//       return { type: "restaurant", id: last };
//     }
//     if (prev === "menu" && last && !isNaN(last)) {
//       return { type: "menu", id: last };
//     }
//     if (prev === "section" && last && !isNaN(last)) {
//       return { type: "section", id: last };
//     }
//     if (beforePrev === "section" && prev && !isNaN(prev) && last === "view") {
//       return { type: "section", id: prev };
//     }

//     return null;
//   };


//   const breadcrumbData = getBreadcrumbData();

//   const { data: dynamicData, isLoading, error } = useQuery({
//     queryKey: ["breadcrumb", breadcrumbData?.type, breadcrumbData?.id],
//     queryFn: async () => {
//       if (!breadcrumbData || !token || !apiBaseUrl) return null;

//       const { type, id } = breadcrumbData;

//       let url = "";
//       switch (type) {
//         case "restaurant":
//           url = `${apiBaseUrl}/v1.1.0/admin/restaurants/${id}?api_token=${token}`;
//           break;
//         case "menu":
//           url = `${apiBaseUrl}/v1.1.0/admin/menus/${id}?api_token=${token}`;
//           break;
//         case "section":
//           url = `${apiBaseUrl}/v1.1.0/admin/sections/${id}?api_token=${token}`;
//           break;
//         default:
//           return null;
//       }
//       console.log("🔄 Breadcrumb API Call:", url);
//   const response = await axios.get(url);
//   console.log("📦 Full response:", response.data); // غيرنا هنا
//   console.log("🎯 Extracted data:", response.data.response.data); 

//       return response.data.response.data;
//     },
//     enabled: !!breadcrumbData && !!token && !!apiBaseUrl,
//     staleTime: 5 * 60 * 1000, 
//   });


// useEffect(() => {
//   if (!pathname) return;

//   const resetPaths = [
//     "/en/dashboard",
//     "/en/dashboard/create-order", 
//     "/en/dashboard/menus",
//     "/en/dashboard/sections",
//     "/en/dashboard/items",
//     "/en/dashboard/restaurants",
//   ];

//   console.log("🔄 useEffect running:", { 
//     dynamicData, 
//     breadcrumbData, 
//     isLoading,
//     hasBreadcrumbData: !!breadcrumbData
//   });

//   // لو مفيش breadcrumbData (يعني صفحة عادية)، استخدم الfallback مباشرة
//   if (!breadcrumbData) {
//     const label = getFallbackLabel(pathname);
//     setBreadcrumbs((prev) => {
//       if (resetPaths.includes(pathname)) {
//         return [{ path: pathname, label }];
//       }
//       const existingIndex = prev.findIndex((crumb) => crumb.path === pathname);
//       if (existingIndex !== -1) {
//         return prev.slice(0, existingIndex + 1);
//       }
//       return [...prev, { path: pathname, label }];
//     });
//     return;
//   }

//   // لو في breadcrumbData (صفحة ديناميكية)
//   if (isLoading) {
//     // لو لسة في loading، استخدم loading label
//     const label = "Loading...";
//     setBreadcrumbs((prev) => {
//       const existingIndex = prev.findIndex((crumb) => crumb.path === pathname);
//       if (existingIndex !== -1) {
//         const newCrumbs = [...prev.slice(0, existingIndex), { path: pathname, label }];
//         return newCrumbs;
//       }
//       return [...prev, { path: pathname, label }];
//     });
//   } else if (dynamicData) {
//     // لما البيانات تيجي، استخدم الاسم الحقيقي
//     const label = dynamicData.name_en || dynamicData.name || `Restaurant ${breadcrumbData?.id}`;
//     console.log("✅ Setting label from API:", label);
    
//     setBreadcrumbs((prev) => {
//       const existingIndex = prev.findIndex((crumb) => crumb.path === pathname);
//       if (existingIndex !== -1) {
//         const newCrumbs = [...prev.slice(0, existingIndex), { path: pathname, label }];
//         return newCrumbs;
//       }
//       return [...prev, { path: pathname, label }];
//     });
//   } else if (!isLoading && !dynamicData) {
//     // لو الloading خلص ومفيش بيانات (API فشل)
//     const label = getFallbackLabel(pathname);
//     setBreadcrumbs((prev) => {
//       const existingIndex = prev.findIndex((crumb) => crumb.path === pathname);
//       if (existingIndex !== -1) {
//         const newCrumbs = [...prev.slice(0, existingIndex), { path: pathname, label }];
//         return newCrumbs;
//       }
//       return [...prev, { path: pathname, label }];
//     });
//   }
// }, [pathname, dynamicData, isLoading, breadcrumbData]); // كل الdependencies المهمة
//  const getFallbackLabel = (path) => {
//   const parts = path.split("/").filter(Boolean);
//   const lastPart = parts.at(-1);
  
//   const labelMap = {
//     "dashboard": "Dashboard",
//     "restaurants": "Restaurants", 
//     "menus": "Menus",
//     "sections": "Sections",
//     "items": "Items",
//     "create-order": "Create Order"
//   };

//   // حالة خاصة للمطعم
//   if (path.includes("/restaurant/") && !isNaN(lastPart)) {
//     return `Restaurant ${lastPart}`;
//   }

//   return labelMap[lastPart] || formatLabel(lastPart);
// };
//   const formatLabel = (label) => {
//     if (!label) return "";
//     return label.charAt(0).toUpperCase() + label.slice(1).replace(/-/g, " ");
//   };

//   const addCustomBreadcrumb = (label) => {
//     if (label.includes("Total Orders")) return;

//     setBreadcrumbs((prev) => {
//       const exists = prev.find((b) => b.label === label);
//       return exists ? prev : [...prev, { path: null, label }];
//     });
//   };

//   const clearCustomBreadcrumbs = () => {
//     setBreadcrumbs(prev => prev.filter(b => b.path !== null));
//   };
// console.log("📊 Breadcrumb Data Loaded:", {
//   dynamicData,
//   isLoading, 
//   hasData: !!dynamicData,
//   dataStructure: dynamicData ? Object.keys(dynamicData) : 'no data'
// });
//   return (
//     <BreadcrumbContext.Provider value={{
//       breadcrumbs,
//       addCustomBreadcrumb,
//       clearCustomBreadcrumbs
//     }}>
//       {children}
//     </BreadcrumbContext.Provider>
//   );
// };
const BreadcrumbContext = createContext();

export const BreadcrumbHistoryProvider = ({ children }) => {
  const { apiBaseUrl } = useSubdomin();
  const token = localStorage.getItem("token");
  const pathname = usePathname();
  const [breadcrumbs, setBreadcrumbs] = useState([]);

  // 🔥 1. تحديد الـbreadcrumb data بطريقة أنظف
  const breadcrumbInfo = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    const langCodes = ["en", "ar", "fr"];
    const cleanedParts = langCodes.includes(parts[0]) ? parts.slice(1) : parts;

    const [last, prev, beforePrev] = cleanedParts.slice(-3).reverse();

    const routes = {
      restaurant: prev === "restaurant" && !isNaN(last),
      menu: prev === "menu" && !isNaN(last),
      section: (prev === "section" && !isNaN(last)) || 
               (beforePrev === "section" && !isNaN(prev) && last === "view")
    };

    if (routes.restaurant) return { type: "restaurant", id: last };
    if (routes.menu) return { type: "menu", id: last };
    if (routes.section) return { type: "section", id: prev === "section" ? last : prev };

    return null;
  }, [pathname]);

  // 🔥 2. fetch البيانات بطريقة مباشرة
  const { data: fetchedData, isLoading } = useQuery({
    queryKey: ["breadcrumb", breadcrumbInfo?.type, breadcrumbInfo?.id],
    queryFn: async () => {
      if (!breadcrumbInfo || !token || !apiBaseUrl) return null;

      const { type, id } = breadcrumbInfo;
      const endpoints = {
        restaurant: `restaurants/${id}`,
        menu: `menus/${id}`,
        section: `sections/${id}`
      };

      const url = `${apiBaseUrl}/v1.1.0/admin/${endpoints[type]}?api_token=${token}`;
      const response = await axios.get(url);
      return response.data.response.data;
    },
    enabled: !!breadcrumbInfo && !!token && !!apiBaseUrl,
    staleTime: 5 * 60 * 1000,
  });

  // 🔥 3. تحديد الـlabel بطريقة ذكية
  const currentLabel = useMemo(() => {
    if (isLoading && breadcrumbInfo) return "Loading...";
    
    if (fetchedData) {
      return fetchedData.name_en || fetchedData.name || `${breadcrumbInfo.type} ${breadcrumbInfo.id}`;
    }
    
    // Fallback للصفحات العادية
    return getFallbackLabel(pathname);
  }, [fetchedData, isLoading, breadcrumbInfo, pathname]);

  // 🔥 4. إدارة الـbreadcrumbs بطريقة بسيطة
  useEffect(() => {
    if (!pathname) return;

    const resetPaths = [
      "/en/dashboard", "/en/dashboard/create-order", 
      "/en/dashboard/menus", "/en/dashboard/sections",
      "/en/dashboard/items", "/en/dashboard/restaurants",
    ];

    setBreadcrumbs(prev => {
      // Reset للصفحات الرئيسية
      if (resetPaths.includes(pathname)) {
        return [{ path: pathname, label: currentLabel }];
      }

      // إزالة الـbreadcrumb الحالي إذا موجود وإضافته بالبيانات الجديدة
      const filtered = prev.filter(crumb => crumb.path !== pathname);
      return [...filtered, { path: pathname, label: currentLabel }];
    });
  }, [pathname, currentLabel]);

  // 🔥 5. الدوال المساعدة
  const getFallbackLabel = (path) => {
    const lastPart = path.split("/").filter(Boolean).at(-1);
    const labelMap = {
      "dashboard": "Dashboard", "restaurants": "Restaurants", 
      "menus": "Menus", "sections": "Sections", 
      "items": "Items", "create-order": "Create Order"
    };

    if (path.includes("/restaurant/") && !isNaN(lastPart)) {
      return `Restaurant ${lastPart}`;
    }

    return labelMap[lastPart] || lastPart?.charAt(0)?.toUpperCase() + lastPart?.slice(1)?.replace(/-/g, " ") || "";
  };

  const addCustomBreadcrumb = (label) => {
    if (label.includes("Total Orders")) return;
    setBreadcrumbs(prev => 
      prev.some(b => b.label === label) ? prev : [...prev, { path: null, label }]
    );
  };

  const clearCustomBreadcrumbs = () => {
    setBreadcrumbs(prev => prev.filter(b => b.path !== null));
  };

  return (
    <BreadcrumbContext.Provider value={{ 
      breadcrumbs, 
      addCustomBreadcrumb, 
      clearCustomBreadcrumbs 
    }}>
      {children}
    </BreadcrumbContext.Provider>
  );
};
export const useBreadcrumbHistory = () => useContext(BreadcrumbContext);
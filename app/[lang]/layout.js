// "use client";
// import "@/assets/scss/globals.scss";
// import "@/assets/scss/theme.scss";
// import { Inter } from "next/font/google";
// import { useEffect } from "react";
// import { useDispatch } from "react-redux";
// import { setLanguage } from "@/store/slices/languageSlice";
// import { metadata } from "./metadata";
// import { Toaster } from "react-hot-toast";
// import Cookies from "js-cookie";
// import { redirect } from "next/navigation";
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import "./components/main.css";
// const inter = Inter({ subsets: ["latin"] });
// const queryClient = new QueryClient();
// export default function RootLayout({ children, params: { lang } }) {
//   return (
//     <ReduxProvider>
//       <QueryClientProvider client={queryClient}>
//         <LayoutContent lang={lang}>{children}</LayoutContent>
//       </QueryClientProvider>
//     </ReduxProvider>
//   );
// }

// function LayoutContent({ lang, children }) {

//   const dispatch = useDispatch();

//   useEffect(() => {
//     const savedLanguage = Cookies.get("lang") || "ar";

//     dispatch(setLanguage(savedLanguage));

//     if (lang !== savedLanguage) {
//       redirect(`/${savedLanguage}/dashboard`);
//     }
//   }, [dispatch, lang]);

//   return (
//     <html lang={lang}>
//       <head>
//         <title>{metadata.title.default}</title>
//         <meta name="description" content={metadata.description} />
//       </head>
//       <body className={`${inter.className} `}>
//         <AuthProvider>
//           <TanstackProvider>
//             <Providers>
//               <LanguageProvider>
//                 <DirectionProvider lang={lang}>
//                   {children}
//                   {/* <Toaster /> */}
//                 </DirectionProvider>
//               </LanguageProvider>
//             </Providers>
//           </TanstackProvider>
//         </AuthProvider>
//       </body>
//     </html>
//   );
// }

"use client";
import "./components/main.css";
import "@/assets/scss/globals.scss";
import "@/assets/scss/theme.scss";
import "simplebar-react/dist/simplebar.min.css";
import "flatpickr/dist/themes/light.css";
import Cookies from "js-cookie";
import { Inter } from "next/font/google";
import { metadata } from "./metadata";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import Providers from "@/provider/providers";
import AuthProvider from "@/provider/auth.provider";
import { LanguageProvider } from "@/provider/LanguageContext";
import DirectionProvider from "@/provider/direction.provider";
import { SubdominProvider } from "@/provider/SubdomainContext";
import { TokenProvider } from "@/provider/TokenContext";
import { getDictionary } from "../dictionaries";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setLanguage } from "@/store/slices/languageSlice";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { usePathname } from "next/navigation";
import { useSidebar } from "@/store";
const inter = Inter({ subsets: ["latin"] });
const queryClient = new QueryClient();

export default function RootLayout({ children, params: { lang } }) {

  return (
    <QueryClientProvider client={queryClient}>
      <TokenProvider>
        <SubdominProvider>
          <LayoutContent lang={lang}>{children}</LayoutContent>
        </SubdominProvider>
      </TokenProvider>
    </QueryClientProvider>
  );
}

function LayoutContentComponent({ lang, children }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const prevPath = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const closedBySystem = useRef(false);
  const alreadyCollapsedOnce = useRef(false);
  const { collapsed, setCollapsed } = useSidebar();
  useEffect(() => {
    const savedLanguage = lang || localStorage.getItem("language");
    const loadDictionary = async () => {
      try {
        const dictionary = await getDictionary(savedLanguage);
        localStorage.setItem("dictionary", JSON.stringify(dictionary));
        dispatch(setLanguage(savedLanguage));
      } catch (error) {
        console.error("Failed to load dictionary:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadDictionary();
  }, [lang, dispatch]);


  useEffect(() => {
    // لو خرج من صفحة create-order
    if (pathname !== `/${lang}/dashboard/edit-order`) {
      localStorage.removeItem("order");
    }
  }, [pathname]);

  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);
  useEffect(() => {
    const createOrderPath = `/${lang}/dashboard/create-order`;
    const editOrderPath = `/${lang}/dashboard/edit-order`;

    const isCreateOrEditPage =
      pathname === createOrderPath || pathname === editOrderPath;
    const wasCreateOrEditPage =
      prevPath.current === createOrderPath ||
      prevPath.current === editOrderPath;

    if (isCreateOrEditPage && !alreadyCollapsedOnce.current) {
      if (!collapsed) {
        setCollapsed(true);
        closedBySystem.current = true;
      }
    }

    else if (wasCreateOrEditPage && closedBySystem.current) {
      setCollapsed(false);
      closedBySystem.current = false;
    }

    prevPath.current = pathname;
  }, [pathname, lang, collapsed, setCollapsed]);
  useEffect(() => {
    if (!hydrated) return;

    const createOrderPath = `/${lang}/dashboard/create-order`;
    const editOrderPath = `/${lang}/dashboard/edit-order`;

    const isCreateOrEditPage =
      pathname === createOrderPath || pathname === editOrderPath;
    const wasCreateOrEditPage =
      prevPath.current === createOrderPath || prevPath.current === editOrderPath;

    if (isCreateOrEditPage && !alreadyCollapsedOnce.current) {
      if (!collapsed) {
        setCollapsed(true);
        closedBySystem.current = true;
      }
    } else if (wasCreateOrEditPage && closedBySystem.current) {
      setCollapsed(false);
      closedBySystem.current = false;
    }

    prevPath.current = pathname;
  }, [pathname, lang, hydrated, collapsed, setCollapsed]);

  return (
    <>
      <head>
        <title>{metadata.title.default}</title>
        <meta name="description" content={metadata.description} />
      </head>
      <body className={`${inter.className}`}>
        <AuthProvider>
          <Providers>
            <LanguageProvider>
              <DirectionProvider lang={lang}>
                {children}
                {/* <Toaster /> */}
              </DirectionProvider>
            </LanguageProvider>
          </Providers>
        </AuthProvider>
      </body>
    </>
  );
}
const LayoutContent = React.memo(LayoutContentComponent);

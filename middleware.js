// import { NextResponse } from "next/server";
// import { cookies } from "next/headers";
// export function middleware(req) {
//   const languageCookie = cookies().get("language");
//   const language = languageCookie ? languageCookie.value : "en";
//   const accessToken = cookies().get("token");
//   const allowedPathsCookie = cookies().get("allowed_paths");
//   const firstPathCookie = cookies().get("first_p");
//   const firstPath = firstPathCookie ? JSON.parse(firstPathCookie.value) : "/en";
//   const currentPath = req.nextUrl.pathname;
//   const url = req.nextUrl.clone();
//   if (currentPath === "/dashboard") {
//     return NextResponse.redirect(new URL(`/${language}/dashboard`, req.url));
//   }
//   if (currentPath.includes("/dashboard") && !accessToken) {
//     return NextResponse.redirect(new URL(`/${language}/login`, req.url));
//   }

//   if (currentPath.includes(`/${language}/login`) && accessToken) {
//     return NextResponse.redirect(new URL(`${firstPath}`, req.url));
//   }
//   if (url.pathname === "/") {
//     if (accessToken) {
//       url.pathname = `${firstPath}`;
//     } else {
//       url.pathname = `/${language}/login`;
//     }
//     return NextResponse.redirect(url);
//   }

//   if (language) {
//     const currentUrl = req.nextUrl.pathname;
//     const currentLanguageInUrl = currentUrl.split("/")[1];

//     if (currentLanguageInUrl !== language) {
//       const newUrl = currentUrl.replace(/^\/[^/]+/, `/${language}`);
//       return NextResponse.redirect(new URL(newUrl, req.url));
//     }
//   }
//   if (allowedPathsCookie) {
//     try {
//       const allowedPaths = JSON.parse(allowedPathsCookie.value);

//       const cleanedCurrentPath = currentPath.endsWith("/")
//         ? currentPath.slice(0, -1)
//         : currentPath;

//       const isAllowed = allowedPaths.some((path) => {
//         if (path.includes("/:")) {
//           const regex = new RegExp("^" + path.replace("/:id", "/[^/]+") + "$");
//           return regex.test(cleanedCurrentPath);
//         }
//         return path === cleanedCurrentPath;
//       });

//       if (!isAllowed && cleanedCurrentPath.includes("/dashboard")) {
//         return NextResponse.rewrite(new URL(`/${language}/not-found`, req.url));
//       }

//       if (
//         !/^\/(en|ar)\/dashboard/.test(cleanedCurrentPath) &&
//         cleanedCurrentPath !== `/${language}/login`
//       ) {
//         return NextResponse.redirect(new URL(`/${language}/not-found`, req.url));
//       }

//     } catch (err) {
//       console.error("Error parsing allowed_paths cookie:", err);
//     }


//   }




//   return NextResponse.next();
// }
// export const config = {
//   matcher: ["/", "/(en|ar)/dashboard/:path*"],
// };
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export function middleware(req) {
  const languageCookie = cookies().get("language");
  const language = typeof languageCookie?.value === "string" ? languageCookie.value : "en";

  const accessToken = cookies().get("token");
  const allowedPathsCookie = cookies().get("allowed_paths");
  const firstPathCookie = cookies().get("first_p");
  const firstPath = firstPathCookie ? JSON.parse(firstPathCookie.value) : "/en";

  const currentPath = req.nextUrl.pathname;
  const url = req.nextUrl.clone();

  // ✅ لو دخل على /dashboard من غير لغة
  if (currentPath === "/dashboard") {
    return NextResponse.redirect(new URL(`/${language}/dashboard`, req.url));
  }

  // ✅ لو مش عامل login
  if (currentPath.includes("/dashboard") && !accessToken) {
    return NextResponse.redirect(new URL(`/${language}/login`, req.url));
  }

  // ✅ لو عامل login بالفعل
  if (currentPath.includes(`/${language}/login`) && accessToken) {
    return NextResponse.redirect(new URL(`${firstPath}`, req.url));
  }

  // ✅ لو فتح الصفحة الرئيسية /
  if (url.pathname === "/") {
    url.pathname = accessToken ? `${firstPath}` : `/${language}/login`;
    return NextResponse.redirect(url);
  }

  // ✅ تحقق من اللغة في المسار
  const currentLanguageInUrl = currentPath.split("/")[1];
  if (!["en", "ar"].includes(currentLanguageInUrl)) {
    return NextResponse.redirect(new URL(`/${language}${currentPath}`, req.url));
  }

  // ✅ تحقق من صلاحيات المسارات المسموح بها
  if (allowedPathsCookie) {
    try {
      const allowedPaths = JSON.parse(allowedPathsCookie.value);
      const cleanedCurrentPath = currentPath.endsWith("/")
        ? currentPath.slice(0, -1)
        : currentPath;

      const isAllowed = allowedPaths.some((path) => {
        if (path.includes("/:")) {
          const regex = new RegExp("^" + path.replace("/:id", "/[^/]+") + "$");
          return regex.test(cleanedCurrentPath);
        }
        return path === cleanedCurrentPath;
      });

      if (!isAllowed && cleanedCurrentPath.includes("/dashboard")) {
        return NextResponse.rewrite(new URL(`/${language}/not-found`, req.url));
      }

      if (
        !/^\/(en|ar)\/dashboard/.test(cleanedCurrentPath) &&
        cleanedCurrentPath !== `/${language}/login`
      ) {
        return NextResponse.redirect(new URL(`/${language}/not-found`, req.url));
      }
    } catch (err) {
      console.error("Error parsing allowed_paths cookie:", err);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/(en|ar)/dashboard/:path*",
  ],
};

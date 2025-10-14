import { NextResponse } from "next/server";
import { cookies } from "next/headers";
export function middleware(req) {
  const languageCookie =
    cookies().get("language")
  const language = languageCookie ? languageCookie.value : null;
  const accessToken = cookies().get("token");
  const currentPath = req.nextUrl.pathname;
  const url = req.nextUrl.clone();

  if (currentPath.includes("/dashboard") && !accessToken) {
    return NextResponse.redirect(new URL(`/en/login`, req.url));
  }
  if (url.pathname === "/") {
    if (accessToken) {
      url.pathname = "/en/dashboard";
    } else {
      url.pathname = "/en/login";
    }
    return NextResponse.redirect(url);
  }


  if (language) {
    const currentUrl = req.nextUrl.pathname;
    const currentLanguageInUrl = currentUrl.split("/")[1];

    if (currentLanguageInUrl !== language) {
      const newUrl = currentUrl.replace(/^\/[^/]+/, `/${language}`);
      return NextResponse.redirect(new URL(newUrl, req.url));
    }
  }
  return NextResponse.next();
}

// export const config = {
//   matcher: ["/:lang/dashboard/:path*"],
// };
export const config = {
  matcher: ["/", "/:lang/dashboard/:path*"], // يشتغل بس على الصفحة الرئيسية
};

import { NextResponse } from "next/server";
import { cookies } from "next/headers";
// const allowedSubdomains = ["carlos-delivery", "nst-new", "happyjoes_test", "thm"];
export function middleware(req) {
  // const host = req.headers.get("host") || "";
  // const url = req.nextUrl.clone();
  // if (!host.includes("localhost")) {
  //   const subdomain = host.split(".")[0];
  //   if (!allowedSubdomains.includes(subdomain)) {
  //     url.pathname = "/not-found"; // صفحة not-found اللي عندك
  //     return NextResponse.rewrite(url);
  //   }
  // }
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
  matcher: ["/"], // يشتغل بس على الصفحة الرئيسية
};

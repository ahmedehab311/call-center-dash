"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
// import { fetchSettings } from "@/store/slices/systemSlice";
import LayoutLoader from "@/components/layout-loader";
import Cookies from "js-cookie";

export default function HomePage() {
  const router = useRouter();


  const [accessToken, setAccessToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const token = localStorage.getItem("token") || Cookies.get("token");
    const currentLanguage = localStorage.getItem("language") || Cookies.get("language") || "en";

    if (token) {
      router.replace(`/${currentLanguage}/dashboard`);
    } else {
      router.replace(`/${currentLanguage}/login`);
    }
    setIsLoading(false);

  }, [router]);

  // Show loading component while fetching settings and checking the token
  if (isLoading) {
    return <LayoutLoader />;

  }

}

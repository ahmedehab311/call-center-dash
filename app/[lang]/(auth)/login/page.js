"use client";
import { useEffect, useState } from "react";
import LogInForm from "./LogInForm";
import { Icon } from "@iconify/react";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { useThemeStore } from "@/store";
import { useTheme } from "next-themes";
import { themes } from "@/config/thems";
import Language from "@/components/partials/header/language";
import Image from "next/image";
import img from "./dc50361d-502d-4fca-b4d9-0f655e9d067a.png"
import { fetchSystemRole } from "@/store/slices/systemRoleSlice";
import { useDispatch } from "react-redux";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
import { useSelector } from "react-redux";
import { menusConfig } from "@/config/menus";
import Cookies from "js-cookie";
import { useParams, useRouter } from "next/navigation";
const LoginPage = () => {
  const { theme: config, setTheme: setConfig, isRtl } = useThemeStore();
  const theme = themes.find((theme) => theme.name === config);

  const router = useRouter();
  const dispatch = useDispatch();
  const { lang } = useParams();
  const { apiBaseUrl, subdomain } = useSubdomin();
  const { setToken, setUser, token } = useAuth();

  const { roleData, loading: loadingSystemRole } = useSelector((state) => state.systemRole);

  const allowedModules = roleData?.response?.data || [];


  const { allowedPaths } = menusConfig(lang, allowedModules);
  const [firstPath, setFirstPath] = useState('')

  useEffect(() => {
    if (roleData === null && !loadingSystemRole) {
      Cookies.remove("allowed_paths");
      Cookies.remove("first_p");
      Cookies.remove("token");
      return;
    }
    if (allowedModules.length > 0) {
      const firstPath = allowedPaths[0] ? `/${lang}${allowedPaths[0]}` : `/${lang}/dashboard`;

      setFirstPath(firstPath)
      Cookies.set("allowed_paths", JSON.stringify(allowedPaths), {
        secure: false,
        sameSite: "lax",
        path: "/",
        expires: 365,
      });
      Cookies.set("first_p", JSON.stringify(firstPath), {
        secure: false,
        sameSite: "lax",
        path: "/",
        expires: 365,
      });
    }
  }, [allowedModules, roleData, loadingSystemRole]);

  useEffect(() => {
    if (apiBaseUrl) {
      dispatch(fetchSystemRole(apiBaseUrl));
    }
  }, [apiBaseUrl, dispatch]);


  useEffect(() => {
    const redirectPath = localStorage.getItem("redirectPath");
    if (token && redirectPath) {
      localStorage.removeItem("redirectPath");
      router.replace(redirectPath)
    } else if (token && !redirectPath && firstPath) {
      router.replace(firstPath);

    }
  }, [token, firstPath, router]);


  return (
    <div className="loginwrapper  bg-primary  flex  justify-center items-center">
      <div
        className="flex flex-col gap-4 justify-center bg-background my-10 p-10 2xl:my-20 m-4 w-fit overflow-hidden xl:w-[calc(100vw-80px)]   2xl:w-[calc(100vw-160px)]  2xl:px-20 2xl:py-12 rounded-3xl  
      "
      >
        <div className="relative  rounded-xl">
          <div className="flex flex-col xl:flex-row items-center w-full gap-y-12">
            <div className="basis-full xl:basis-1/2 w-full">
              <div className="w-full  xl:w-[480px]  relative z-20">
                <LogInForm subdomain={subdomain} firstPath={firstPath} apiBaseUrl={apiBaseUrl} setToken={setToken} setUser={setUser} roleData={roleData} loadingSystemRole={loadingSystemRole} allowedPaths={allowedPaths} />
              </div>
            </div>
            <div className="basis-full xl:basis-1/2 hidden xl:flex justify-end items-center relative">
              <Image
                src={img}
                alt="login image"
                layout="intrinsic"
                width={600}
                height={600}
                className="rounded-3xl object-cover w-full h-auto"
              />
            </div>



          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

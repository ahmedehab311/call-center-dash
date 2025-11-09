/* eslint-disable react-hooks/exhaustive-deps */
"use client";
import React from "react";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { useMediaQuery } from "@/hooks/use-media-query";
import crypto from "crypto";
import { useDispatch, useSelector } from "react-redux";
import { loginUser } from "../services/authService";
// import { loginUser } from "@/store/slices/authSlice";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
// import { fetchSettings } from "@/store/slices/systemSlice";
import { FaSpinner } from "react-icons/fa";
import { getDictionary } from "@/app/dictionaries.js";
import { useLanguage } from "@/provider/LanguageContext";
import img from "/public/logo.png";
import Image from "next/image";
import { useSubdomin } from "@/provider/SubdomainContext";
import LoginFormFields from "./LoginFormFields";
import { useAuth } from "@/provider/TokenContext";

const schema = z.object({
  email: z.string().email({ message: "Your email is invalid." }),
  password: z.string().min(6),
});

const LogInForm = ({ children, firstPath, setUser, setToken, apiBaseUrl, subdomain, roleData, loadingSystemRole, allowedPaths }) => {

  const router = useRouter();
  const dispatch = useDispatch();
  const { currentLang } = useLanguage();
  const [trans, setTrans] = useState({ SignIn: "Sign In" });
  const [isPending, startTransition] = React.useTransition();
  const [passwordType, setPasswordType] = React.useState("password");
  const [isVisible, setIsVisible] = React.useState(false);
  const [isLoadings, setIsLoadings] = useState(false);
  const isDesktop2xl = useMediaQuery("(max-width: 1530px)");

  const language =
    typeof window !== "undefined" ? localStorage.getItem("language") : null;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: "all",
  });

  useEffect(() => {
    const loadDictionary = async () => {
      const dictionary = await getDictionary(currentLang);
      setTrans(dictionary);
    };
    loadDictionary();
  }, [currentLang]);

  const togglePasswordType = () => {
    if (passwordType === "text") {
      setPasswordType("password");
    } else if (passwordType === "password") {
      setPasswordType("text");
    }
  };

  console.log("roleData", roleData);
  console.log("roleData?.error", roleData?.error);

  const onSubmit = async (data) => {
    setIsLoadings(true);

    // if (roleData?.error === "Tenant not found") {
    //   toast.error(`${subdomain} does not exist`);
    //   setIsLoadings(false);
    //   return;
    // }

    const { email, password } = data;

    try {
      const result = await loginUser({ email, password, apiBaseUrl, subdomain });
      if (!result.success) {
        toast.error("Login failed!");
        setIsLoadings(false);
        return;
      }
      if (!allowedPaths || !firstPath || !roleData || roleData?.error?.errorCode) {
        toast.error("Permissions data missing. Cannot login.");
        setIsLoadings(false); 
        return;
      } else {
        router.push(`${firstPath}`);
        if (!language) localStorage.setItem("language", 'en');
        setToken(result.token);
        setUser(result.user);
      }


      // toast.success("Login successful!");

    } catch (error) {
      console.error("Unexpected error:", error);
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoadings(false);
      reset();
    }
  };

  return (
    <>
      <div className="w-full py-5 lg:py-8">
        <Link href="/dashboard" className="inline-block">
          {/* <SiteLogo className="h-10 w-10 2xl:w-14 2xl:h-14 text-primary" /> */}
        </Link>
        <Image src={img} width={100} height={100} alt="logo" />
        <div className="2xl:mt-5 mt-6 2xl:text-3xl text-2xl font-bold text-default-900">
          Hey {subdomain?.replace(/-/g, " ") || ""} 👋
        </div>
        <div className="2xl:text-lg text-base text-default-600 mt-2 leading-6">
          Enter the information you entered while registering.
        </div>
        <LoginFormFields
          onSubmit={handleSubmit(onSubmit)}
          register={register}
          errors={errors}
          passwordType={passwordType}
          togglePasswordType={togglePasswordType}
          isLoadings={isLoadings}
          isDesktop2xl={isDesktop2xl}
          trans={trans}
          language={language}
          loadingSystemRole={loadingSystemRole}
          subdomain={subdomain}

        />
      </div>
    </>
  );
};

export default LogInForm;

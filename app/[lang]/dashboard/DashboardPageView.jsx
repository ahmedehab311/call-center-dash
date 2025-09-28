"use client";
import Link from "next/link";
import { useSelector } from "react-redux";
import { useTranslation } from "/provider/TranslationProvider";
import Image from "next/image";
import ReactPaginate from "react-paginate";
import { useEffect, useState } from "react";
import OrdersType from "./ordersTypes/OrdersType";
import Cookies from "js-cookie";
// import "@/app/[lang]/sections/index.css";
function DashboardPageView() {

  const [token, setToken] = useState(null);
  const [language, setLanguage] = useState("en");

  useEffect(() => {
    const t = localStorage.getItem("token") || Cookies.get("token");
    const lang = localStorage.getItem("language") || Cookies.get("language") || "en";

    setToken(t);
    setLanguage(lang);

    if (!t) {
      window.location.replace(`/${lang}/login`);
    }
  }, []);

  if (!token) {
    return <div>Loading...</div>; // لحد ما يحصل check للتوكين
  }
  // const [isEditMode, setIsEditMode] = useState(false);
  return (
    <>
      <OrdersType />
    </>
  );
}

export default DashboardPageView;

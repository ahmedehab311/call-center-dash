"use client";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import StatCard from "./StatCard";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchOrders, fetchUserByPhoneAndId } from "./apisOrders";
// import UserDeviceReport from "./SourceReport";
// import PickupReport from "./pickupReport";
// import BranchesReport from "./BranchesReport";
import TableOrder from "./tableOrder/TableOrder";
import "./index.css";
import { useSession } from "@/provider/SessionContext";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";
import { useOrder } from "@/hooks/OrderContext";
import { usePathname } from "next/navigation";
import { useAuth } from "@/provider/TokenContext";
import { getStats } from "./getStats";
import ChartsSection from "./components/ChartsSection";


function OrdersType() {
  const pathname = usePathname();
  const { addCustomBreadcrumbs, clearCustomBreadcrumbs } = useBreadcrumbHistory();
  const { apiBaseUrl } = useSubdomin();
  const isOnline = useOnlineStatus();
  const { selectedStatus, setSelectedStatus } = useOrder();
  const dayNumber = process.env.NODE_ENV === "development" ? 7 : 1
  const [selectedDayNumber, setSelectedDayNumber] = useState(dayNumber);
  // const [token, setToken] = useState(null);

  const { token } = useAuth();

  // if (process.env.NODEaENV === "development") {
  //   console.log("token", token);
  // }
  const {
    data: orders,
    isLoading: isLoadingorders,
    isError: errororders,
    error,
  } = useQuery({
    queryKey: ["ordersList", selectedDayNumber],
    queryFn: () => fetchOrders(token, apiBaseUrl, selectedDayNumber),
    enabled: !!token,
    retry: false,
    refetchOnReconnect: true,
    onSuccess: (orders) => {
      const message = orders?.data?.message;

      if (
        typeof message === "string" &&
        message.toLowerCase().includes("invalid token")
      ) {
        toast.error("Session expired. Please login again.");
        localStorage.removeItem("token");
        window.location.href = "/login";
        return;
      }
      setAllOrders(orders.data.data);
      setDisplayOrders(orders.data.data);
    },
  });
  const [orderIdOrPhone, setOrderIdOrPhone] = useState("");
  const [searchTrigger, setSearchTrigger] = useState(false);


  const {
    data: searchUser,
    isLoading: isLoadingSearchUser,
    isError: errorUserSearchUser,
    refetch: refetchSearchUser,
  } = useQuery({
    queryKey: ["userSearch", orderIdOrPhone],
    queryFn: () => fetchUserByPhoneAndId(orderIdOrPhone, token, apiBaseUrl),
    enabled: false,
    retry: false,
    refetchOnReconnect: true,
    // cacheTime: 0,
    // staleTime: 0,
  });

  const { handleInvalidToken } = useSession();


  if (error?.message === "Invalid token") {
    handleInvalidToken();
  }
  // const stats = getStats(orders);
  const stats = useMemo(() => getStats(orders), [orders])

  const language =
    typeof window !== "undefined" ? localStorage.getItem("language") : null;

  useEffect(() => {

    if (pathname === "/en/dashboard") {
      setSelectedStatus("Total");
    }
  }, [pathname]);
  // selectedStatus === "Total" && 
  return (
    <>

      {isOnline && (
        <>
          <ChartsSection
            orders={orders}
            isLoadingorders={isLoadingorders}
            errororders={errororders}
            selectedStatus={selectedStatus}
          />

        </>
      )}

      {isOnline ? (
        // <div className="w-full  mb-5">
        //   <div className={selectedStatus === "Total" ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" : "flex flex-wrap gap-4"}>
        //     {stats.map((stat, index) => (
        //       <StatCard
        //         key={index}
        //         icon={stat.icon}
        //         number={stat.number}
        //         label={stat.label}
        //         onClick={() => {
        //           if (stat.statusKey === "Total") {
        //             setSelectedStatus("Total");
        //             clearCustomBreadcrumbs();
        //           } else {
        //             setSelectedStatus(stat.statusKey);
        //             clearCustomBreadcrumbs();
        //             // addCustomBreadcrumbs(`${stat.label} Orders`);
        //             addCustomBreadcrumbs(`${stat.label}`);
        //           }
        //         }}
        //         color={stat.color}
        //         borderColor={stat.borderColor}
        //         language={language}
        //         errororders={errororders}
        //         isLoadingorders={isLoadingorders}
        //         selectedStatus={selectedStatus}
        //         setSelectedStatus={setSelectedStatus}
        //         statusKey={stat.statusKey}
        //       />
        //     ))}
        //   </div>

        // </div>

        <div className="w-full mb-5">
          <div
            className={
              selectedStatus === "Total"
                ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                : "flex flex-wrap gap-4"
            }
          >
            {isLoadingorders
              ? Array.from({ length: stats.length }).map((a, i) => (
                <div
                  key={i}
                  className={`flex items-center justify-between flex-1 ${selectedStatus === "Total" ? "p-6" : "p-3"
                    } rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse shadow-sm`}
                >
                  <div className="flex flex-col text-left w-full">
                    <div
                      className={`${selectedStatus === "Total" ? "h-6 w-16" : "h-4 w-10"
                        } bg-gray-300 dark:bg-gray-700 rounded mb-2`}
                    />
                    <div className="h-3 w-20 bg-gray-300 dark:bg-gray-700 rounded" />
                  </div>
                  <div
                    className={`${selectedStatus === "Total" ? "w-8 h-8" : "w-4 h-4"
                      } bg-gray-300 dark:bg-gray-700 rounded-full`}
                  />
                </div>
              ))
              : stats.map((stat, index) => (
                <StatCard
                  key={index}
                  icon={stat.icon}
                  number={stat.number}
                  label={stat.label}
                  onClick={() => {
                    if (stat.statusKey === "Total") {
                      setSelectedStatus("Total");
                      clearCustomBreadcrumbs();
                    } else {
                      setSelectedStatus(stat.statusKey);
                      clearCustomBreadcrumbs();
                      addCustomBreadcrumbs(`${stat.label}`);
                    }
                  }}
                  color={stat.color}
                  borderColor={stat.borderColor}
                  language={language}
                  errororders={errororders}
                  isLoadingorders={isLoadingorders}
                  selectedStatus={selectedStatus}
                  setSelectedStatus={setSelectedStatus}
                  statusKey={stat.statusKey}
                />
              ))}
          </div>
        </div>

      ) : (
        <div className="flex justify-center items-center h-40 w-full text-lg  text-red-500 ">
          🚨 Internet disconnected
        </div>
      )
      }

      <div>
        <Card className="h-full p-3">
          <TableOrder
            orders={orders}
            stats={stats}
            selectedStatus={selectedStatus}
            selectedDayNumber={selectedDayNumber}
            setSelectedDayNumber={setSelectedDayNumber}
            errororders={errororders}
            isLoadingorders={isLoadingorders}
            isLoadingSearchUser={isLoadingSearchUser}
            errorUserSearchUser={errorUserSearchUser}
            orderIdOrPhone={orderIdOrPhone}
            setOrderIdOrPhone={setOrderIdOrPhone}
            searchTrigger={searchTrigger}
            setSearchTrigger={setSearchTrigger}
            searchUser={searchUser}
            refetchSearchUser={refetchSearchUser}
            isOnline={isOnline}
          />
        </Card>
      </div>
    </>
  );
}

export default OrdersType;

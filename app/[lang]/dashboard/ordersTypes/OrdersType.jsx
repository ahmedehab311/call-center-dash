import { useEffect, useState } from "react";
import StatCard from "./StatCard";

import { useSubdomin } from "@/provider/SubdomainContext";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fetchOrders, fetchUserByPhoneAndId } from "./apisOrders";
import UserDeviceReport from "./SourceReport";
import PickupReport from "./pickupReport";
import BranchesReport from "./BranchesReport";
import TableOrder from "./tableOrder/TableOrder";
import "./index.css";
import { useSession } from "@/provider/SessionContext";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";
import { useOrder } from "@/hooks/OrderContext";
import { usePathname } from "next/navigation";
import { useAuth } from "@/provider/TokenContext";
import { getStats } from "@/lib/utils";
function OrdersType() {
  const pathname = usePathname();
  const { addCustomBreadcrumbs, clearCustomBreadcrumbs } = useBreadcrumbHistory();
  const { apiBaseUrl } = useSubdomin();
  const isOnline = useOnlineStatus();
  const { selectedStatus, setSelectedStatus } = useOrder();
  const [selectedDayNumber, setSelectedDayNumber] = useState(1);
  // const [token, setToken] = useState(null);

  const { token } = useAuth();

  // if (process.env.NODE_ENV === "development") {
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
    // cacheTime: 0,
    // staleTime: 0,
  });
  // useEffect(() => {
  //   const storedToken = localStorage.getItem("token");
  //   if (storedToken) {
  //     setToken(storedToken);
  //   }
  // }, []);
  const { handleInvalidToken } = useSession();


  if (error?.message === "Invalid token") {
    handleInvalidToken();
  }
  const stats = getStats(orders);
  const language =
    typeof window !== "undefined" ? localStorage.getItem("language") : null;

  useEffect(() => {
    // لو رجعت للداشبورد نفسها، رجّعها على Total
    if (pathname === "/en/dashboard") {
      setSelectedStatus("Total");
    }
  }, [pathname]);
  return (
    <>

      {selectedStatus === "Total" && isOnline && orders?.total?.count > 0 && (
        <>
          {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 w-full mt-3 mb-5 "> */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 w-full mt-3 mb-5">
            <Card >
              <CardHeader className="border-none p-4 pb-1 text-primary font-semibold">Order Source</CardHeader>
              <CardContent className="p-2 pt-0">
                <div className="dashtail-legend ">
                  <UserDeviceReport
                    orders={orders}
                    errororders={errororders}
                    isLoadingorders={isLoadingorders}
                  />
                </div>
              </CardContent>
            </Card>

            <Card >
              <CardHeader className="border-none p-4 pb-1 text-primary font-semibold">Delivery Types</CardHeader>
              <CardContent className="p-2 pt-0">
                <div className="dashtail-legend">
                  <PickupReport
                    orders={orders}
                    selectedStatus={selectedStatus}
                    errororders={errororders}
                    isLoadingorders={isLoadingorders}
                    error={error}
                  />
                </div>
              </CardContent>
            </Card>

            <Card >
              <CardHeader className="border-none p-4 pb-1 text-primary font-semibold">Branches</CardHeader>
              <CardContent className="p-2 pt-0">
                <div className="dashtail-legend">
                  <BranchesReport
                    orders={orders}
                    selectedStatus={selectedStatus}
                    errororders={errororders}
                    isLoadingorders={isLoadingorders}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {isOnline ? (
        <div className="w-full  mt-3 mb-5">
          <div className={selectedStatus === "Total" ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" : "flex flex-wrap gap-4"}>
            {stats.map((stat, index) => (
              <StatCard
                key={index}
                icon={stat.icon}
                number={stat.number}
                label={stat.label}
                onClick={() => {
                  // ما نضيفش breadcrumb لـ "Total"
                  if (stat.statusKey === "Total") {
                    setSelectedStatus("Total");
                    clearCustomBreadcrumbs(); // نمسح أي أوردرز موجودة
                  } else {
                    setSelectedStatus(stat.statusKey);
                    clearCustomBreadcrumbs();
                    // addCustomBreadcrumbs(`${stat.label} Orders`);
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

      {/* الجدول */}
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

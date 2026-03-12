"use client";
import { useEffect, useRef, useState } from "react";
import { fetchViewOrder } from "../../../ordersForDashboard/apisOrders";
import { useSubdomin } from "@/provider/SubdomainContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import BasicTable from "./components/BasicTable";
import TransactionsForOrder from "./components/TransactionsForOrder";
import Select from "react-select";
import { useTheme } from "next-themes";
import { selectStyles } from "@/lib/utils";
import { fetchBranches } from "@/app/[lang]/dashboard/[orderType]/apICallCenter/ApisCallCenter";
import { useQuery } from "@tanstack/react-query";
import {
  updateStatusOrder,
  updatebranchOrder,
  getDeliveries,
  updateDelivery
} from "./ApisOrder";
import { toast } from "react-hot-toast";
import { useVoidOrder } from "@/hooks/useVoidOrder";
import { useAuth } from "@/provider/TokenContext";
import { Button } from "@/components/ui/button";
import ComplaneOrder from "./components/ComplainOrder";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useSession } from "@/provider/SessionContext";
import { useOneSectionById } from "../../../sections/apisSection";
import OrderAudit from "./components/orderAudit/orderAudit";
export default function OrderViewPage({ params }) {
  const { orderId } = params;
  const { apiBaseUrl } = useSubdomin();
  const { token } = useAuth();
  const { theme, color } = useThemeColor();
  const language =
    typeof window !== "undefined" ? localStorage.getItem("language") : null;
  const dispatcherRef = useRef(null);

  const [order, setOrder] = useState([]);
  const [OrderDetails, setOrderDetails] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState([]);
  const [OrderDetailsItem, setOrderDetailsItem] = useState([]);
  const [orderorderId, setOrderorderId] = useState(null);
  const [orderorderCode, setOrderorderCode] = useState(null);
  const [complaintData, setComplaintData] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [userId, setUserId] = useState(null);
  const [deliveryType, setDeliveryType] = useState(null);


  const {
    data: branches,
    isLoadingBranches,
    errorBranches,
    refetch: refetchBranches,
  } = useQuery({
    queryKey: [
      "BranchesList",
      OrderDetails?.restaurant_id,
      OrderDetails?.area_id,
    ],
    queryFn: () =>
      fetchBranches(
        OrderDetails?.restaurant_id,
        OrderDetails?.area_id,
        token,
        apiBaseUrl
      ),
    retry: false,
    refetchOnReconnect: true,
    enabled:
      !!OrderDetails?.restaurant_id &&
      !!OrderDetails?.area_id &&
      !!token,
  });


  const {
    data: Deliveries,
    isLoading: isLoadingDeliveries,
    error: errorDeliveries,
    refetch: refetchDeliveries,
  } = useQuery({
    queryKey: ["DeliveriesList"],
    queryFn: () => getDeliveries(apiBaseUrl, token),
    enabled: !!token,
    retry: false,
    refetchOnReconnect: true,
  });

  const [branchOptions, setBranchOptions] = useState([]);
  const [DeliveryOptions, setDeliveryOptions] = useState([]);
  const [statusOptions, setstatusOptions] = useState([
    { value: "Pending", label: "Pending" },
    { value: "Processing", label: "Processing" },
    { value: "In-way", label: "In way" },
    { value: "Delivered", label: "Delivered" },
    { value: "Canceled", label: "Canceled" },
    { value: "Rejected", label: "Rejected" },
  ]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [pendingStatus, setPendingStatus] = useState(null)
  const [pendingComplaintStatus, setPendingComplaintStatus] = useState(null)

  const {
    data: ViewOrder,
    isLoading: isLoadingViewOrder,
    error: errorViewOrder,
    refetch: refetchViewOrder,
  } = useQuery({
    queryKey: ["ViewOrderList", orderId],
    queryFn: () => fetchViewOrder(token, apiBaseUrl, orderId),
    enabled: !!token && !!orderId,
    retry: false,
    refetchOnReconnect: true,
  });
  // console.log("orderorderId", orderorderId)
  const {
    data: orderAudit,
    isLoading: isLoadingOrderAudit,
    error: errorOrderAudit,
    refetch: refetchOrderAudit,
  } = useOneSectionById(token, apiBaseUrl, "order-audit-trail", orderorderId);
  // console.log("orderAudit", orderAudit)
  const { handleInvalidToken } = useSession();

  if (errorViewOrder?.message === "Invalid token") {
    handleInvalidToken();
  }
  useEffect(() => {
    if (ViewOrder) {
      setOrder(ViewOrder);
      setOrderDetails(ViewOrder.details);
      setOrderDetailsItem(ViewOrder.items);

      setOrderorderId(ViewOrder.details.id)
      setOrderorderCode(ViewOrder.details.order_id)
      setComplaintData(ViewOrder.details.complaint)
      setUserId(ViewOrder.details.user_id)
      setDeliveryType(Number(ViewOrder.details.delivery_type))
    }
  }, [apiBaseUrl, orderId, token, ViewOrder]);

  const { handleVoidItems, cartItems, setCartItems, loadingVoid } = useVoidOrder({
    // selectedUser,
    userId: OrderDetails?.user?.lookup_id,
    addressId: OrderDetails?.address,
    areaId: OrderDetails?.area_id,
    delivery_type_id: OrderDetails?.delivery_type,
    branchId: OrderDetails?.branche?.id,
    status: OrderDetails?.status,
    selectedRestaurantId: Number(OrderDetails?.restaurant_id),
    token,
    apiBaseUrl,
    isEditMode: true,
    orderId,
    orderCheck: OrderDetails?.check_id,
    OrderDetailsItem,
    refetch: refetchViewOrder,
  });

  useEffect(() => {
    if (branches?.length > 0) {
      setBranchOptions(
        branches.map((branch) => ({
          value: branch.id,
          label: branch.name_en,
          priceList: branch.price_list,
          deliveryFees: branch.delivery_fees,
        }))
      );
    }
  }, [branches]);
  useEffect(() => {
    if (branchOptions.length > 0 && OrderDetails?.branch_id) {
      const foundBranch = branchOptions.find(
        (option) => option.value === OrderDetails.branch_id
      );
      setSelectedBranch(foundBranch || null);
    }
  }, [branchOptions, OrderDetails?.branch_id]);
  useEffect(() => {
    if (statusOptions.length > 0 && OrderDetails?.status) {
      const foundStatus = statusOptions.find(
        (option) => option.value === OrderDetails.status
      );
      setSelectedStatus(foundStatus || null);
    }
  }, [statusOptions, OrderDetails?.status]);

  useEffect(() => {
    if (Deliveries?.length > 0) {
      setDeliveryOptions(
        Deliveries.map((delivery) => ({
          value: delivery.delivery_id,
          label: delivery.name,
          original: delivery,
        }))
      );
    }
  }, [Deliveries]);
  useEffect(() => {
    if (DeliveryOptions.length > 0 && OrderDetails?.delivery?.delivery_id) {
      const foundDelivery = DeliveryOptions.find(
        (option) => option.value === OrderDetails?.delivery?.delivery_id
      );

      setSelectedDelivery(foundDelivery || null);
    }
  }, [DeliveryOptions, OrderDetails?.delivery?.delivery_id]);

  // 👇 كود موحد ومرن بين الحالتين
  useEffect(() => {
    // الحالة 1️⃣: لو الشكوى اتقفلت (بقت resolved)
    if (pendingComplaintStatus && complaintData?.status !== "open") {
      const applyPendingStatus = async () => {
        try {
          const response = await updateStatusOrder(
            apiBaseUrl,
            token,
            orderId,
            pendingComplaintStatus.value
          );

          if (response) {
            setSelectedStatus(pendingComplaintStatus);
            toast.success(
              `Status changed to '${pendingComplaintStatus.label}' after resolving complaint`
            );
            refetchViewOrder();
          } else {
            toast.error("Failed to apply pending status");
          }
        } catch (error) {
          console.error("Error applying pending complaint status:", error);
          toast.error("Failed to apply pending status. Please try again.");
        } finally {
          // فقط بعد محاولة التنفيذ نحذفها
          setPendingComplaintStatus(null);
        }
      };

      applyPendingStatus();
    }

    // الحالة 2️⃣: لو اتقفل الديالوج ولسه الشكوى مفتوحة → نحذف المؤقت
    if (!showDialog && pendingComplaintStatus && complaintData?.status === "open") {
      console.log("Dialog closed while complaint still open → clearing pendingComplaintStatus");
      setPendingComplaintStatus(null);
    }
  }, [complaintData?.status, showDialog, pendingComplaintStatus, apiBaseUrl, token, orderId]);


  useEffect(() => {
    if (!showDialog && pendingComplaintStatus && complaintData?.status === "open") {
      setPendingComplaintStatus(null)
    }
  }, [showDialog, pendingComplaintStatus, complaintData?.status])

  // const handleChangeStatus = async (selected) => {
  //   if (selected.value === selectedStatus?.value) {
  //     return;
  //   }


  //   if (selected.value === "In-way" && !selectedDelivery) {
  //     setPendingStatus(selected)
  //     toast.error("Please choose a dispatcher first")
  //     dispatcherRef.current?.focus()
  //     dispatcherRef.current?.openMenu()
  //     return
  //   }

  //   if ((selected.value === 'Rejected' || selected.value === 'Canceled' || selected.value === "Delivered") && complaintData?.status === "open") {
  //     setPendingComplaintStatus(selected)
  //     toast.error("Please close the open complaint first");
  //     setShowDialog(true)
  //     return;
  //   }
  //   if (pendingComplaintStatus) {

  //     setSelectedStatus(pendingComplaintStatus.value);
  //   }
  //   setSelectedStatus(selected);

  //   try {
  //     const response = await updateStatusOrder(
  //       apiBaseUrl,
  //       token,
  //       orderId,
  //       selected.value
  //     );
  //     response.data;

  //     if (response) {
  //       toast.success(response.data.data.message);
  //       refetchViewOrder();
  //       // console.log("selectedStatus.value",selectedStatus.value);

  //     } else {
  //       toast.error("Something went wrong");
  //     }

  //   } catch (error) {
  //     console.error("Error updating user Status:", error);
  //     toast.error("Failed to update address. Please try again.");
  //   }
  // };

  const handleChangeStatus = async (selected, force = false) => {
    // console.log("🔹 handleChangeStatus called with:", { selected, force, complaintStatus: complaintData?.status });

    if (selected.value === selectedStatus?.value) return;

    if (selected.value === "In-way" && deliveryType === 1 && !selectedDelivery) {
      setPendingStatus(selected)
      toast.error("Please choose a dispatcher first")
      dispatcherRef.current?.focus()
      dispatcherRef.current?.openMenu()
      return
    }
    const isRestrictedStatus = ['Rejected', 'Canceled', 'Delivered'].includes(selected.value);
    const isComplaintOpen = complaintData?.status?.toLowerCase() === "open";
    const isForced = force === true;
    if (!isForced && isRestrictedStatus && isComplaintOpen) {

      setPendingComplaintStatus(selected);
      toast.error("Please close the open complaint first");
      setShowDialog(true);
      return;
    }

    setSelectedStatus(selected);

    try {
      const response = await updateStatusOrder(apiBaseUrl, token, orderId, selected.value);
      if (response) {
        toast.success(response.data.data.message);
        refetchViewOrder();
        refetchOrderAudit()
      } else {
        toast.error("Something went wrong");
      }
    } catch (error) {
      console.error("Error updating user Status:", error);
      toast.error("Failed to update address. Please try again.");
    }
  };


  const handleChangeBranch = async (selected) => {
    if (selected.value === selectedBranch?.value) {
      return;
    }
    setSelectedBranch(selected);
    try {
      const response = await updatebranchOrder(
        apiBaseUrl,
        token,
        orderId,
        selected.value
      );
      response.data;


      if (response) {
        toast.success(response.data.data.message);
        refetchViewOrder();
        refetchOrderAudit()
      } else {
        toast.error("Something went wrong");
      }

    } catch (error) {
      console.error("Error updating user branch:", error);
      toast.error("Failed to update branch. Please try again.");
    }
  };

  const handleChangeDelivery = async (selected) => {
    if (selected?.value === selectedDelivery?.value) {
      return
    }

    setSelectedDelivery(selected)

    if (pendingStatus?.value === "In-way") {
      try {

        const statusResponse = await updateStatusOrder(apiBaseUrl, token, orderId, "In-way")

        if (statusResponse) {

          const deliveryResponse = await updateDelivery(apiBaseUrl, token, orderId, selected.value)

          if (deliveryResponse) {
            setSelectedStatus(pendingStatus)
            setPendingStatus(null)
            toast.success(statusResponse.data.data.message)
            refetchViewOrder()
            refetchOrderAudit()
          } else {
            toast.error("Failed to update dispatcher")
          }
        } else {
          toast.error("Failed to update status")
        }
      } catch (error) {
        console.error("Error updating status with delivery:", error)
        toast.error("Failed to update. Please try again.")
      }
    } else {
      try {
        const response = await updateDelivery(apiBaseUrl, token, orderId, selected.value)
        response.data

        if (response) {
          toast.success(response.data.data.message)
          refetchViewOrder()
          refetchOrderAudit()
        } else {
          toast.error("Something went wrong")
        }
      } catch (error) {
        console.error("Error updating user delivery:", error)
        toast.error("Failed to update delivery. Please try again.")
      }
    }
  }

  const handleDispatcherMenuClose = () => {
    if (pendingStatus && !selectedDelivery) {
      setPendingStatus(null)
      // toast.error("Status change cancelled")
    }
  }
  if (!OrderDetails) {
    return <div>Loading...</div>;
  }
  return (
    <>


      <div className="flex gap-4  flex-col md:flex-row  mb-5 ">
        <div className="md:w-1/2 w-full flex flex-col gap-2" >
          <Card title="Order Info" className="px-4 shadow-sm rounded-2xl">
            <BasicTable
              OrderDetailsItem={OrderDetailsItem}
              OrderDetails={OrderDetails} order={order} language={language} handleVoidItems={handleVoidItems} loadingVoid={loadingVoid} loadingOrders={isLoadingViewOrder}
            />
          </Card>
          {/* <Card title="Order Info" className="p-2 shadow-sm rounded-2xl">
              <TransactionsForOrder />
            </Card> */}
          <OrderAudit orderAudit={orderAudit} isLoadingOrderAudit={isLoadingOrderAudit} errorOrderAudit={errorOrderAudit} refetchOrderAudit={refetchOrderAudit} />
        </div>
        <div className="md:w-1/2 w-full flex flex-col gap-4">

          <Card title="Order Details" className="px-4 shadow-sm rounded-2xl py-4">
            <div className="flex justify-between">
              <div className="flex flex-col mb-3">
                <p><span className="font-semibold">Name: </span>{OrderDetails?.user_data?.user_name}</p>
                <p className="my-2">  <span className="font-semibold">Phone: </span> {OrderDetails?.user_data?.phone}</p>
                {OrderDetails?.created_by_agent && (
                  <p>  <span className="font-semibold">Agent: </span>{OrderDetails?.created_by_agent}</p>
                )}
              </div>
              <div className="flex  flex-col">
                <p className=" mb-2">{OrderDetails?.created_at}</p>
                <ComplaneOrder OrderDetails={OrderDetails} orderId={orderorderId} orderorderCode ={orderorderCode} userId={userId} complaintData={complaintData} isLoadingViewOrder={isLoadingViewOrder} refetchViewOrder={refetchViewOrder} errorViewOrder={errorViewOrder} showDialog={showDialog} setShowDialog={setShowDialog} pendingComplaintStatus={pendingComplaintStatus}
                  setPendingComplaintStatus={setPendingComplaintStatus}
                  handleChangeStatus={handleChangeStatus} />

              </div>
            </div>

            <div className="flex gap-2 justify-between">
              <div className="w-[48%]">
                <p className="mb-1 text-sm font-semibold"></p>
                <Select
                  options={branchOptions}
                  placeholder="Select branch"
                  className="react-select"
                  classNamePrefix="select"
                  styles={selectStyles(theme, color)}
                  value={selectedBranch}
                  onChange={handleChangeBranch}
                  isDisabled={
                    OrderDetails?.status === "Delivered" ||
                    OrderDetails?.status === "Canceled" ||
                    OrderDetails?.status === "Rejected"
                  }
                />
              </div>
              <div className="w-[48%]">
                <p className="mb-1 text-sm font-semibold"></p>
                <Select
                  placeholder="Change Status"
                  className="react-select"
                  classNamePrefix="select"
                  styles={selectStyles(theme, color)}
                  options={statusOptions}
                  value={selectedStatus}
                  onChange={handleChangeStatus}
                  isDisabled={
                    OrderDetails?.status === "Delivered" ||
                    OrderDetails?.status === "Canceled" ||
                    OrderDetails?.status === "Rejected"
                  }
                />
              </div>
            </div>


          </Card>


          {/* <Card title="Order Details" className="p-4 shadow-sm rounded-2xl">
            <p className="mb-4">
              <span className="font-semibold">Address:</span>{" "}
              {OrderDetails?.address_info?.address1 || "Pickup"}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <span className="font-semibold">Area: </span>
                {OrderDetails?.address_info?.area_details?.area_name_en || "-"}
              </div>
              <div>
                <span className="font-semibold">Floor: </span>
                {OrderDetails?.address_info?.floor || "-"}
              </div>
              <div>
                <span className="font-semibold">Street: </span>
                {OrderDetails?.address_info?.street || "-"}
              </div>

              <div>
                <span className="font-semibold">Building: </span>
                {OrderDetails?.address_info?.building || "-"}
              </div>
              <div>
                <span className="font-semibold">Apartment: </span>
                {OrderDetails?.address_info?.apartment || "-"}
              </div>
              <div>
                <span className="font-semibold">Additional Info: </span>
                {OrderDetails?.address_info?.additional || "-"}
              </div>
            </div>
          </Card> */}
          {deliveryType && (
            <Card title="Order Details" className="p-4 shadow-sm rounded-2xl">
              {deliveryType === 2 ? (
                <div className="text-center py-8">
                  <p className="text-2xl font-bold text-important uppercase">pickup</p>
                </div>
              ) : (
                <>
                  <p className="mb-4">
                    <span className="font-semibold">Address:</span>{" "}
                    {OrderDetails?.address_info?.address1 || ""}
                  </p>

                  {/* صفين، كل صف فيه 3 عناصر */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <span className="font-semibold">Area: </span>
                      {OrderDetails?.address_info?.area_details?.area_name_en || "-"}
                    </div>
                    <div>
                      <span className="font-semibold">Floor: </span>
                      {OrderDetails?.address_info?.floor || "-"}
                    </div>
                    <div>
                      <span className="font-semibold">Street: </span>
                      {OrderDetails?.address_info?.street || "-"}
                    </div>

                    <div>
                      <span className="font-semibold">Building: </span>
                      {OrderDetails?.address_info?.building || "-"}
                    </div>
                    <div>
                      <span className="font-semibold">Apartment: </span>
                      {OrderDetails?.address_info?.apartment || "-"}
                    </div>
                    <div>
                      <span className="font-semibold">Additional Info: </span>
                      {OrderDetails?.address_info?.additional || "-"}
                    </div>
                  </div>
                </>
              )}
            </Card>
          )}

          {deliveryType === 1 && (
            <Card title="Order Details" className="p-4 shadow-sm rounded-2xl">
              <div className="flex justify-between my-2 flex-wrap gap-4">
                {OrderDetails?.delivery && (
                  <>
                    <p>
                      <span className="font-semibold">Name:</span>{" "}
                      {OrderDetails?.delivery?.delivery_details?.user_name || "-"}
                    </p>
                    <p>
                      <span className="font-semibold">Phone:</span>{" "}
                      {OrderDetails?.delivery?.delivery_details?.phone || "-"}
                    </p></>
                )}
                {OrderDetails?.delivery?.delivery_details?.phone2 && (
                  <p>
                    <span className="font-semibold">Phone2:</span>{" "}
                    {OrderDetails?.delivery?.delivery_details?.phone2 || "-"}
                  </p>
                )}

              </div>

              <div className="flex items-center gap-2 mb-2">
                <p className="text-sm min-w-[130px] font-semibold">Change dispatcher:</p>
                <div className="flex-1">
                  <Select
                    ref={dispatcherRef}
                    placeholder="Change dispatcher"
                    className="react-select"
                    classNamePrefix="select"
                    styles={selectStyles(theme, color)}
                    options={DeliveryOptions}
                    value={selectedDelivery}
                    onChange={handleChangeDelivery}
                    onMenuClose={handleDispatcherMenuClose}
                    isDisabled={
                      OrderDetails?.status === "Delivered" ||
                      OrderDetails?.status === "Canceled" ||
                      OrderDetails?.status === "Rejected"
                    }
                  />
                </div>
              </div>

            </Card>
          )}
        </div>
      </div>


    </>
  );
}

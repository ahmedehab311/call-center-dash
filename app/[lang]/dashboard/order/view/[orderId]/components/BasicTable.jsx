"use client";
import React from "react";
import { useRouter } from "next/navigation";
import HeaderTable from "./HeaderTable";
import DataOrderPrice from "./DataOrderPrice";
import TableBasic from "./table";

const BasicTable = ({ OrderDetails, OrderDetailsItem, order, language, handleVoidItems, loadingVoid, loadingOrders }) => {
  const router = useRouter();
  const handleEditOrder = () => {
    localStorage.setItem("order", JSON.stringify(order));
    router.push(`/${language}/dashboard/edit-order`);
  };
  // console.log("OrderDetailsItem", OrderDetailsItem);

  if (!OrderDetailsItem) return null;
  if (loadingOrders) {
    return (
      <div className="flex justify-center items-center h-40">
        <p className="text-important">Loading order...</p>
      </div>
    );
  }
  return (
    <>
      <div className="container">
        <HeaderTable
          handleEditOrder={handleEditOrder} OrderDetailsItem={OrderDetailsItem}
          OrderDetails={OrderDetails} handleVoidItems={handleVoidItems} loadingVoid={loadingVoid} loadingOrders={loadingOrders} />
        <TableBasic OrderDetailsItem={OrderDetailsItem} loadingOrders={loadingOrders} />
    
      </div>
      <DataOrderPrice OrderDetails={OrderDetails} loadingOrders={loadingOrders} />
    </>
  );
};

export default BasicTable;

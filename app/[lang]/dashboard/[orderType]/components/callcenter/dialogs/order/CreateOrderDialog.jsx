import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import Select from "react-select";
import { FaSpinner } from "react-icons/fa";
import { useEffect } from "react";

function CreateOrderDialog(prop) {
  const {
    createOrderDialogOpen,
    setCreateOrderDialogOpen,
    handleCreateOrder,
    onSubmithandleCreateOrder,
    controlCreateOrder,
    registerCreateOrder,
    orderPaymenyOptions,
    orderSourceOptions,
    orderTypeOptions,
    selectStyles,
    theme,
    color,
    selectedOrderType,
    selectedAddress,
    branchOptions,
    selectedBranch,
    setSelectedBranchIdCreateOrder,
    setSelectedBranchPriceList,
    setSavedBranch,
    setSelectedBranchInSelected,
    setSelectedBranchName,
    setValueCreateOrder,
    showDateTime,
    setShowDateTime,
    handleDiscountValueChange,
    handleDiscountPercentageChange,
    discountValue,
    discountPercentage,
    couponInputRef,
    handleTextareaChange,
    setOrderNote,
    finalTotal,
    orderStatusOptions,
    lodaingCreateOrder,
    setSelectedOrderPaymeny,
    setOrderSourceSelected,
    setSelectedOrderType,
    setFocusCreateOrder
  } = prop

  useEffect(() => {
    if (createOrderDialogOpen) {
      setTimeout(() => {
        setFocusCreateOrder("notes");
      }, 50);
    }
  }, [createOrderDialogOpen, setFocusCreateOrder]);

  useEffect(() => {
    function handleEnter(e) {
      if (!createOrderDialogOpen) return
      if (e.key === 'Enter') {
        e.preventDefault();

        handleCreateOrder(onSubmithandleCreateOrder)();
      }
    }
    window.addEventListener('keydown', handleEnter)
    return () => {
      window.removeEventListener('keydown', handleEnter)
    }

  }, [createOrderDialogOpen, handleCreateOrder, onSubmithandleCreateOrder])

  if (!createOrderDialogOpen) return null;

  return (
    <Dialog
      open={createOrderDialogOpen}
      onOpenChange={setCreateOrderDialogOpen}
    >
      <DialogContent size="3xl"
      >
        <DialogHeader>
          <DialogTitle className="text-base font-medium text-default-700">
            Payment Process
          </DialogTitle>
        </DialogHeader>
        <div className="text-sm text-default-500 space-y-4">
          <form
            onSubmit={handleCreateOrder(
              onSubmithandleCreateOrder
            )}
          >
            <div className="flex gap-4 my-3">
              <div className="flex flex-col w-1/2">
                <label className="text-gray-700 dark:text-gray-200 font-medium mb-1">
                  Payment
                </label>

                <Controller
                  name="orderpayment"
                  control={controlCreateOrder}
                  rules={{
                    required: "Order payment is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={orderPaymenyOptions}
                      placeholder="Select Order Payment"
                      className="react-select"
                      classNamePrefix="select"
                      value={
                        orderPaymenyOptions.find(
                          (option) =>
                            option.value === field.value
                        ) || null
                      }
                      onChange={(selectedOption) => {
                        field.onChange(selectedOption.value);
                        setSelectedOrderPaymeny(
                          selectedOption
                        );
                      }}
                      styles={selectStyles(theme, color)}
                      autoFocus={false}
                      blurInputOnSelect={true}
                    // controlShouldRenderValue={true}
                    // onMenuOpen={() => {
                    //   document.activeElement?.blur();
                    // }}
                    />
                  )}
                />
              </div>
              <div className="flex flex-col w-1/2">
                <label className="text-gray-700 dark:text-gray-200 font-medium mb-1">
                  Channal
                </label>

                <Controller
                  name="ordersource"
                  control={controlCreateOrder}
                  rules={{
                    required: "Order source is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={orderSourceOptions}
                      placeholder="Select Order Source"
                      className="react-select"
                      classNamePrefix="select"
                      value={
                        orderSourceOptions?.find(
                          (option) =>
                            option.label === field.value
                        ) || null
                      }
                      onChange={(selectedOption) => {
                        field.onChange(selectedOption.label);
                        setValueCreateOrder(
                          "ordersource",
                          selectedOption.label,
                          { shouldValidate: true }
                        );
                        setOrderSourceSelected(
                          selectedOption
                        );
                      }}
                      autoFocus={false}
                      blurInputOnSelect={true}
                      styles={selectStyles(theme, color)}
                    />
                  )}
                />
              </div>

              <div className="flex flex-col w-1/2">
                <label className="text-gray-700 dark:text-gray-200 font-medium mb-1">
                  Order Type
                </label>

                <Controller
                  name="ordertype"
                  control={controlCreateOrder}
                  rules={{
                    required: "Order type is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={orderTypeOptions}
                      placeholder="Select Order Type"
                      className="react-select"
                      classNamePrefix="select"
                      value={
                        orderTypeOptions.find(
                          (option) =>
                            option.value === field.value
                        ) || null
                      }
                      onChange={(selectedOption) => {
                        field.onChange(selectedOption.value);
                        setSelectedOrderType(selectedOption);
                      }}
                      autoFocus={false}
                      blurInputOnSelect={true}
                      styles={selectStyles(theme, color)}
                    />
                  )}
                />
              </div>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center gap-2">
              <div className="flex w-1/2 items-center">
                <label className="text-important font-medium text-[] mb-1  mr-2">
                  Address:
                </label>
                {selectedOrderType?.value === 1 ? (
                  <p className="w-full text-important">
                    {selectedAddress?.address1}
                  </p>
                ) : (
                  <p className="w-full text-important">
                    Pickup
                  </p>
                )}
              </div>

              <div className="flex flex-col w-1/2">
                <label className="text-gray-700 dark:text-gray-200 font-medium mb-1">
                  Branch
                </label>

                <Controller
                  name="branches"
                  control={controlCreateOrder}
                  defaultValue={
                    selectedBranch?.id ||
                    branchOptions?.[0]?.value ||
                    ""
                  }
                  render={({ field }) => {
                    return (
                      <Select
                        {...field}
                        className="react-select w-full"
                        classNamePrefix="select"
                        options={branchOptions}
                        onChange={(selectedOption) => {
                          if (!selectedOption) return;

                          const branchId = Number(
                            selectedOption.value
                          );

                          field.onChange(branchId);
                          setSelectedBranchIdCreateOrder(
                            branchId
                          );
                          setSelectedBranchPriceList(
                            selectedOption?.priceList
                          );
                          setSavedBranch(selectedOption);
                          setSelectedBranchInSelected(
                            selectedOption
                          );
                          setSelectedBranchName(
                            selectedOption?.label
                          );
                          setValueCreateOrder(
                            "branches",
                            branchId,
                            { shouldValidate: true }
                          );
                        }}
                        // value={
                        //   branchOptions?.find(
                        //     (option) =>
                        //       option.value === field.value
                        //   ) ||
                        //   branchOptions?.[0] || // اختيار أول عنصر تلقائيًا
                        //   null
                        // }
                        value={
                          branchOptions?.find(
                            (option) => Number(option.value) === Number(field.value)
                          ) || null
                        }
                        autoFocus={false}
                        blurInputOnSelect={true}
                        placeholder="Branches"
                        styles={selectStyles(theme, color)}
                      />
                    );
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-4 my-3">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="toggleDateTime"
                  checked={showDateTime}
                  onChange={() =>
                    setShowDateTime(!showDateTime)
                  }
                  className="w-5 h-5 accent-blue-500 cursor-pointer"
                />
                <label
                  htmlFor="toggleDateTime"
                  className="text-gray-700 dark:text-gray-200 font-medium cursor-pointer"
                >
                  Schedule
                </label>
              </div>

              {showDateTime && (
                <div className="flex gap-4">
                  {/* Start Date */}

                  <div className="flex flex-col  w-1/2">
                    <label className="text-gray-700 dark:text-gray-200 font-medium mb-1">
                      Start Date
                    </label>
                    <Controller
                      name="startDate"
                      control={controlCreateOrder}
                      rules={{
                        required: "Start date is required",
                      }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          type="date"
                          className="border  rounded-md p-2 w-full"
                          min="1900-01-01"
                          max="2099-12-31"
                        />
                      )}
                    />
                  </div>
                  {/* Start Time */}
                  <div className="flex flex-col  w-1/2">
                    <label className="text-gray-700 dark:text-gray-200 font-medium mb-1">
                      Start Time
                    </label>
                    <Controller
                      name="startTime"
                      control={controlCreateOrder}
                      rules={{
                        required: "Start time is required",
                      }}
                      render={({ field }) => (
                        <Input
                          {...field}
                          type="time"
                          className="border -gray-300 rounded-md p-2 w-full"
                        />
                      )}
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col lg:flex-row lg:items-center gap-2 mt-3">
              <div className="flex flex-col w-1/2">
                <label className="text-gray-700 dark:text-gray-200 font-medium mb-1">
                  Insert coupon
                </label>

                <Input
                  type="text"
                  placeholder="insert Coupon"
                  {...registerCreateOrder("insertcoupon")}
                // className="w-full"
                />
              </div>
              <div className="flex flex-col w-1/2 ">
                <label className="text-gray-700 dark:text-gray-200 font-medium mb-1">
                  Insert Points
                </label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Insert Points"
                    className="border p-2 text-"
                    {...registerCreateOrder("insertpoints", {
                      setValueAs: (v) =>
                        v === "" ? 0 : Number(v),
                    })}
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-center gap-2 mt-2">
              <div className="flex flex-col w-1/2">
                <label className="text-gray-700 dark:text-gray-200 font-medium mb-1">
                  Discount
                </label>
                <div className="flex gap-2 items-center">
                  <div className="flex items-center border rounded overflow-hidden">
                    <Input
                      type="number"
                      value={discountValue}
                      onChange={handleDiscountValueChange}
                      className="border-0 p-2 w-20 text-center"
                    />
                    <span className="px-3 bg-gray- border-l h-[36px] flex items-center justify-center">
                      L.E
                    </span>
                  </div>

                  <div className="flex items-center border rounded overflow-hidden">
                    <Input
                      type="number"
                      value={discountPercentage}
                      onChange={
                        handleDiscountPercentageChange
                      }
                      className="border-0 p-2 w-20 text-center"
                    />
                    <span className="px-3 bg-gray- border-l h-[36px] flex items-center justify-center">
                      %
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col h-full flex-1">
                <label className="text-gray-700 dark:text-gray-200 font-medium mb-1">
                  Order notes
                </label>
                <div className="flex-1 w-full">
                  <Textarea
                    type="text"
                    placeholder="Order notes"
                    // onChange={handleTextareaChange}
                    ref={couponInputRef}
                    onChange={(e) => {
                      handleTextareaChange(e);
                      setOrderNote(e.target.value);
                    }}
                    className="border p-2 h-full resize-none !w-full"
                    {...registerCreateOrder("notes")}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mt-5">
              <div className="text-sm font-medium text-[#]">
                <span className="text- text-important">
                  Total Order : {finalTotal.toFixed(2)} EGP
                </span>
              </div>

              {/* Select في المنتصف */}
              <div className="w-1/3 flex justify-center">
                <Controller
                  name="orderstatus"
                  control={controlCreateOrder}
                  rules={{
                    required: "Order status is required",
                  }}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={orderStatusOptions || []}
                      placeholder="Select Order status"
                      className="react-select w-full"
                      classNamePrefix="select"
                      value={
                        orderStatusOptions.find(
                          (option) =>
                            option.value === field.value
                        ) || null
                      }
                      onChange={(selectedOption) => {
                        field.onChange(selectedOption.value);
                        setValueCreateOrder(
                          "orderstatus",
                          selectedOption.value
                        );
                      }}
                      autoFocus={false}
                      blurInputOnSelect={true}
                      styles={selectStyles(theme, color)}
                    />
                  )}
                />
              </div>

              <DialogFooter>
                <DialogClose asChild></DialogClose>

                {lodaingCreateOrder ? (
                  <Button
                    type="submit"
                    disabled
                    className="w-[150px] flex items-center justify-center"
                  >
                    <FaSpinner className="animate-spin mr-2" />

                  </Button>
                ) : (
                  <Button type="submit">Send order</Button>
                )}
              </DialogFooter>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export default CreateOrderDialog
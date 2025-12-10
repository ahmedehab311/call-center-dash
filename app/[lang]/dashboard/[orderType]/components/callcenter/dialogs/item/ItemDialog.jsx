import React, { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FaMinus, FaPlus } from 'react-icons/fa';
import Link from 'next/link';

function ItemDialog(prop) {
  const {
    isItemDialogOpen,
    setIsItemDialogOpen,
    selectedItem,
    setSelectedItem,
    counter,
    setCounter,
    language,
    note,
    setNote,
    totalExtrasPrices,
    totalOptionPrices,
    totalMainExtrasPrices,
    selectedUser,
    massegeNotSerachPhone,
    deliveryMethod,
    isBranchManuallySelected,
    massegeNotSelectedBranch,
    massegeInvaildToken,
    handleAddToCart,
    newOpenGroups,
    newToggleGroup,
    contentRefs,
    heights,
    handleSelectCondiment, setIsOpenMainOption, setIsOpen, setIsOpenMainExtra
  } = prop

  useEffect(() => {
    function handleEnter(e) {
      if (!isItemDialogOpen) return
      if (e.key === 'Enter') {
        e.preventDefault();

        handleAddToCart()
      }
    }
    window.addEventListener('keydown', handleEnter)
    return () => {
      window.removeEventListener('keydown', handleEnter)
    }

  }, [isItemDialogOpen, handleAddToCart])
  return (
    <Dialog
      open={isItemDialogOpen}
      onOpenChange={setIsItemDialogOpen}
    >
      <DialogContent size="3xl" hiddenCloseIcon={true}>
        <div className=" flex justify-between items-center space-">
          <p className="text-xl">{selectedItem?.name}</p>

          <div className="flex items-center">
            <p className="text-sm font-semibold ">
              {(selectedItem?.price ?? 0).toFixed(2)} EGP
            </p>
            <button
              onClick={() =>
                setCounter((prev) => (prev > 1 ? prev - 1 : 1))
              }
              className="px-2 py-1 bg-red-500 text-white rounded-[6px] hover:bg-red-600 transition-colors mr-1 ml-4"
            >
              <FaMinus />
            </button>

            <input
              type="number"
              step="0.001"
              value={counter}
              onFocus={() => {
                if (counter === 1) {
                  setCounter('')
                }
              }}
              onBlur={() => {
                if (counter === '' || Number(counter) < 1) {
                  setCounter(1)
                }
              }}
              onInput={(e) => {
                if (e.target.value.length > 4) {
                  e.target.value = e.target.value.slice(0, 4);
                }
              }}
              onChange={(e) => {

                const val = e.target.value
                if (val === "") {
                  setCounter("")
                  return
                }

                const value = parseFloat(e.target.value);
                if (!isNaN(value) && value >= 0.1) {

                  setCounter(value);
                }
              }}
              className="w-12 text-center border border-gray-300 rounded-[6px] focus:outline-none focus:ring-2 focus:-blue-500 focus:border-transparent "
            />
            <button
              onClick={() => setCounter((prev) => prev + 1)}
              className="px-2 py-1 bg-green-500 text-white rounded-[6px] hover:bg-green-600 transition-colors ml5 mr-2 ml-1"
            >
              <FaPlus />
            </button>
          </div>
        </div>
        <div className="items-center">
          <h3 className="font-medium ">
            {selectedItem?.description}
            {language === "en"
              ? selectedItem?.description_en
              : selectedItem?.description_ar}
          </h3>
        </div>
        <hr className="my-2" />

        {/* <div className="flex flex-c gap-5">
            {selectedItem?.info?.map((size, index) => (
              <label
                key={index}
                className="flex items-center space-x-2 cursor-pointer"
              >
                <input
                  type="radio"
                  name="size"
                  value={size?.size_en}
                  checked={
                    selectedItem?.selectedInfo === size?.size_en
                  }
                  onChange={() => {
                    setIsOpenMainOption(true);
                    setIsOpen(true);
                    setIsOpenMainExtra(true);
                    const newItemExtras =
                      size?.size_condiments || [];

                    const newExtraGroup = newItemExtras.find(
                      (g) => g?.type === "extra"
                    );
                    const newOptionGroup = newItemExtras.find(
                      (g) => g?.type === "option"
                    );
                    const newGroupRules = newExtraGroup
                      ? {
                        min: newExtraGroup?.min ?? 0,
                        max: newExtraGroup?.max ?? 0,
                      }
                      : { min: 0, max: 0 };
                    return setSelectedItem((prev) => ({
                      ...prev,
                      selectedInfo: size?.size_en,
                      selectedIdSize: size?.id,
                      price: size?.price?.price,
                      availability:
                        size?.availability?.availability,
                      itemExtras: newItemExtras,
                      extrasData: newExtraGroup?.condiments || [],
                      optionSize:
                        newOptionGroup?.condiments || [],
                      groupNameSizes:
                        newOptionGroup?.group_name || "",

                      groupNameExtrasData:
                        newExtraGroup?.group_name || "",
                      selectedoption:
                        newOptionGroup?.condiments?.length > 0
                          ? [newOptionGroup.condiments[0]]
                          : [],
                      selectedoptionId:
                        newOptionGroup?.condiments?.length > 0
                          ? [newOptionGroup.condiments[0].id]
                          : [],

                      selectedItemExtras: [],
                      selectedExtras: [],
                      selectedExtrasIds: [],
                      groupExtrasRules: newGroupRules,
                    }));
                  }}
                />
                <span>
                  {size?.size_en}   {selectedItem?.availability && (<div>( {selectedItem.availability} )</div>)}
                </span>
              </label>
            ))}
          </div> */}
        <div className="flex flex-wrap gap-3">
          {selectedItem?.info?.map((size, index) => {
            const isActive = selectedItem?.selectedInfo === size?.size_en;

            return (
              <label
                key={index}
                className={`
          relative cursor-pointer rounded-lg border px-[6px] py-1 min-w-[90px]
          transition-all
              ${selectedItem?.info?.length === 1 ? "hidden" : ""}
          ${isActive
                    ? "border-primary bg-primary/5 ring-2 ring-primary/30"
                    : "border-gray-300 hover:border-gray-400"
                  }
        `}

              >

                <input
                  type="radio"
                  name="size"
                  value={size?.size_en}
                  className="hidden"
                  checked={isActive}
                  onChange={() => {
                    setIsOpenMainOption(true);
                    setIsOpen(true);
                    setIsOpenMainExtra(true);
                    const newItemExtras =
                      size?.size_condiments || [];

                    const newExtraGroup = newItemExtras.find(
                      (g) => g?.type === "extra"
                    );
                    const newOptionGroup = newItemExtras.find(
                      (g) => g?.type === "option"
                    );
                    const newGroupRules = newExtraGroup
                      ? {
                        min: newExtraGroup?.min ?? 0,
                        max: newExtraGroup?.max ?? 0,
                      }
                      : { min: 0, max: 0 };
                    return setSelectedItem((prev) => ({
                      ...prev,
                      selectedInfo: size?.size_en,
                      selectedIdSize: size?.id,
                      price: size?.price?.price,
                      availability:
                        size?.availability?.availability,
                      itemExtras: newItemExtras,
                      extrasData: newExtraGroup?.condiments || [],
                      optionSize:
                        newOptionGroup?.condiments || [],
                      groupNameSizes:
                        newOptionGroup?.group_name || "",

                      groupNameExtrasData:
                        newExtraGroup?.group_name || "",
                      selectedoption:
                        newOptionGroup?.condiments?.length > 0
                          ? [newOptionGroup.condiments[0]]
                          : [],
                      selectedoptionId:
                        newOptionGroup?.condiments?.length > 0
                          ? [newOptionGroup.condiments[0].id]
                          : [],

                      selectedItemExtras: [],
                      selectedExtras: [],
                      selectedExtrasIds: [],
                      groupExtrasRules: newGroupRules,
                    }));
                  }}
                />

                {isActive && (
                  <div className="absolute -top-2 -left-2 w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center text-xs">
                    ✓
                  </div>
                )}

                <div className="text-sm font-medium text-center">
                  {size?.size_en}
                  <span>
                    {selectedItem?.availability && (<div>( {selectedItem.availability} )</div>)}
                  </span>
                </div>
              </label>
            );
          })}
        </div>


        {selectedItem?.itemGroups?.map((group) => {
          const groupMax = group?.max || 0;
          const isOpen = newOpenGroups[group.id];

          return (
            <div key={group.id} className="border rounded-lg overflow-hidden shadow-md mb-3">
              <div
                className="p-3 bg--100 cursor-pointer flex gap-4 items-center"
                onClick={() => newToggleGroup(group.id)}
              >
                <h3 className="font-bold text-[16px] text-black dark:text-white">
                  {group.group_name}
                </h3>
                <h3 className="text-[16px] text-important">
                  (Choose up to {group.type === 'option'
                    ? 1
                    : group.type === 'extra'
                      ? group.max > 0
                        ? group.max
                        : group.condiments?.length
                      : 0} Items)
                </h3>

                <span className="text-gray-600 ml-auto">{isOpen ? "▲" : "▼"}</span>
              </div>


              {(selectedItem?.selectedCondiments?.[group.id] || []).length > 0 && (
                <div className="p-3 -gray-50 border-t">
                  <span className="text-important font-medium">
                    {selectedItem.selectedCondiments[group.id]
                      .map((extra) => `${extra.name}  ${extra.quantity > 1 ? 'x' : ""} ${extra.quantity > 1 ? extra.quantity : ""}`)
                      .join(", ")}
                  </span>
                </div>
              )}


              <div
                ref={(el) => (contentRefs.current[group.id] = el)}
                style={{
                  height: heights[group.id] || "0px",
                  overflow: "hidden",
                  transition: "height 0.2s ease",
                  padding: isOpen ? "12px" : "0",
                }}
                className="flex flex-wrap gap-2 "
              >
                {group?.condiments?.map((condiment) => {
                  const selected =
                    (selectedItem.selectedCondiments?.[group.id] || []).find(
                      (ex) => ex.id === condiment.id
                    );

                  // const quantity = selected?.quantity || 0;

                  const totalSelectedCount =
                    (selectedItem.selectedCondiments?.[group.id] || []).reduce(
                      (sum, ex) => sum + (ex.quantity || 0),
                      0
                    );
                  const groupExtras = selectedItem.selectedCondiments?.[group.id] || [];
                  const existing = groupExtras.find((ex) => ex.id === condiment.id);
                  const quantity = existing?.quantity || 0;

                  return (
                    <div
                      key={condiment.id}
                      onClick={() => handleSelectCondiment(group, condiment)}
                      className={`flex items-center gap-2 border p-2 rounded cursor-pointer  `}
                    >
                      <input
                        type={group.type === "option" ? "radio" : "checkbox"}
                        name={`group-${group.id}`} // عشان الراديو يبقى مرتبط بنفس الجروب
                        checked={!!selected}
                        readOnly
                      />

                      <span className="text-important">{condiment.name}</span>

                      {Number(condiment.price) > 0 && (
                        <span className="text-important">
                          ({Number(condiment.price).toFixed(2)} EGP)
                        </span>
                      )}

                      {group.type !== "option" && condiment.max !== 1 && (
                        <div className="flex items-center gap-1 ml-2">
                          {quantity > 0 && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                if (quantity <= 0) return;

                                setSelectedItem((prev) => {
                                  const groupExtras = prev.selectedCondiments[group.id] || [];
                                  const existing = groupExtras.find((ex) => ex.id === condiment.id);
                                  if (!existing) return prev;

                                  let updatedExtras;
                                  if (existing.quantity > 1) {
                                    updatedExtras = groupExtras.map((ex) =>
                                      ex.id === condiment.id ? { ...ex, quantity: ex.quantity - 1 } : ex
                                    );
                                  } else {
                                    updatedExtras = groupExtras.filter((ex) => ex.id !== condiment.id);
                                  }

                                  return {
                                    ...prev,
                                    selectedCondiments: {
                                      ...prev.selectedCondiments,
                                      [group.id]: updatedExtras.length > 0 ? updatedExtras : [],
                                    },
                                    selectedCondimentsIds: [
                                      ...new Set(
                                        Object.values({
                                          ...prev.selectedCondiments,
                                          [group.id]: updatedExtras.length > 0 ? updatedExtras : [],
                                        })
                                          .flat()
                                          .map((ex) => ex.id)
                                      ),
                                    ],
                                  };
                                });
                              }}
                              disabled={quantity <= 0}
                              className={`px-2 text-sm border rounded ${quantity <= 0 ? "opacity-50 pointer-events-none" : ""}`}
                            >
                              -
                            </button>

                          )}



                          <span className="w-4 text-center">{quantity}</span>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!selected) return;
                              setSelectedItem((prev) => {
                                const groupExtras = prev.selectedCondiments[group.id] || [];
                                const existing = groupExtras.find(
                                  (ex) => ex.id === condiment.id
                                );
                                const totalInGroup = groupExtras.reduce(
                                  (sum, ex) => sum + (ex.quantity || 0),
                                  0
                                );

                                if (group.max > 0 && totalInGroup >= group.max) return prev;
                                if (
                                  condiment.max > 0 &&
                                  existing?.quantity >= condiment.max
                                )
                                  return prev;

                                let updatedExtras;
                                if (existing) {
                                  updatedExtras = groupExtras.map((ex) =>
                                    ex.id === condiment.id
                                      ? { ...ex, quantity: ex.quantity + 1 }
                                      : ex
                                  );
                                } else {
                                  updatedExtras = [
                                    ...groupExtras,
                                    { ...condiment, quantity: 1 },
                                  ];
                                }

                                const newSelectedExtras = {
                                  ...prev.selectedCondiments,
                                  [group.id]: updatedExtras,
                                };

                                return {
                                  ...prev,
                                  selectedCondiments: newSelectedExtras,
                                };
                              });
                            }}
                            className={`px-2 text-sm border rounded ${!selected ? "opacity-50 pointer-events-none" : ""
                              }`}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

            </div>
          );
        })}



        <div className="sticky  flex flex-col lg:flex-row lg:items-center gap-2 my-4">
          <Label className="lg:min-w-[100px]">Note:</Label>
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            type="text"
            placeholder="Note"
            className="w-full text-important"
          />
        </div>
        <div className="sticky bottom-[-23px] bg-white dark:bg-black p-4 border-t border-gray-300 dark:border-gray-700 shadow-md z-50 m">
          <div className="flex items-center justify-between">
            <div>
              {selectedItem?.selectedInfo && (
                <p className="font-semibold">
                  {counter > 1 ? `${counter}x` : ""}{" "}
                  {selectedItem?.selectedInfo || ""}
                </p>
              )}
            </div>
            <div className="flex justify-end">
              <p className="text-sm font-semibold mr-1">
                Subtoal:{" "}
              </p>
              <p className="text-sm font-semibold mr-1">
                {(
                  (selectedItem?.price + totalExtrasPrices +
                    totalOptionPrices +
                    totalMainExtrasPrices) * counter

                ).toFixed(2)}
              </p>
              <p className="text-sm font-semibold ">EGP</p>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div className="text-sm font-semibold flex flex-wrap max-w-[500px]">
              <p className="text-gray-500 ml-3 ">
                {(selectedItem?.selectedoption || [])
                  .map((option) => option.name)
                  .join(", ")}

                {selectedItem?.selectedoption?.length > 0 &&
                  selectedItem?.selectedExtras?.length > 0 &&
                  ", "}

                {Object.values(selectedItem?.selectedExtras || {})
                  .flat()
                  .map((extra) =>
                    extra.quantity > 1
                      ? `${extra.name} x${extra.quantity}`
                      : `${extra.name}`
                  )
                  .join(", ")}


                {selectedItem?.selectedMainExtras?.length > 0 &&
                  (selectedItem?.selectedoption?.length > 0 ||
                    selectedItem?.selectedExtras?.length > 0) &&
                  ", "}

                {(selectedItem?.selectedMainExtras || [])
                  .map((extra) =>
                    extra.quantity > 1
                      ? `${extra.name} x${extra.quantity}`
                      : `${extra.name}`
                  )
                  .join(", ")}
              </p>
            </div>

            <DialogFooter className="mt-4">
              <div className="flex items-center gap-4">

                {!selectedUser && massegeNotSerachPhone && (
                  <p className="text-sm font-semibold mr-1">
                    {massegeNotSerachPhone}
                  </p>
                )}

                <p className="text-sm font-semibold mr-1 ">
                  {deliveryMethod === "pickup" &&
                    !isBranchManuallySelected
                    ? massegeNotSelectedBranch
                    : ""}
                </p>
                {massegeInvaildToken && (
                  <p className="text-sm font-semibold text-red-500 mr-1">
                    {massegeInvaildToken}{" "}
                    <Link
                      href={`/${language}/login`}
                      className="text-blue-500 underline ml-1"
                    >
                      Login here
                    </Link>
                  </p>
                )}

                <Button
                  type="submit"
                  color="success"
                  onClick={handleAddToCart}
                  disabled={
                    !selectedUser ||
                    (deliveryMethod === "pickup" &&
                      !isBranchManuallySelected) ||
                    !selectedItem?.selectedInfo
                  }
                >
                  Add to Cart
                </Button>
              </div>
            </DialogFooter>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ItemDialog
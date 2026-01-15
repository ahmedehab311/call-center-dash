"use client";
import { Label } from "@radix-ui/react-label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter } from "@/components/ui/dialog";
import Link from "next/link";
import { FaMinus, FaPlus } from "react-icons/fa";

function DialogItemForMenu({
  isItemDialogOpen,
  setIsItemDialogOpen,
  selectedItem,
  counter,
  setCounter,
  toggleExtrasMainExtra,
  toggleExtras,
  language,
  note,
  setNote,
  totalExtrasPrice,
  setTotalExtrasPrice,
  isBranchManuallySelected,
  massegeNotSelectedBranch,
  deliveryMethod,
  selectedUser,
  massegeNotSerachPhone,
  massegeInvaildToken,
  handleAddToCart,
  isOpenMainExtra
}) {
  return (
      <Dialog
                     open={isItemDialogOpen}
                     onOpenChange={setIsItemDialogOpen}
                   >
                     <DialogContent size="3xl" hiddenCloseIcon={true}>
                       <div className=" flex justify-between items-center space-y-4">
                         <p className="text-xl">{selectedItem?.name}</p>
                         <div className="flex items-center space-">
                           <p className="text-sm font-semibold text-gray-">
                             {(selectedItem?.price * counter).toFixed(2)} EGP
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
                             onInput={(e) => {
                               if (e.target.value.length > 4) {
                                 e.target.value = e.target.value.slice(0, 4); 
                               }
                             }}
                             onChange={(e) => {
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
                       <div className="mt-4">
                         <div className="flex flex-c gap-5">
                           {selectedItem?.info?.map((size, index) => (
                             <label
                               key={index}
                               className="flex items-center space-x-2"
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
   

                                     groupExtrasRules: newGroupRules,
                                   }));
                                 }}
                               />
                               <span>
                                 {size?.size_en} ({selectedItem?.availability})
                               </span>
                             </label>
                           ))}
                         </div>
                       </div>
   
          
                    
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
                       <div className="sticky bottom-[-23px] bg-white dark:bg-black p-4 border-t border-gray-300 dark:border-gray-700 shadow-md z-50 mt-4">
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
                             <p className="text-gray-500 ml-3">
                               {(selectedItem?.selectedoption || [])
                                 .map((option) => option.name)
                                 .join(", ")}
   
                               {/* فاصل لو في option و extras */}
                               {selectedItem?.selectedoption?.length > 0 &&
                                 selectedItem?.selectedExtras?.length > 0 &&
                                 ", "}
   
                               {/* الإكسترا مع الكمية */}
                               {(selectedItem?.selectedExtras || [])
                                 .map((extra) =>
                                   extra.quantity > 1
                                     ? `${extra.name} x${extra.quantity}`
                                     : `${extra.name}`
                                 )
                                 .join(", ")}
   
                               {/* فاصل لو في main extras */}
                               {selectedItem?.selectedMainExtras?.length > 0 &&
                                 (selectedItem?.selectedoption?.length > 0 ||
                                   selectedItem?.selectedExtras?.length > 0) &&
                                 ", "}
   
                               {/* main extras */}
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
                               {/* <p className="text-sm font-semibold mr-1 ">
                                                   {selectedUser ? massegeNotSerachPhone : ""} 
                                                   </p> */}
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
  );
}

export default DialogItemForMenu;

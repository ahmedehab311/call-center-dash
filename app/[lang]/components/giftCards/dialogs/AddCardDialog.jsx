import {
    Dialog,
    DialogTrigger,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { Controller } from "react-hook-form";
import { ThemeProvider } from "@mui/material/styles";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import dayjs from "dayjs";
import { renderTimeViewClock } from "@mui/x-date-pickers/timeViewRenderers";

import { cn } from "@/lib/utils";
import { inputVariants } from "@/components/ui/input";
import { FaSpinner } from "react-icons/fa";
import { RefreshCcw } from "lucide-react";
import { useEffect, useRef } from "react";
// export default function AddCardDialog({
//     openCreateCard,
//     setOpenCreateCard,
//     errors,
//     register,
//     watchAddGift,
//     controlAddGift,
//     setValueAddGift,
//     handleSubmitAddGift,
//     handleAddGiftCard,
//     muiDarkTheme,
//     loadingAddGiftCard,
//     lodaingFetchCards,
//     cardCodeValue,
//     setCardCodeValue,
//     generateDigitsNumber
// }) {
//     return (
//         <Dialog  open={openCreateCard}
//   onOpenChange={(open) => setOpenCreateCard(open)}>
//             <DialogContent size="lg">
//                 <DialogHeader>
//                     <DialogTitle className="text-important">Add New Card</DialogTitle>
//                 </DialogHeader>

//                 <form onSubmit={handleSubmitAddGift(handleAddGiftCard)} className="space-y-4 mt-4">
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                         {/* Card Code */}
//                         <div>
//                             <Label className="text-important mb-1">Card Code</Label>
//                             <div className="relative">
//                                 <Input
//                                     {...register("cardCode")}
//                                     type="text"
//                                     inputMode="numeric"
//                                     pattern="\d*"
//                                     maxLength={6}
//                                     value={cardCodeValue}
//                                     onChange={(e) => {
//                                         const v = e.target.value.replace(/\D/g, "");
//                                         if (v.length <= 6) setCardCodeValue(v);
//                                         setValueAddGift("cardCode", v, { shouldValidate: true });
//                                     }}
//                                 />
//                                 <button
//                                     type="button"
//                                     onClick={generateDigitsNumber}
//                                     className="absolute right-2 top-1/2 -translate-y-1/2 text-primary hover:text-orange-600"
//                                 >
//                                     <RefreshCcw className="w-5 h-5" />
//                                 </button>
//                             </div>
//                             {errors.cardCode && (
//                                 <p className="text-sm text-red-600 mt-1">{errors.cardCode.message}</p>
//                             )}
//                         </div>

//                         {/* Card Balance */}
//                         <div>
//                             <Label className="text-important mb-1">Card Balance</Label>
//                             <Input
//                                 type="text"
//                                 value={watchAddGift("cardsbalance") || ""}
//                                 placeholder="000.00"
//                                 onChange={(e) => {
//                                     let value = e.target.value;
//                                     value = value.replace(/[^0-9.]/g, "");
//                                     if ((value.match(/\./g) || []).length > 1) {
//                                         value = value.replace(/\.(?=.*\.)/, "");
//                                     }
//                                     e.target.value = value;
//                                     setValueAddGift("cardsbalance", value, { shouldValidate: true })
//                                 }}
//                                 inputMode="decimal"
//                                 maxLength={6}
//                             />
//                             {errors.cardsbalance && (
//                                 <p className="text-sm text-red-600 mt-1">{errors.cardsbalance.message}</p>
//                             )}
//                         </div>

//                         {/* Cards Group */}
//                         <div>
//                             <Label className="text-important mb-1">Card Group</Label>
//                             <Input type="text" {...register("cardsGroup")} />
//                             {errors.cardsGroup && (
//                                 <p className="text-sm text-red-600 mt-1">{errors.cardsGroup.message}</p>
//                             )}
//                         </div>

//                         {/* Expired At */}
//                         <div>
//                             <Label className="text-important mb-1">Expired At</Label>
//                             <ThemeProvider theme={muiDarkTheme}>
//                                 <LocalizationProvider dateAdapter={AdapterDayjs}>
//                                     <Controller
//                                         name="expiredAt"
//                                         control={controlAddGift}
//                                         render={({ field }) => {
//                                             const value = field.value ? dayjs(field.value) : null;
//                                             return (
//                                                 <DateTimePicker
//                                                     {...field}
//                                                     value={value}
//                                                     onChange={(val) => field.onChange(val?.format("YYYY-MM-DD HH:mm:ss") || "")}
//                                                     viewRenderers={{
//                                                         hours: renderTimeViewClock,
//                                                         minutes: renderTimeViewClock,
//                                                         seconds: renderTimeViewClock,
//                                                     }}
//                                                     slotProps={{
//                                                         textField: {
//                                                             variant: "outlined",
//                                                             label: "",
//                                                             size: "small",
//                                                             sx: (theme) => ({
//                                                                 '& .MuiPickersSectionList-root': { fontSize: '15px' },
//                                                                 '& .MuiOutlinedInput-input': { color: theme.palette.text.primary },
//                                                                 '& .MuiInputBase-input::placeholder': { color: theme.palette.text.secondary, opacity: 0.7 },
//                                                                 '& .MuiOutlinedInput-notchedOutline': { borderColor: theme.palette.divider },
//                                                                 ...(theme.palette.mode === 'dark' && {
//                                                                     '& .MuiOutlinedInput-input': { color: '#ffffff' },
//                                                                     '& .MuiInputBase-input::placeholder': { color: 'rgba(255,255,255,0.7)' },
//                                                                     '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.5)' },
//                                                                     '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.8)' },
//                                                                     '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#ff9800' },
//                                                                 }),
//                                                                 ...(theme.palette.mode === 'light' && {
//                                                                     '& .MuiOutlinedInput-input': { color: '#000000' },
//                                                                     '& .MuiInputBase-input::placeholder': { color: 'rgba(0,0,0,0.7)' },
//                                                                     '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(0,0,0,0.23)' },
//                                                                 }),
//                                                             }),
//                                                         },
//                                                         popper: {
//                                                             container: document.body,
//                                                             style: { zIndex: 9999, pointerEvents: "auto" }
//                                                         }
//                                                     }}
//                                                 />
//                                             );
//                                         }}
//                                     />
//                                 </LocalizationProvider>
//                             </ThemeProvider>
//                             {errors.expiredAt && (
//                                 <p className="text-sm text-red-600 mt-1">{errors.expiredAt.message}</p>
//                             )}
//                         </div>
//                     </div>

//                     {/* Footer */}
//                     <DialogFooter>
//                         {loadingAddGiftCard ? (
//                             <Button type="submit" disabled className="w-[150px] flex items-center justify-center">
//                                 <FaSpinner className="animate-spin mr-2" />
//                             </Button>
//                         ) : (
//                             <Button type="submit" className='capitalize' disabled={lodaingFetchCards}>Add card</Button>
//                         )}
//                     </DialogFooter>
//                 </form>
//             </DialogContent>
//         </Dialog>
//     );
// }

export default function AddCardDialog({
    openCreateCard,
    setOpenCreateCard,
    errors,
    register,
    watchAddGift,
    controlAddGift,
    setValueAddGift,
    handleSubmitAddGift,
    handleAddGiftCard,
    muiDarkTheme,
    loadingAddGiftCard,
    lodaingFetchCards,
    cardCodeValue,
    setCardCodeValue,
    generateDigitsNumber
}) {
    const cardCodeInputRef = useRef(null);

    useEffect(() => {
        if (openCreateCard) {
            const timer = setTimeout(() => {
                cardCodeInputRef.current?.focus();
                cardCodeInputRef.current?.select?.();
            }, 100);

            return () => clearTimeout(timer);
        }
    }, [openCreateCard]);

    return (
        <Dialog
            open={openCreateCard}
            onOpenChange={(open) => setOpenCreateCard(open)}
        >
            <DialogContent size="lg">
                <DialogHeader>
                    <DialogTitle className="text-important">Add New Card</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmitAddGift(handleAddGiftCard)} className="space-y-4 mt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Card Code */}
                        <div>
                            <Label className="text-important mb-1">Card Number</Label>
                            <div className="relative">
                                <Input
                                    {...register("cardCode")}
                                    ref={(el) => {
                                        register("cardCode").ref(el);
                                        cardCodeInputRef.current = el;
                                    }}
                                    type="text"
                                    inputMode="numeric"
                                    pattern="\d*"
                                    value={cardCodeValue}
                                    onChange={(e) => {
                                        const v = e.target.value.replace(/\D/g, "");
                                        setCardCodeValue(v);
                                        setValueAddGift("cardCode", v, { shouldValidate: true });
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={generateDigitsNumber}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-primary hover:text-orange-600"
                                >
                                    <RefreshCcw className="w-5 h-5" />
                                </button>
                            </div>
                            {errors.cardCode && (
                                <p className="text-sm text-red-600 mt-1">{errors.cardCode.message}</p>
                            )}
                        </div>

                        {/* Card Balance */}
                        <div>
                            <Label className="text-important mb-1">Card Balance</Label>
                            <Input
                                type="text"
                                value={watchAddGift("cardsbalance") || ""}
                                placeholder="00.000"
                                onChange={(e) => {
                                    let value = e.target.value;
                                    value = value.replace(/[^0-9.]/g, "");

                                    if ((value.match(/\./g) || []).length > 1) {
                                        value = value.replace(/\.(?=.*\.)/, "");
                                    }

                                    e.target.value = value;
                                    setValueAddGift("cardsbalance", value, { shouldValidate: true });
                                }}
                                inputMode="decimal"
                            />
                            {errors.cardsbalance && (
                                <p className="text-sm text-red-600 mt-1">{errors.cardsbalance.message}</p>
                            )}
                        </div>

                        {/* Cards Group */}
                        <div>
                            <Label className="text-important mb-1">Card Group</Label>
                            <Input type="text" {...register("cardsGroup")} />
                            {errors.cardsGroup && (
                                <p className="text-sm text-red-600 mt-1">{errors.cardsGroup.message}</p>
                            )}
                        </div>

                        {/* Expired At */}
                        <div>
                            <Label className="text-important mb-1">Expired At</Label>
                            <ThemeProvider theme={muiDarkTheme}>
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <Controller
                                        name="expiredAt"
                                        control={controlAddGift}
                                        render={({ field }) => {
                                            const value = field.value ? dayjs(field.value) : null;

                                            return (
                                                <DateTimePicker
                                                    {...field}
                                                    value={value}
                                                    onChange={(val) =>
                                                        field.onChange(val?.format("YYYY-MM-DD HH:mm:ss") || "")
                                                    }
                                                    viewRenderers={{
                                                        hours: renderTimeViewClock,
                                                        minutes: renderTimeViewClock,
                                                        seconds: renderTimeViewClock,
                                                    }}
                                                    slotProps={{
                                                        textField: {
                                                            variant: "outlined",
                                                            label: "",
                                                            size: "small",
                                                            sx: (theme) => ({
                                                                "& .MuiPickersSectionList-root": { fontSize: "15px" },
                                                                "& .MuiOutlinedInput-input": {
                                                                    color: theme.palette.text.primary,
                                                                },
                                                                "& .MuiInputBase-input::placeholder": {
                                                                    color: theme.palette.text.secondary,
                                                                    opacity: 0.7,
                                                                },
                                                                "& .MuiOutlinedInput-notchedOutline": {
                                                                    borderColor: theme.palette.divider,
                                                                },
                                                                ...(theme.palette.mode === "dark" && {
                                                                    "& .MuiOutlinedInput-input": { color: "#ffffff" },
                                                                    "& .MuiInputBase-input::placeholder": {
                                                                        color: "rgba(255,255,255,0.7)",
                                                                    },
                                                                    "& .MuiOutlinedInput-notchedOutline": {
                                                                        borderColor: "rgba(255,255,255,0.5)",
                                                                    },
                                                                    "&:hover .MuiOutlinedInput-notchedOutline": {
                                                                        borderColor: "rgba(255,255,255,0.8)",
                                                                    },
                                                                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                                                                        borderColor: "#ff9800",
                                                                    },
                                                                }),
                                                                ...(theme.palette.mode === "light" && {
                                                                    "& .MuiOutlinedInput-input": { color: "#000000" },
                                                                    "& .MuiInputBase-input::placeholder": {
                                                                        color: "rgba(0,0,0,0.7)",
                                                                    },
                                                                    "& .MuiOutlinedInput-notchedOutline": {
                                                                        borderColor: "rgba(0,0,0,0.23)",
                                                                    },
                                                                }),
                                                            }),
                                                        },
                                                        popper: {
                                                            container: document.body,
                                                            style: { zIndex: 9999, pointerEvents: "auto" },
                                                        },
                                                    }}
                                                />
                                            );
                                        }}
                                    />
                                </LocalizationProvider>
                            </ThemeProvider>
                            {errors.expiredAt && (
                                <p className="text-sm text-red-600 mt-1">{errors.expiredAt.message}</p>
                            )}
                        </div>
                    </div>

                    <DialogFooter>
                        {loadingAddGiftCard ? (
                            <Button
                                type="submit"
                                disabled
                                className="w-[150px] flex items-center justify-center"
                            >
                                <FaSpinner className="animate-spin mr-2" />
                            </Button>
                        ) : (
                            <Button type="submit" className="capitalize" disabled={lodaingFetchCards}>
                                Add card
                            </Button>
                        )}
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
import { useEffect, useRef } from "react";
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

function AddCardsBatchDialog({
    openCreateCardsBatch,
    setOpenCreateCardsBatch,
    errorsAddGiftBatch,
    registerAddGiftBatch,
    watchAddGiftBatch,
    controlAddGiftBatch,
    setValueAddGiftBatch,
    handleSubmitAddGiftBatch,
    handleAddCardsBatch,
    muiDarkTheme,
    loadingAddGiftCardsBatch,
}) {
    const countInputRef = useRef(null);
    useEffect(() => {
        if (openCreateCardsBatch) {
            const timer = setTimeout(() => {
                countInputRef.current?.focus();
                countInputRef.current?.select?.();
            }, 100);

            return () => clearTimeout(timer);
        }
    }, [openCreateCardsBatch]);
    return (
        <Dialog open={openCreateCardsBatch} onOpenChange={setOpenCreateCardsBatch}>
            <DialogContent size="lg" className="overflow-visible">
                <DialogHeader>
                    <DialogTitle className="text-important">Generate new Cards</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmitAddGiftBatch(handleAddCardsBatch)} className="space-y-4 mt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                        <div>
                            <Label className="text-important mb-1">Cards Count</Label>
                            <Input
                                type="number"
                                {...registerAddGiftBatch("count")}
                                ref={(el) => {
                                    registerAddGiftBatch("count").ref(el);
                                    countInputRef.current = el;
                                }}
                                min={1}
                                onInput={(e) => {
                                    const target = e.target;
                                    let value = Number(target.value);
                                    const MAX_COUNT = 500;
                                    if (value > MAX_COUNT) {
                                        target.value = MAX_COUNT.toString();
                                    }
                                }}
                            />
                            {errorsAddGiftBatch.count && (
                                <p className="text-sm text-red-600 mt-1">{errorsAddGiftBatch.count.message}</p>
                            )}
                        </div>

                        <div>
                            <Label className="text-important mb-1">Cards Balance</Label>
                            <Input
                                type="text"
                                placeholder="000.00"
                                value={watchAddGiftBatch("cardsbalance") ?? ""}
                                onChange={(e) => {
                                    let value = e.target.value;

                                    value = value.replace(/[^0-9.]/g, "");
                                    if ((value.match(/\./g) || []).length > 1) {
                                        value = value.replace(/\.(?=.*\.)/, "");
                                    }

                                    e.target.value = value;

                                    setValueAddGiftBatch("cardsbalance", value, { shouldValidate: true });
                                }}
                                inputMode="decimal"

                            />
                            {errorsAddGiftBatch.cardsbalance && (
                                <p className="text-sm text-red-600 mt-1">{errorsAddGiftBatch.cardsbalance.message}</p>
                            )}
                        </div>


                        <div>
                            <Label className="text-important mb-1">Cards Group</Label>
                            <Input type="text" {...registerAddGiftBatch("cardsGroup")} />
                            {errorsAddGiftBatch.cardsGroup && (
                                <p className="text-sm text-red-600 mt-1">{errorsAddGiftBatch.cardsGroup.message}</p>
                            )}
                        </div>
                        <div>


                            <Label className="text-important mb-1">Expired At</Label>
                            <ThemeProvider theme={muiDarkTheme}>
                                <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <Controller
                                        name="expiredAt"
                                        control={controlAddGiftBatch}
                                        render={({ field }) => {
                                            const value = field.value ? dayjs(field.value) : null;
                                            return (
                                                <DateTimePicker
                                                    {...field}
                                                    value={value}
                                                    onChange={(val) => field.onChange(val?.format("YYYY-MM-DD HH:mm:ss") || "")}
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
                                                                '& .MuiPickersSectionList-root': {
                                                                    fontSize: '15px',
                                                                },
                                                                '& .MuiOutlinedInput-input': {
                                                                    color: theme.palette.text.primary,
                                                                    fontSize: "10px",
                                                                },
                                                                '& .MuiInputBase-input::placeholder': {
                                                                    fontSize: "4px",
                                                                    color: theme.palette.text.secondary,
                                                                    opacity: 0.7,
                                                                },
                                                                '& .MuiOutlinedInput-notchedOutline': {
                                                                    borderColor: theme.palette.divider,
                                                                },
                                                                ...(theme.palette.mode === 'dark' && {
                                                                    '& .MuiOutlinedInput-input': {
                                                                        color: '#ffffff',
                                                                        fontSize: "10px",
                                                                    },
                                                                    '& .MuiInputBase-input::placeholder': {
                                                                        color: 'rgba(255, 255, 255, 0.7)',
                                                                        fontSize: "4px",
                                                                    },
                                                                    '& .MuiOutlinedInput-notchedOutline': {
                                                                        borderColor: 'rgba(255, 255, 255, 0.5)',
                                                                    },
                                                                    '&:hover .MuiOutlinedInput-notchedOutline': {
                                                                        borderColor: 'rgba(255, 255, 255, 0.8)',
                                                                    },
                                                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                                        borderColor: '#ff9800',
                                                                    },
                                                                }),
                                                                ...(theme.palette.mode === 'light' && {
                                                                    '& .MuiOutlinedInput-input': {
                                                                        color: '#000000',
                                                                        fontSize: "10px",
                                                                    },
                                                                    '& .MuiInputBase-input::placeholder': {
                                                                        color: 'rgba(0, 0, 0, 0.7)',
                                                                        fontSize: "4px",
                                                                    },
                                                                    '& .MuiOutlinedInput-notchedOutline': {
                                                                        borderColor: 'rgba(0, 0, 0, 0.23)',
                                                                    },
                                                                    className: cn(

                                                                        "text-[#000] dark:text-[#fff] placeholder:text-[#000] dark:placeholder:text-[#fff]  px-0"
                                                                    )
                                                                }),
                                                            })
                                                        },
                                                        popper: {
                                                            container: document.body,
                                                            style: { zIndex: 9999, pointerEvents: "auto" }
                                                        }
                                                    }}
                                                />
                                            );
                                        }}
                                    />
                                </LocalizationProvider>
                            </ThemeProvider>
                            {errorsAddGiftBatch.expiredAt && (
                                <p className="text-sm text-red-600 mt-1">{errorsAddGiftBatch.expiredAt.message}</p>
                            )}
                        </div>


                    </div>


                    <DialogFooter>
                        {loadingAddGiftCardsBatch ? (
                            <Button
                                type="submit"
                                disabled
                                className="w-[150px] flex items-center justify-center"
                            >
                                <FaSpinner className="animate-spin mr-2" />

                            </Button>
                        ) : (

                            <Button type="submit" className='capitalize'>Generate cards</Button>
                        )}

                    </DialogFooter>
                </form>


            </DialogContent>
        </Dialog>
    )
}

export default AddCardsBatchDialog
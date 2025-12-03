"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import { fetchGiftCards } from './giftCardsApis';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { ChevronDown, Columns3, RefreshCcw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Edit2, Trash2, Eye, Upload, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import toast from "react-hot-toast";
import { Label } from "@/components/ui/label";
import { useSections, useOneSectionById } from "../sections/apisSection";
import { FaFileExcel, FaSpinner } from "react-icons/fa";
import { SiMicrosoftexcel } from "react-icons/si";
import { useSession } from "@/provider/SessionContext";
import StatusHandler from "@/lib/StatusHandler";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import PaginationAllItems from "../../components/Pagination";
import { useAuth } from "@/provider/TokenContext";
import VisibleColumnsSelector from "../../components/VisibleColumnsSelector";
import useVisibleColumns from "@/hooks/useVisibleColumns";
import { addCard, addCardsBatch } from "./apis";
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { renderTimeViewClock } from '@mui/x-date-pickers/timeViewRenderers';
import dayjs from 'dayjs'; import { inputVariants } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { useTheme } from "next-themes";
import TransactionsCard from "./components/transactionsCard";
const addGiftCardsBatchSchema = z.object({
  count: z.preprocess(
    (val) => {
      if (val === "" || val === null || val === undefined) {
        return undefined;
      }
      const num = Number(val);
      return isNaN(num) ? undefined : num;
    },
    z
      .number({ required_error: "Count is required" })
      .min(1, "Count must be at least 1")
      .max(200, "Count cannot exceed 500")
  ),

  cardsbalance: z.preprocess(
    (val) => {
      if (val === "" || val === null || val === undefined) {
        return undefined;
      }
      const num = Number(val);
      return isNaN(num) ? undefined : num;
    },
    z
      .number({ required_error: "Card Balance is required" })
      .min(0.01, "Card Balance must be greater than 0")
      .refine(
        (val) => /^\d{1,3}(\.\d{1,2})?$/.test(val.toFixed(2)),
        { message: "Must be a valid decimal like 123.45" }
      )
  ),
  cardsGroup: z
    .string({ required_error: "Cards Group is required" })
    .min(1, "Cards Group is required"),

  // expiredAt: z
  //   .string({ required_error: "Expired date is required" })
  //   .min(1, "Expired date is required")
  //   .refine(
  //     (value) => !isNaN(new Date(value).getTime()),
  //     "Invalid date format"
  //   )
  expiredAt: z
    .string({ required_error: "Expired date is required" })
    .min(1, "Expired date is required")
    .refine(
      (value) => !isNaN(new Date(value).getTime()),
      "Invalid date format"
    )
    .refine(
      (value) => new Date(value).getTime() > Date.now(),
      "Expired date must be a future date"
    )
});


function GiftCards() {
  const [existingCardNumbers, setExistingCardNumbers] = useState([]);

  const AddGiftCardSchema = useMemo(() => {
    return z.object({
      cardCode: z
        .string()
        .regex(/^\d{6}$/, "Card Code must be exactly 6 digits")
        .refine(
          (val) => !existingCardNumbers.includes(val),
          "This Card Number already exists"
        ),

      cardsbalance: z.preprocess(
        (val) => {
          if (val === "" || val === null || val === undefined) {
            return undefined;
          }
          const num = Number(val);
          return isNaN(num) ? undefined : num;
        },
        z
          .number({ required_error: "Card Balance is required" })
          .min(0.01, "Card Balance must be greater than 0")
          .refine(
            (val) => /^\d{1,3}(\.\d{1,2})?$/.test(val.toFixed(2)),
            { message: "Must be a valid decimal like 123.45" }
          )
      ),

      cardsGroup: z
        .string({ required_error: "Cards Group is required" })
        .min(1, "Cards Group is required"),

      expiredAt: z
        .string({ required_error: "Expired date is required" })
        .min(1, "Expired date is required")
        .refine(
          (value) => !isNaN(new Date(value).getTime()),
          "Invalid date format"
        )
        .refine(
          (value) => new Date(value).getTime() > Date.now(),
          "Expired date must be a future date"
        )
    });
  }, [existingCardNumbers]);

  const {
    register,
    handleSubmit: handleSubmitAddGift,
    control: controlAddGift,
    formState: { errors },
    setValue: setValueAddGift,
    watch: watchAddGift,
    reset,
  } = useForm({
    resolver: zodResolver(AddGiftCardSchema),

  });
  const {
    register: registerAddGiftBatch,
    handleSubmit: handleSubmitAddGiftBatch,
    control: controlAddGiftBatch,
    formState: { errors: errorsAddGiftBatch },
    setValue: setValueAddGiftBatch,
    reset: resetAddGiftBatch,
    watch: watchAddGiftBatch
  } = useForm({
    resolver: zodResolver(addGiftCardsBatchSchema),
  });
  // console.log("errors", errors);
  // console.log("errorsAddGiftBatch", errorsAddGiftBatch);

  const { token } = useAuth();
  const { apiBaseUrl, subdomain } = useSubdomin();
  const isOnline = useOnlineStatus();
  const { handleInvalidToken } = useSession();
  const [wasOffline, setWasOffline] = useState(false);

  const {
    data: Cards,
    isLoading: lodaingFetchCards,
    error: errorFetchCards,
    refetch: refetchAllCards,
  } = useSections(token, apiBaseUrl, "gift-cards");
  const [selectedCardId, setSelectedCardId] = useState(null);

  const {
    data: Card,
    isLoading: lodaingFetchCard,
    isFetching: isFetchingCard,
    error: errorFetchCard,
    refetch: refCard,
  } = useOneSectionById(token, apiBaseUrl, "gift-cards", selectedCardId);

  const labelLoadingCards = 'gift Cards'
  const labelLoadingOneCard = 'Card Details'
  const labelLoadingOneCardtransactions = 'Card transactions '
  // if (process.env.NODE_ENV === "development") {
  //   // console.log("apiBaseUrl", apiBaseUrl);
  //   console.log("cards  ", Cards);
  //   console.log("card one", Card);
  //   console.log("selectedCardId", selectedCardId);
  // }
  const inputRef = useRef(null);
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const validTypes = [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
  ];
  const [cardCodeValue, setCardCodeValue] = useState("");
  useEffect(() => {
    if (Cards?.length) {
      setExistingCardNumbers(
        Cards.map((c) => c.card_number?.toString())
      );
    }
  }, [Cards]);

  const itemsPerPage = 10;
  const [currentPage, setCurrentPage] = useState(0);

  const currentItems = Cards?.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  ) || [];

  const defaultColumns = {
    card_number: true,
    coins: true,
    card_group: true,
    used: true,
    spent: true,
    created_at: true,
    updated_at: true,
    expired_at: true,
  };

  const { visibleColumns, setVisibleColumns } = useVisibleColumns('cards-col', defaultColumns)

  // useEffect(() => {
  //   if (selectedCardId) {
  // refCard();
  //   }
  // }, [selectedCardId]);

  useEffect(() => {
    if (!isOnline) {
      setWasOffline(true);
    } else if (isOnline && wasOffline) {
      toast.success("Online now!");
      refetch();
      setWasOffline(false);
    }
  }, [isOnline, wasOffline]);
  useEffect(() => {
    if (errorFetchCards?.message === "Invalid token") {
      handleInvalidToken();
    }
  }, [errorFetchCards, handleInvalidToken]);
  // useEffect(() => {
  //   if (Card) {
  //     resetAddGiftBatch({
  //       cardsbalance: Card.coins,
  //       cardsspent: Card.spent,
  //       cardsGroup: Card.card_group,
  //       expiredAt: Card.expired_at ? Card.expired_at.split(" ")[0] : ""
  //     });
  //   }
  // }, [Card, resetAddGiftBatch]);

  useEffect(() => {
    if (cardCodeValue) {
      setValueAddGift("cardCode", cardCodeValue);
    }
  }, [cardCodeValue]);
  const validateFile = (file) => {
    if (!file) return;
    if (validTypes.includes(file.type)) {
      setFile(file);
      setError("");
    } else {
      setFile(null);
      setError("❌ Only Excel files (.xlsx, .xls) are allowed.");
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    validateFile(selected);
    e.target.value = "";
  }
  const handleRemoveFile = (e) => {
    setFile(null);
    setError("");
    if (inputRef.current) inputRef.current.value = ''
  }

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    validateFile(droppedFile);
  };

  const generateDigitsNumber = () => {
    const number = Math.floor(100000 + Math.random() * 900000);
    const code = number.toString();

    if (existingCardNumbers.includes(code)) {
      toast.error("Card number already exists, generating new one...");
      return generateDigitsNumber();
    }

    setCardCodeValue(code);
    setValueAddGift("cardCode", code, { shouldValidate: true });
  };
  const [openCreateCard, setOpenCreateCard] = useState(false);
  const [openCreateCardsBatch, setOpenCreateCardsBatch] = useState(false);
  const [loadingAddGiftCard, setLoadingAddGiftCard] = useState(false);
  const [loadingAddGiftCardsBatch, setLoadingAddGiftCardsBatch] = useState(false);
  const { theme } = useTheme();
  const muiDarkTheme = createTheme({
    palette: {
      mode: theme === "dark" ? "dark" : "light",
    },
  });

  const handleAddGiftCard = async (data) => {
    setLoadingAddGiftCard(true)
    try {
      console.log("Form data:", data);
      const formatDate = (value) => {
        if (!value) return "";

        const parts = value.split(":");

        if (parts.length === 2) {
          return value + ":00";
        } else if (parts.length === 3) {
          return value;
        } else {
          return value;
        }
      };

      const amount = data.cardsbalance
        ? parseFloat(data.cardsbalance)
        : null;

      const cleaned = {
        card_number: data.cardCode,
        amount: amount,
        card_group: data.cardsGroup,
        expired_at: formatDate(data.expiredAt),
      };
      setCardCodeValue('')
      const res = await addCard(token, apiBaseUrl, cleaned);
      refetchAllCards()
      toast.success(`${res?.data?.messages[0]}` || "Added Successfully!");
      setOpenCreateCard(false);
      reset();
    }
    catch (error) {
      console.error("❌ Add Gift Card Error:", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong";

      toast.error(message);
    } finally {
      setLoadingAddGiftCard(false)
    }
  };

  const handleAddCardsBatch = async (data) => {
    setLoadingAddGiftCardsBatch(true)
    try {
      console.log("Form data:", data);
      const formatDate = (value) => {
        if (!value) return "";

        const parts = value.split(":");

        if (parts.length === 2) {
          return value + ":00";
        } else if (parts.length === 3) {
          return value;
        } else {
          return value;
        }
      };

      const amount = data.cardsbalance
        ? parseFloat(data.cardsbalance)
        : null;

      const cleaned = {
        count: data.count,
        amount: amount,
        card_group: data.cardsGroup,
        expired_at: formatDate(data.expiredAt),
      };
      const res = await addCardsBatch(token, apiBaseUrl, cleaned);
      refetchAllCards()
      toast.success(`${res?.data?.messages[0]}` || "Edit Successfully!");
      setOpenCreateCardsBatch(false);
      resetAddGiftBatch();
      // expiredAt "2025-12-18 13:30:00"
    }
    catch (error) {
      console.error("❌ Add Gift Card Error:", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Something went wrong";

      toast.error(message);
    } finally {
      setLoadingAddGiftCardsBatch(false)
    }
  };
  const handleRemoveGiftCard = (id) => {
    console.log("Remove gift card with id:", id);
    toast.success("Removed Successfully!");

  }
  return (
    <>
      <div className="flex justify-between gap-4 mb-4 items-center">
        <div className="flex gap-4 items-center">


          <Dialog>
            <DialogTrigger asChild>
              <Button className="flex gap-1 items-center capitalize border border-primary hover:text-black dark:hover:text-white" variant="outline" color="orange" disabled={lodaingFetchCards}  >
                <img
                  src="https://img.icons8.com/color/48/microsoft-excel-2019--v1.png"
                  alt="Excel"
                  className="w-6 h-6"

                />  import</Button>

            </DialogTrigger>
            <DialogContent size="lg">
              <DialogHeader>
                <DialogTitle>Import Excel File</DialogTitle>
                <DialogDescription >
                  Drag & drop your Excel file here, or click to browse.
                </DialogDescription>
              </DialogHeader>
              <div
                className="border-2 border-dashed border-default-300 rounded-lg p-10 text-center cursor-pointer hover:border-blue-500 transition"
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => document.getElementById("excelInput").click()}
              >
                <Upload className="mx-auto mb-3 h-8 w-8 text-default-500" />
                <p className="text-sm text-default-600 text-important">
                  Drop your file here or <span className="text-blue-600 underline ">browse</span>
                </p>
                <Input
                  id="excelInput"
                  type="file"
                  accept=".xlsx,.xls"
                  className="hidden"
                  onChange={handleFileChange}
                  ref={inputRef}
                />
              </div>
              {file && (
                <div
                  key={file.name}
                  className="flex justify-between items-center border px-3.5 py-3 my-6 rounded-md shadow-sm"
                >
                  <div className="flex gap-3 items-center">

                    <div className="file-preview">
                      <Upload className="h-6 w-6 text-blue-500" />
                    </div>

                    <div>
                      <div className="text-sm font-medium text-card-foreground">
                        {file.name}
                      </div>
                      <div className="text-xs font-light text-muted-foreground">
                        {(file.size / 1024).toFixed(1)} KB
                      </div>
                    </div>
                  </div>


                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-full hover:bg-red-100"
                    onClick={handleRemoveFile}
                  >
                    <X className="h-5 w-5 text-red-500" />
                  </Button>
                </div>
              )}

              {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
              <DialogFooter>
                <Button

                  className=" border-primary"
                  disabled={!file}
                  onClick={() => {
                    alert("Upload: " + file.name);
                  }}
                >
                  import
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Generate card */}
          <Dialog open={openCreateCardsBatch} onOpenChange={setOpenCreateCardsBatch}>
            <DialogTrigger asChild>
              <Button className="capitalize" disabled={lodaingFetchCards}>Generate cards</Button>
            </DialogTrigger>
            <DialogContent size="lg" className="overflow-visible">
              <DialogHeader>
                <DialogTitle className="text-important">Generate new Cards</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmitAddGiftBatch(handleAddCardsBatch)} className="space-y-4 mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  <div>
                    <Label className="text-important mb-1">Cards Count</Label>
                    <Input type="number" {...registerAddGiftBatch("count")} min={1}
                      onInput={(e) => {
                        const target = e.target;
                        let value = Number(target.value);
                        const MAX_COUNT = 500;
                        if (value > MAX_COUNT) {
                          target.value = MAX_COUNT.toString();
                        }
                      }} />
                    {errorsAddGiftBatch.count && (
                      <p className="text-sm text-red-600 mt-1">{errorsAddGiftBatch.count.message}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-important mb-1">Cards Balance</Label>
                    <Input
                      type="text"
                      placeholder="000.00"
                      value={watchAddGiftBatch("cardsbalance") || ""}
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
                      maxLength={6}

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
                                          inputVariants({
                                            color: "default",
                                            size: "md",
                                            variant: "bordered",
                                            radius: "md",
                                          }),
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

                    <Button type="submit" className='capitalize' >Add cards</Button>
                  )}

                </DialogFooter>
              </form>


            </DialogContent>
          </Dialog>
        </div>
        <div className="flex justify- gap-4 my- items-center">






          <VisibleColumnsSelector
            visibleColumns={visibleColumns}
            setVisibleColumns={setVisibleColumns}
            excluded={["card_number"]}
            isLoading={lodaingFetchCards}
          />
          {/* add card */}
          <Dialog open={openCreateCard} onOpenChange={setOpenCreateCard}>
            <DialogTrigger asChild>
              <Button className="capitalize" disabled={lodaingFetchCards}>add card</Button>
            </DialogTrigger>
            <DialogContent size="lg">
              <DialogHeader>
                <DialogTitle className="text-important">Add New Card</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmitAddGift(handleAddGiftCard)} className="space-y-4 mt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-important  mb-1">Card Code</Label>
                    <div className="relative">
                      <Input
                        {...register("cardCode")}
                        type="text"
                        inputMode="numeric"
                        pattern="\d*"
                        maxLength={6}
                        value={cardCodeValue}

                        onChange={(e) => {
                          const v = e.target.value.replace(/\D/g, "");
                          if (v.length <= 6) setCardCodeValue(v);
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
                  <div>
                    <Label className="text-important  mb-1">Card Balance</Label>
                    <Input
                      type="text"
                      value={watchAddGift("cardsbalance") || ""}
                      placeholder="000.00"
                      onChange={(e) => {
                        let value = e.target.value;
                        value = value.replace(/[^0-9.]/g, "");

                        if ((value.match(/\./g) || []).length > 1) {
                          value = value.replace(/\.(?=.*\.)/, "");
                        }
                        e.target.value = value;
                        setValueAddGift("cardsbalance", value, { shouldValidate: true })
                      }}
                      inputMode="decimal"
                      maxLength={6}
                    />
                    {errors.cardsbalance && (
                      <p className="text-sm text-red-600 mt-1">{errors.cardsbalance.message}</p>
                    )}
                  </div>


                  <div>
                    <Label className="text-important  mb-1">Card Group</Label>
                    <Input type="text"  {...register("cardsGroup")} />
                    {errors.cardsGroup && (
                      <p className="text-sm text-red-600 mt-1">{errors.cardsGroup.message}</p>
                    )}
                  </div>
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
                                      },
                                      '& .MuiInputBase-input::placeholder': {
                                        color: theme.palette.text.secondary,
                                        opacity: 0.7,
                                      },
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderColor: theme.palette.divider,
                                      },
                                      ...(theme.palette.mode === 'dark' && {
                                        '& .MuiOutlinedInput-input': {
                                          color: '#ffffff', 
                                        },
                                        '& .MuiInputBase-input::placeholder': {
                                          color: 'rgba(255, 255, 255, 0.7)', 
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
                                        },
                                        '& .MuiInputBase-input::placeholder': {
                                          color: 'rgba(0, 0, 0, 0.7)',
                                        },
                                        '& .MuiOutlinedInput-notchedOutline': {
                                          borderColor: 'rgba(0, 0, 0, 0.23)',
                                        },
                                        className: cn(
                                          inputVariants({
                                            color: "default",
                                            size: "md",
                                            variant: "bordered",
                                            radius: "md",
                                          }),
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
                              // className="w-full"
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

                    <Button type="submit" className='capitalize' disabled={lodaingFetchCards}>Add card</Button>
                  )}
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>


      </div >
      <div className="rounded-md bg-card text-card-foreground shadow-sm p-4">
        <StatusHandler
          refetch
          isOnline={isOnline}
          isLoading={lodaingFetchCards}
          error={errorFetchCards}
          isEmpty={Cards?.length === 0}
          emptyMessage={`No ${labelLoadingCards} found`}
          loadingMessage={`Loading ${labelLoadingCards}`}
          errorMessage={`Error loading ${labelLoadingCards}`}>
          <Table className="rounded-lg border border-default-200 shadow-sm">

            <TableHeader className="bg-gray-200 dark:bg-gray-900">
              <TableRow>
                {visibleColumns.card_number && <TableHead>Card Number</TableHead>}
                {visibleColumns.coins && <TableHead>Coins</TableHead>}
                {visibleColumns.card_group && <TableHead>Card Group</TableHead>}
                {visibleColumns.spent && <TableHead>spent</TableHead>}
                {visibleColumns.used && <TableHead>Used</TableHead>}
                {visibleColumns.created_at && <TableHead>Created At</TableHead>}
                {visibleColumns.expired_at && <TableHead>Expired At</TableHead>}
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>


            <TableBody>
              {currentItems?.map((row) => (
                <TableRow key={row.id} >
                  {visibleColumns.card_number && (
                    <TableCell className="text-important">{row.card_number}</TableCell>
                  )}
                  {visibleColumns.coins && (
                    <TableCell className="text-important">{row.coins}</TableCell>
                  )}
                  {visibleColumns.card_group && (
                    <TableCell className="text-important">{row.card_group}</TableCell>
                  )}
                  {visibleColumns.spent && (
                    <TableCell className="text-important">{row.spent}</TableCell>
                  )}
                  {visibleColumns.used && (
                    <TableCell className="text-important">
                      {row.used ? "true" : "false"}
                    </TableCell>
                  )}

                  {visibleColumns.created_at && (
                    <TableCell className="text-important">{row.created_at}</TableCell>
                  )}
                  {visibleColumns.expired_at && (
                    <TableCell className="text-important">{row.expired_at}</TableCell>
                  )}

                  <TableCell className="text-right">
                    <div className="flex justify-end gap-3">

                      {/* <Dialog>
                        <DialogTrigger asChild>
                          <Edit2 className="h-5 w-5 cursor-pointer hover:text-primary" onClick={() => setSelectedCardId(row.id)} />
                        </DialogTrigger>
                        <DialogContent size="lg">
                          <DialogHeader>
                            <DialogTitle className="text-important">Edit New Card</DialogTitle>
                          </DialogHeader>

                          <StatusHandler
                            refetch
                            isOnline={isOnline}
                            isLoading={lodaingFetchCard}
                            error={errorFetchCard}
                            isEmpty={Cards?.length === 0}
                            emptyMessage={`No ${labelLoadingOneCard} found`}
                            loadingMessage={`Loading ${labelLoadingOneCard}...`}
                            errorMessage={`Error loading ${labelLoadingOneCard}`}>
                            <form onSubmit={handleSubmitAddGiftBatch(handleEditGiftCard)} className="space-y-4 mt-4">
                              <div>
                                <Label>Cards Value</Label>
                                <Input type="number" {...registerAddGiftBatch("cardsbalance", { valueAsNumber: true })} />
                                {errorsAddGiftBatch.cardsbalance && (
                                  <p className="text-sm text-red-600">{errorsAddGiftBatch.cardsbalance.message}</p>
                                )}
                              </div>

                              <div>
                                <Label>Cards Spent</Label>
                                <Input type="number" {...registerAddGiftBatch("cardsspent", { valueAsNumber: true })} />
                                {errorsAddGiftBatch.cardsspent && (
                                  <p className="text-sm text-red-600">{errorsAddGiftBatch.cardsbalance.message}</p>
                                )}
                              </div>

                              <div>
                                <Label>Cards Group</Label>
                                <Input type="text" {...registerAddGiftBatch("cardsGroup")} />
                                {errorsAddGiftBatch.cardsGroup && (
                                  <p className="text-sm text-red-600">{errorsAddGiftBatch.cardsGroup.message}</p>
                                )}
                              </div>

                              <div>
                                <Label>Expired At</Label>
                                <Input type="date" {...registerAddGiftBatch("expiredAt")} />
                                {errorsAddGiftBatch.expiredAt && (
                                  <p className="text-sm text-red-600">{errorsAddGiftBatch.expiredAt.message}</p>
                                )}
                              </div>

                              <DialogFooter>
                                <Button type="submit" className="capitalize">edit card</Button>
                              </DialogFooter>
                            </form>

                          </StatusHandler>
                        </DialogContent>
                      </Dialog> */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <button
                            onClick={() => {
                              setSelectedCardId(row.id);
                              refCard();
                            }}
                          >
                            <Eye className="h-5 w-5 cursor-pointer hover:text-primary" />
                          </button>
                        </DialogTrigger>

                        <DialogContent hiddenCloseIcon={true} size="4xl">
                          <DialogHeader className='flex items-center justify-between mb-3'>
                            <DialogTitle className="text-important">Transactions</DialogTitle>
                            <DialogPrimitive.Close className=" rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                              <X className="h-4 w-4" />
                              <span className="sr-only">Close</span>
                            </DialogPrimitive.Close>

                          </DialogHeader>

                          <StatusHandler
                            refetch={refCard}
                            isOnline={isOnline}
                            isLoading={lodaingFetchCard || isFetchingCard}
                            error={errorFetchCard}
                            isEmpty={Card?.transactions?.length === 0}
                            emptyMessage={`No ${labelLoadingOneCardtransactions} found`}
                            loadingMessage={`Loading ${labelLoadingOneCardtransactions}`}
                            errorMessage={`Error loading ${labelLoadingOneCardtransactions}`}
                          >
                            {Card?.transactions && Card.transactions.length > 0 && (
                              <TransactionsCard Card={Card} lodaingFetchCard={lodaingFetchCard} />
                            )}
                          </StatusHandler>
                        </DialogContent>
                      </Dialog>


                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <PaginationAllItems
            currentItems={currentItems}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            pageCount={Math.ceil(Cards?.length / itemsPerPage)}
            isLoading={lodaingFetchCards}
          />
        </StatusHandler>
      </div>
    </ >
  )
}

export default GiftCards
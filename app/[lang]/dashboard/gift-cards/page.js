"use client";
import { useEffect, useRef, useState ,useMemo } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, Columns3, RefreshCcw , Eye, Upload, X ,Coins } from "lucide-react";
import { Button } from "@/components/ui/button";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Card as CardTable } from "@/components/ui/card";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Edit2, Trash2} from "lucide-react";
import { Input } from "@/components/ui/input";
import toast from "react-hot-toast";
import { useSections, useOneSectionById } from "../sections/apisSection";
import { useSession } from "@/provider/SessionContext";
import StatusHandler from "@/lib/StatusHandler";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import PaginationAllItems from "../../components/Pagination";
import { useAuth } from "@/provider/TokenContext";
import useVisibleColumns from "@/hooks/useVisibleColumns";
import { addCard, addCardsBatch } from "./apis";
import {  createTheme } from '@mui/material/styles';
import { useTheme } from "next-themes";
import TransactionsCard from "./components/transactionsDialog/transactionsCard";
import { AddGiftCardSchema, addGiftCardsBatchSchema } from "./shcemas/giftCardSchemas";
import AddCardsBatchDialog from "../../components/giftCards/dialogs/addCardsBatchDialog";
import AddCardDialog from "../../components/giftCards/dialogs/AddCardDialog";
import AddNavigationButton from "../../components/BaseTable/addNavigationButton";
import TableCard from "@/app/[lang]/components/BaseTable/table";
import dayjs from "dayjs";
function GiftCards() {
  const [existingCardNumbers, setExistingCardNumbers] = useState([]);
  const addCardSchema = AddGiftCardSchema(existingCardNumbers);
  const router = useRouter();

  const getTodayCardGroup = () => {
  const today = new Date();
  return `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
};

const getTomorrowStart = () => {
  return dayjs().add(1, "day").startOf("day").format("YYYY-MM-DD HH:mm:ss");
};
  const {
  register,
  handleSubmit: handleSubmitAddGift,
  control: controlAddGift,
  formState: { errors },
  setValue: setValueAddGift,
  watch: watchAddGift,
  reset,
} = useForm({
  resolver: zodResolver(addCardSchema),
  defaultValues: {
    cardCode: "",
    cardsbalance: "",
    cardsGroup: getTodayCardGroup(),
    expiredAt: getTomorrowStart(),
  },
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
     defaultValues: {
    count: "",
    cardsbalance: "",
    cardsGroup: getTodayCardGroup(),
    expiredAt: getTomorrowStart(),
  },
  });

  const { token } = useAuth();
  const { apiBaseUrl } = useSubdomin();
  const isOnline = useOnlineStatus();
  const { handleInvalidToken } = useSession();
  const [wasOffline, setWasOffline] = useState(false);
const searchInputRef = useRef(null);
const searchTimerRef = useRef(null);
const [searchCardNumber, setSearchCardNumber] = useState("");
const [searchedCardId, setSearchedCardId] = useState(null);
const [debouncedSearchCardNumber, setDebouncedSearchCardNumber] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;

  const {
  data: Cards,
  isLoading: lodaingFetchCards,
  error: errorFetchCards,
  refetch: refetchAllCards,
   isFetching: isFetchingCards,
} = useSections(
  token,
  apiBaseUrl,
  "gift-cards",
  undefined,
  undefined,
  {
    page: currentPage + 1,
    pageSize: itemsPerPage,
  }
);

const currentItems = Cards?.data || [];
const pageCount = Number(Cards?.last_page || 1);
  const [selectedCardId, setSelectedCardId] = useState(null);

  const {
    data: Card,
    isLoading: lodaingFetchCard,
    isFetching: isFetchingCard,
    error: errorFetchCard,
    refetch: refCard,
  } = useOneSectionById(token, apiBaseUrl, "gift-cards", selectedCardId);
const {
  data: searchedCard,
  isLoading: loadingSearchCard,
  isFetching: isFetchingSearchCard,
  error: errorSearchCard,
  refetch: refetchSearchCard,
  
} = useOneSectionById(
  token,
  apiBaseUrl,
  "gift-cards/search",
  debouncedSearchCardNumber
);


  const inputRef = useRef(null);
  const cardCodeInputRef =useRef(null);
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [cardCodeValue, setCardCodeValue] = useState("");

  const [openCreateCard, setOpenCreateCard] = useState(false);
  const [openCreateCardsBatch, setOpenCreateCardsBatch] = useState(false);
  const [loadingAddGiftCard, setLoadingAddGiftCard] = useState(false);
  const [loadingAddGiftCardsBatch, setLoadingAddGiftCardsBatch] = useState(false); 
  const { theme } = useTheme();
  const validTypes = [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
  ];

const muiDarkTheme = useMemo(() => {
  return createTheme({
    palette: {
      mode: theme === "dark" ? "dark" : "light",
    },
  });
}, [theme]);

const defaultColumns = useMemo(() => ({
  card_number: true,
  coins: true,
  card_group: true,
  used: true,
  spent: true,
  balance: true,
  currency: true,
  created_at: true,
  updated_at: true,
  expired_at: true,
  status: true,
  actions: true,
}), []);


  const { visibleColumns, setVisibleColumns } = useVisibleColumns('cards-col', defaultColumns)
const columns = useMemo(
  () => [
    {
      key: "card_number",
      label: "Card Number",
      render: (row) => row.card_number,
    },
    {
      key: "card_group",
      label: "Card Group",
      render: (row) => row.card_group,
    },
    {
      key: "coins",
      label: "Coins",
      render: (row) => Number(row.coins).toFixed(3),
    },
    {
      key: "spent",
      label: "Spent",
      render: (row) => row.spent,
    },
    {
      key: "balance",
      label: "Balance",
      render: (row) => Number(row.balance).toFixed(3),
    },
    {
      key: "created_at",
      label: "Created At",
      render: (row) => row.created_at,
    },
    {
      key: "expired_at",
      label: "Expired At",
      render: (row) => row.expired_at,
    },
    {
  key: "status",
  label: "Status",
  center: true,
  // render: (row) => (row.active ? "Active" : "Inactive"),
render: (row) => (
  <span
    className={`px-3 py-1 rounded-full text-xs font-medium
      ${
        row.active
          ? "bg-green-100 text-green-700"
          : "bg-orange-100 text-orange-700"
      }
    `}
  >
    {row.active ? "Active" : "Inactive"}
  </span>
),
},
    {
      key: "actions",
      label: "Transactions",
      center: true,
      render: (row) => (
        <div className="flex justify-end gap-3">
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
              <DialogHeader className="flex items-center justify-between mb-3">
                <DialogTitle className="text-important">
                  Transactions
                </DialogTitle>
                <DialogPrimitive.Close className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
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
                emptyMessage={`No Card transactions found`}
                loadingMessage={`Loading Card transactions`}
                errorMessage={`Error loading Card transactions`}
              >
                {Card?.transactions && Card.transactions.length > 0 && (
                  <TransactionsCard
                    Card={Card}
                    lodaingFetchCard={lodaingFetchCard}
                  />
                )}
              </StatusHandler>
            </DialogContent>
          </Dialog>
        </div>
      ),
    },
  ],
  [Card, errorFetchCard, isFetchingCard, isOnline, lodaingFetchCard, refCard]
);
  // useEffect(() => {
  //   if (selectedCardId) {
  // refCard();
  //   }
  // }, [selectedCardId]);

 useEffect(() => {
  if (currentItems.length) {
    setExistingCardNumbers(
      currentItems.map((c) => c.card_number?.toString())
    );
  }
}, [currentItems]);

useEffect(() => {
  if (!isOnline) {
    setWasOffline(true);
  } else if (isOnline && wasOffline) {
    toast.success("Online now!");
    refetchAllCards();
    setWasOffline(false);
  }
}, [isOnline, wasOffline, refetchAllCards]);

  useEffect(() => {
    if (errorFetchCards?.message === "Invalid token") {
      handleInvalidToken();
    }
  }, [errorFetchCards, handleInvalidToken]);


useEffect(() => {
  setValueAddGift("cardCode", cardCodeValue, { shouldValidate: true });
}, [cardCodeValue, setValueAddGift]);


  useEffect(() => {
  if (searchTimerRef.current) {
    clearTimeout(searchTimerRef.current);
  }

  if (!searchCardNumber.trim()) {
    setDebouncedSearchCardNumber("");
    return;
  }

  searchTimerRef.current = setTimeout(() => {
    setDebouncedSearchCardNumber(searchCardNumber.trim());

    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    });
  }, 400);

  return () => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
  };
}, [searchCardNumber]);

useEffect(() => {
  if (openCreateCard) {
    const defaultGroup = getTodayCardGroup();
    const defaultExpiredAt = getTomorrowStart();

    setCardCodeValue("");
    reset({
      cardCode: "",
      cardsbalance: "",
      cardsGroup: defaultGroup,
      expiredAt: defaultExpiredAt,
    });
  }
}, [openCreateCard, reset]);
useEffect(() => {
  if (openCreateCard) {
    const timer = setTimeout(() => {
      cardCodeInputRef.current?.focus();
      cardCodeInputRef.current?.select?.();
    }, 100);

    return () => clearTimeout(timer);
  }
}, [openCreateCard]);
useEffect(() => {
  if (openCreateCardsBatch) {
    resetAddGiftBatch({
      count: "",
      cardsbalance: "",
      cardsGroup: getTodayCardGroup(),
      expiredAt: getTomorrowStart(),
    });
  }
}, [openCreateCardsBatch, resetAddGiftBatch]);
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

      // const amount = data.cardsbalance
      //   ? parseFloat(data.cardsbalance)
      //   : null;
      const amount =
  data.cardsbalance !== "" &&
  data.cardsbalance !== null &&
  data.cardsbalance !== undefined
    ? parseFloat(data.cardsbalance)
    : null;

      const cleaned = {
        card_number: data.cardCode,
        amount: amount,
        card_group: data.cardsGroup,
        expired_at: formatDate(data.expiredAt),
      };
      const res = await addCard(token, apiBaseUrl, cleaned);
      refetchAllCards()
      toast.success(`${res?.data?.messages[0]}` || "Added Successfully!");
      setCardCodeValue('')
      setOpenCreateCard(false);
      // reset();
      reset({
  cardCode: "",
  cardsbalance: "",
  cardsGroup: getTodayCardGroup(),
  expiredAt: getTomorrowStart(),
});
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
const handleSearchChange = (e) => {
  const value = e.target.value;
  setSearchCardNumber(value);
};

const handleSearchFocus = () => {
  searchInputRef.current?.select();
};
const hasSearch = !!debouncedSearchCardNumber;

const searchedRows = searchedCard
  ? Array.isArray(searchedCard)
    ? searchedCard
    : [searchedCard]
  : [];

const rowsToRender = hasSearch ? searchedRows : currentItems;

const isInitialLoading =
  hasSearch
    ? (loadingSearchCard && rowsToRender.length === 0)
    : (lodaingFetchCards && rowsToRender.length === 0);


  const addCardProps = {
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
  };

  const addCardsBatchProps = {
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
    lodaingFetchCards,
  };

  return (
    <>
      <div className="flex justify-between mb-2 items-center">
        <div className="flex gap-2 items-center">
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

          <Button
            className="capitalize"
            disabled={lodaingFetchCards}
            onClick={() => setOpenCreateCardsBatch(true)}
          >
            Generate cards
          </Button>

          {openCreateCardsBatch && (
           <AddCardsBatchDialog  {...addCardsBatchProps} />
          )} 

          <div className="relative w-[280px] ">
  <Input
    ref={searchInputRef}
    value={searchCardNumber}
    onChange={handleSearchChange}
    onFocus={handleSearchFocus}
    placeholder="Search by Card Number"
    className="pr-8"
  />

  {searchCardNumber && (
    <button
      onClick={() => {
        setSearchCardNumber("");
        setDebouncedSearchCardNumber("");
        setSearchedCardId(null);
      }}
      className="absolute right-2 top-1/2 -translate-y-1/2 text-red-500 hover:text-red-700"
    >
      <X className="w-4 h-4" />
    </button>
  )}
</div>
        </div>

        <div className="flex gap-2 items-center">
          <Button
  variant="outline"
  className="flex items-center gap-2 hover:bg-transparent"
  disabled={lodaingFetchCards || isFetchingCards}
  onClick={() => refetchAllCards()}
>
  <RefreshCcw
    className={`w-4 h-4 ${
      isFetchingCards ? "animate-spin" : ""
    }`}
  />
</Button>
          <Button
            variant="outline"
            className="flex items-center gap-2 capitalize"
            disabled={lodaingFetchCards}
            onClick={() => router.push("/en/dashboard/gift-cards/currency")}
          >
            <Coins className="h-4 w-4" />
            currencies
          </Button>
          
          {/* <VisibleColumnsSelector
            visibleColumns={visibleColumns}
            setVisibleColumns={setVisibleColumns}
            excluded={["card_number"]}
            isLoading={lodaingFetchCards}
          /> */}
          {/* add card */}

        <AddNavigationButton
  setOpen={setOpenCreateCard}
  isLoading={lodaingFetchCards}
  label="card"
/>

<AddCardDialog {...addCardProps} />
        </div>
      </div >
      <CardTable className="px-2 pt-2">
    <StatusHandler
  refetch={hasSearch ? refetchSearchCard : refetchAllCards}
  isOnline={isOnline}
  isLoading={hasSearch ? (loadingSearchCard || isFetchingSearchCard) : lodaingFetchCards}
  error={hasSearch ? errorSearchCard : errorFetchCards}
  isEmpty={rowsToRender?.length === 0}
  emptyMessage={hasSearch ? `No card found` : `No gift Cards found`}
  loadingMessage={hasSearch ? `Searching card...` : `Loading gift Cards`}
  errorMessage={hasSearch ? `Error searching card` : `Error loading gift Cards`}
>
       <TableCard
  columns={columns}
  visibleColumns={visibleColumns}
  currentItems={rowsToRender}
  isFetching={!hasSearch && isFetchingCards}
/>
        {!hasSearch && (
  <PaginationAllItems
    currentItems={currentItems}
    currentPage={currentPage}
    setCurrentPage={setCurrentPage}
   pageCount={pageCount}
    isLoading={lodaingFetchCards}
  />
)}
        </StatusHandler>
      </CardTable>
    </ >
  )
}

export default GiftCards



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
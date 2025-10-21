"use client";
import { useEffect, useRef, useState } from "react";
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
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Edit2, Trash2, Eye, Upload, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import toast from "react-hot-toast";
import { Label } from "@/components/ui/label";
import { useSections, useOneSectionById } from "../sections/apisSection";
import { FaFileExcel } from "react-icons/fa";
import { SiMicrosoftexcel } from "react-icons/si";
import { useSession } from "@/provider/SessionContext";
import StatusHandler from "@/lib/StatusHandler";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import PaginationAllItems from "../../components/Pagination";
import { useAuth } from "@/provider/TokenContext";
const formSchema = z.object({
  cardsCount: z
    .number({ invalid_type_error: "Cards Count must be a number" })
    .min(1, "Required"),
  cardsValue: z
    .number({ invalid_type_error: "Cards Value must be a number" })
    .min(1, "Required"),
  cardsGroup: z.string().min(1, "Cards Group is required"),
  expiredAt: z.string().min(1, "Expired date is required"),
});
function GiftCards() {
  const {
    register,
    handleSubmit: handleSubmitAddGift,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cardsCount: undefined,
      cardsValue: undefined,
      cardsGroup: "",
      expiredAt: "",
    },
  });
  const {
    register: registerEdit,
    handleSubmit: handleSubmitEditGift,
    formState: { errors: errorsEdit },
    reset: resetEdit,
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      cardsspent: undefined,
      cardsValue: undefined,
      cardsGroup: "",
      expiredAt: "",
    },
  });
  const { token } = useAuth();
  const { apiBaseUrl, subdomain } = useSubdomin();
  const isOnline = useOnlineStatus();
  const { handleInvalidToken } = useSession();
  const [wasOffline, setWasOffline] = useState(false);

  const {
    data: Cards,
    isLoading: lodaingFetchCards,
    error: errorFetchCards,
    refetch,
  } = useSections(token, apiBaseUrl, "gift-cards");
  const [selectedCardId, setSelectedCardId] = useState(null);

  const {
    data: Card,
    isLoading: lodaingFetchCard, isFetching: isFetchingCard,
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
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;

  // كل مرة تتغير Card.transactions
  const currentItems = Card?.transactions?.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  ) || [];

  const [visibleColumns, setVisibleColumns] = useState({
    card_number: true,
    coins: true,
    card_group: true,
    used: true,
    spent: true,
    created_at: true,
    updated_at: true,
    expired_at: true,
  });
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
  useEffect(() => {
    if (Card) {
      resetEdit({
        cardsValue: Card.coins,
        cardsspent: Card.spent,
        cardsGroup: Card.card_group,
        expiredAt: Card.expired_at ? Card.expired_at.split(" ")[0] : ""
      });
    }
  }, [Card, resetEdit]);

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

  const handleAddGiftCard = (data) => {
    console.log("Form data:", data);
    toast.success("Added Successfully!");
    reset();
  };
  const handleEditGiftCard = (data) => {
    console.log("Form data:", data);
    toast.success("edtit Successfully!");
    resetEdit();
  };
  const handleRemoveGiftCard = (id) => {
    console.log("Remove gift card with id:", id);
    toast.success("Removed Successfully!");

  }
  return (
    <div className="">

      <div className="flex justify-between gap-4 my- items-center">
        <div className="flex gap-4 items-center">


          <Dialog>
            <DialogTrigger asChild>
              <Button className="flex gap-1 items-center capitalize border border-primary" variant="outline" color="orange" >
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
                    // هنا تقدر تبعت الملف للـ API
                  }}
                >
                  import
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <div className='flex items-end justify-end my-4'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Columns <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                {Object.keys(visibleColumns).map((colKey) => (
                  <DropdownMenuCheckboxItem
                    key={colKey}
                    className="capitalize"
                    checked={visibleColumns[colKey]}
                    onCheckedChange={(value) =>
                      setVisibleColumns((prev) => ({ ...prev, [colKey]: value }))
                    }
                  >
                    {colKey.replace("_", " ")}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="flex justify- gap-4 my- items-center">






          <Dialog>
            <DialogTrigger asChild>
              <Button className="capitalize ">Generate card</Button>
            </DialogTrigger>
            <DialogContent size="lg">
              <DialogHeader>
                <DialogTitle className="text-important">Generate Card</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmitAddGift(handleAddGiftCard)} className="space-y-4 mt-4">
                {/* Cards Count */}
                <div>
                  <Label>Cards Count</Label>
                  <Input type="number" {...register("cardsValue", { valueAsNumber: true })} />
                  {errors.cardsValue && (
                    <p className="text-sm text-red-600">{errors.cardsValue.message}</p>
                  )}
                </div>

                {/* Cards Value */}
                <div>
                  <Label>Cards Spent</Label>
                  <Input type="number" {...register("cardsspent", { valueAsNumber: true })} />
                  {errors.cardsspent && (
                    <p className="text-sm text-red-600">{errors.cardsspent.message}</p>
                  )}
                </div>

                {/* Cards Group */}
                <div>
                  <Label>Cards Group</Label>
                  <Input type="text" {...register("cardsGroup")} />
                  {errors.cardsGroup && (
                    <p className="text-sm text-red-600">{errors.cardsGroup.message}</p>
                  )}
                </div>

                {/* Expired At */}
                <div>
                  <Label>Expired At</Label>
                  <Input type="date" {...register("expiredAt")} />
                  {errors.expiredAt && (
                    <p className="text-sm text-red-600">{errors.expiredAt.message}</p>
                  )}
                </div>

                <DialogFooter>
                  <Button type="submit" className='capitalize'>Add gift card</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="capitalize">add card</Button>
            </DialogTrigger>
            <DialogContent size="lg">
              <DialogHeader>
                <DialogTitle className="text-important">Add New Card</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmitAddGift(handleAddGiftCard)} className="space-y-4 mt-4">
                {/* Cards Count */}

                {/* Cards Value */}
                <div>
                  <Label>Cards Value</Label>
                  <Input type="number" {...register("cardsValue", { valueAsNumber: true })} />
                  {errors.cardsValue && (
                    <p className="text-sm text-red-600">{errors.cardsValue.message}</p>
                  )}
                </div>

                {/* Cards Group */}
                <div>
                  <Label>Cards Group</Label>
                  <Input type="text" {...register("cardsGroup")} />
                  {errors.cardsGroup && (
                    <p className="text-sm text-red-600">{errors.cardsGroup.message}</p>
                  )}
                </div>

                {/* Expired At */}
                <div>
                  <Label>Expired At</Label>
                  <Input type="date" {...register("expiredAt")} />
                  {errors.expiredAt && (
                    <p className="text-sm text-red-600">{errors.expiredAt.message}</p>
                  )}
                </div>

                <DialogFooter>
                  <Button type="submit" className='capitalize'>Add gift card</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>


      </div>
      <div class="rounded-md bg-card text-card-foreground shadow-sm p-4">


        <StatusHandler
          refetch
          isOnline={isOnline}
          isLoading={lodaingFetchCards}
          error={errorFetchCards}
          isEmpty={Cards?.length === 0}
          emptyMessage={`No ${labelLoadingCards} found`}
          loadingMessage={`Loading ${labelLoadingCards}...`}
          errorMessage={`Error loading ${labelLoadingCards}`}>
          <Table className="rounded-lg border border-default-200 shadow-sm">

            <TableHeader className="bg-gray-200 dark:bg-gray-900">
              <TableRow>
                {visibleColumns.card_number && <TableHead>Card Number</TableHead>}
                {visibleColumns.coins && <TableHead>Coins</TableHead>}
                {visibleColumns.card_group && <TableHead>Card Group</TableHead>}
                {visibleColumns.spent && <TableHead>spent</TableHead>}
                {visibleColumns.used && <TableHead>Used</TableHead>}
                {visibleColumns.expired_at && <TableHead>Expired At</TableHead>}
                {visibleColumns.created_at && <TableHead>Created At</TableHead>}
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>


            <TableBody>
              {Cards?.map((row) => (
                <TableRow key={row.id}>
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
                  {/* {visibleColumns.updated_at && (
                    <TableCell className="text-important">{row.updated_at}</TableCell>
                  )} */}
                  {visibleColumns.expired_at && (
                    <TableCell className="text-important">{row.expired_at}</TableCell>
                  )}

                  <TableCell className="text-right">
                    <div className="flex justify-end gap-3">

                      <Dialog>
                        <DialogTrigger asChild>
                          <Edit2 className="h-5 w-5 cursor-pointer hover:text-primary" onClick={() => setSelectedCardId(row.id)} />
                          {/* <button className=" hover:underline text-sm"  >
                          </button> */}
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
                            <form onSubmit={handleSubmitEditGift(handleEditGiftCard)} className="space-y-4 mt-4">
                              <div>
                                <Label>Cards Value</Label>
                                <Input type="number" {...registerEdit("cardsValue", { valueAsNumber: true })} />
                                {errorsEdit.cardsValue && (
                                  <p className="text-sm text-red-600">{errorsEdit.cardsValue.message}</p>
                                )}
                              </div>

                              <div>
                                <Label>Cards Spent</Label>
                                <Input type="number" {...registerEdit("cardsspent", { valueAsNumber: true })} />
                                {errorsEdit.cardsspent && (
                                  <p className="text-sm text-red-600">{errorsEdit.cardsValue.message}</p>
                                )}
                              </div>

                              <div>
                                <Label>Cards Group</Label>
                                <Input type="text" {...registerEdit("cardsGroup")} />
                                {errorsEdit.cardsGroup && (
                                  <p className="text-sm text-red-600">{errorsEdit.cardsGroup.message}</p>
                                )}
                              </div>

                              <div>
                                <Label>Expired At</Label>
                                <Input type="date" {...registerEdit("expiredAt")} />
                                {errorsEdit.expiredAt && (
                                  <p className="text-sm text-red-600">{errorsEdit.expiredAt.message}</p>
                                )}
                              </div>

                              <DialogFooter>
                                <Button type="submit" className="capitalize">edit card</Button>
                              </DialogFooter>
                            </form>

                          </StatusHandler>
                        </DialogContent>
                      </Dialog>
                      {/* <Dialog>
                        <DialogTrigger asChild>
                          <button onClick={() => {
                            setSelectedCardId(row.id);
                            // refCard();
                          }}>
                            <Eye className="h-5 w-5 cursor-pointer hover:text-primary" />
                          </button>
                        </DialogTrigger>
                        <DialogContent size="4xl">
                          <DialogHeader>
                            <DialogTitle className="text-important">transactions card</DialogTitle>
                          </DialogHeader>

                          <StatusHandler
                            refetch
                            isOnline={isOnline}
                            isLoading={lodaingFetchCard}
                            error={errorFetchCard}
                            isEmpty={Card?.transactions?.length === 0}
                            emptyMessage={`No ${labelLoadingOneCardtransactions} found`}
                            loadingMessage={`Loading ${labelLoadingOneCardtransactions}...`}
                            errorMessage={`Error loading ${labelLoadingOneCardtransactions}`}>
                            {Card?.transactions && Card.transactions.length > 0 && (
                              <Table className="rounded-lg border border-default-200 shadow-sm">
                                <TableHeader className="bg-gray-200 dark:bg-gray-900">
                                  <TableRow>
                                    <TableHead className='text-left'>Ref</TableHead>
                                    <TableHead className='text-left'>Amount</TableHead>
                                    <TableHead className='text-left'>Check</TableHead>
                                    <TableHead className='text-left'>Agent</TableHead>
                                    <TableHead className='text-left'>Type</TableHead>
                                    <TableHead className='text-left'>Created At</TableHead>
                                    <TableHead >Updated At</TableHead>
                                  </TableRow>
                                </TableHeader>

                                <TableBody>
                                  {Card.transactions.map((txn, index) => (
                                    <TableRow key={index}>
                                      <TableCell>{txn.ref}</TableCell>
                                      <TableCell>{txn.amount}</TableCell>
                                      <TableCell>{txn.check}</TableCell>
                                      <TableCell>{txn.agent}</TableCell>
                                      <TableCell>{txn.type}</TableCell>
                                      <TableCell>{txn.created_at}</TableCell>
                                      <TableCell>{txn.updated_at}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>

                            )}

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
                            <DialogTitle className="text-important">Transactions Card</DialogTitle>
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
                            loadingMessage={`Loading ${labelLoadingOneCardtransactions}...`}
                            errorMessage={`Error loading ${labelLoadingOneCardtransactions}`}
                          >
                            {Card?.transactions && Card.transactions.length > 0 && (
                              <>
                                {/* جدول يظهر فقط الصفوف الحالية */}
                                <Table className="rounded-lg border border-default-200 shadow-sm">
                                  <TableHeader className="bg-gray-200 dark:bg-gray-900">
                                    <TableRow>
                                      <TableHead>Ref</TableHead>
                                      <TableHead>Amount</TableHead>
                                      <TableHead>Check</TableHead>
                                      <TableHead>Agent</TableHead>
                                      <TableHead>Type</TableHead>
                                      <TableHead>Created At</TableHead>
                                      <TableHead>Updated At</TableHead>
                                    </TableRow>
                                  </TableHeader>

                                  <TableBody>
                                    {currentItems.map((txn, index) => (
                                      <TableRow key={index}>
                                        <TableCell>{txn.ref}</TableCell>
                                        <TableCell>{txn.amount}</TableCell>
                                        <TableCell>{txn.check}</TableCell>
                                        <TableCell>{txn.agent}</TableCell>
                                        <TableCell>{txn.type}</TableCell>
                                        <TableCell>{txn.created_at}</TableCell>
                                        <TableCell>{txn.updated_at}</TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>

                                {/* Pagination */}
                                <div className="space-y-1.5 mt-3 mb-1">

                                  <PaginationAllItems
                                    currentItems={currentItems}
                                    currentPage={currentPage}
                                    setCurrentPage={setCurrentPage}
                                    pageCount={Math.ceil(Card.transactions.length / itemsPerPage)}
                                    isLoading={lodaingFetchCard}
                                  />
                                </div>
                              </>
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

        </StatusHandler>
      </div>
    </div >
  )
}

export default GiftCards
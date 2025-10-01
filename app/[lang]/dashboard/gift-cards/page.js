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

import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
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
import { Edit2, Trash2, Upload, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import toast from "react-hot-toast";
import { Label } from "@/components/ui/label";
import { useSections } from "../sections/apisSection";
import { FaFileExcel } from "react-icons/fa";
import { SiMicrosoftexcel } from "react-icons/si";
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
      cardsCount: undefined,
      cardsValue: undefined,
      cardsGroup: "",
      expiredAt: "",
    },
  });
  const token = localStorage.getItem("token")
  const { apiBaseUrl, subdomain } = useSubdomin();
  const {
    data: Cards,
    isLoading: lodaingFetchCards,
    error: errorFetchCards,
    refetch,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "gift-cards");
  if (process.env.NODE_ENV === "development") {
    // console.log("apiBaseUrl", apiBaseUrl);
    console.log("cards", Cards);
    // console.log("token", token);
  }
  const [selectedCardId, setSelectedCardId] = useState(null);
  const {
    data: Card,
    isLoading: lodaingFetchCard,
    error: errorFetchCard,
    refetchcard,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "gift-cards", selectedCardId);
  if (process.env.NODE_ENV === "development") {
    // console.log("apiBaseUrl", apiBaseUrl);
    console.log("cards", Cards);
    // console.log("token", token);
  }



  // const {
  //   data: dataG,
  //   isLoading,
  //   error,
  // } = useQuery({
  //   queryKey: ["giftCardsList"],
  //   // queryFn: fetchRestaurantsList(token),
  //   queryFn: () => fetchGiftCards(token, apiBaseUrl),
  //   enabled: !!token,
  // });
  const inputRef = useRef(null);
  const [file, setFile] = useState(null)
  console.log("file", file);

  const [error, setError] = useState('')
  const validTypes = [
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-excel",
  ];
  const tableHeaders = [
    "Card Number",
    "Value",
    "Group",
    "Check",
    // "Branch",
    // "Agent",
    "Created At",
    "Updated At",
    "Expired At",
    "Used",
    "Action",
  ];
  // useEffect(() => {
  //   if (Card) {
  //     resetEdit({
  //       cardsCount: Card.coins,        // coins = Cards Count
  //       cardsValue: Card.spent,        // مثال: spent أو value عندك
  //       cardsGroup: Card.card_group,   // card_group
  //       expiredAt: Card.expired_at ? Card.expired_at.split(" ")[0] : "" // بس التاريخ
  //     });
  //   }
  // }, [Card, resetEdit]);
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
      <div className="flex justify-between gap-4 my-4 items-center">
        <Dialog>
          <DialogTrigger asChild>
            {/* <Button >    <FaFileExcel className="text-green-600 w-6 h-6" /> import</Button> */}


            <Button className="flex gap-1 items-center capitalize"><img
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
                className="capitalize"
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

        <div className="flex gap-4 items-center">
          <Button className="capitalize">Generate card</Button>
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
                <div>
                  <Label>Cards Count</Label>
                  <Input type="number" {...register("cardsCount", { valueAsNumber: true })} />
                  {errors.cardsCount && (
                    <p className="text-sm text-red-600">{errors.cardsCount.message}</p>
                  )}
                </div>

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
      <Card className="p-4">
        <Table className=" rounded-lg border border-default-200 shadow-sm"  >
          {/* ===== Header ===== */}
          <TableHeader className="bg-gray-200 dark:bg-gray-900 ">
            <TableRow>
              {tableHeaders.map((header, index) => (
                <TableHead key={index}>{header}</TableHead>
              ))}
            </TableRow>
          </TableHeader>

          {/* ===== Body ===== */}
          <TableBody>
            {Cards?.map((row, index) => (
              <TableRow key={row.id}>
                {/* <TableCell className='text-important'>{index + 1}</TableCell> */}
                <TableCell className='text-important'>{row.card_number}</TableCell>
                <TableCell className='text-important'>{row.coins}</TableCell>
                <TableCell className='text-important'>{row.card_group}</TableCell>
                <TableCell className='text-important'>{row.used ? "true" : "false"}</TableCell>
                {/* <TableCell className='text-important'>{row.branch}</TableCell>
                <TableCell className='text-important'>{row.agent}</TableCell> */}
                <TableCell className='text-important'>{row.created_at}</TableCell>
                <TableCell className='text-important'>{row.updated_at}</TableCell>
                <TableCell className='text-important'>{row.expired_at}</TableCell>
                <TableCell className='text-important'>{row.used ? "true" : "false"}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-3">

                    {/* <Dialog>
                      <DialogTrigger asChild>
                        <button className="text-blue-600 hover:underline text-sm" onClick={() => setSelectedCardId(row.id)} >
                          <Edit2 className="h-5 w-5" />
                        </button>
                      </DialogTrigger>
                      <DialogContent size="lg">
                        <DialogHeader>
                          <DialogTitle className="text-important">Edit New Card</DialogTitle>
                        </DialogHeader>

                        <form onSubmit={handleSubmitEditGift(handleEditGiftCard)} className="space-y-4 mt-4">
                          <div>
                            <Label>Cards Count</Label>
                            <Input type="number" {...registerEdit("cardsCount", { valueAsNumber: true })} />
                            {errorsEdit.cardsCount && (
                              <p className="text-sm text-red-600">{errorsEdit.cardsCount.message}</p>
                            )}
                          </div>

                          <div>
                            <Label>Cards Value</Label>
                            <Input type="number" {...registerEdit("cardsValue", { valueAsNumber: true })} />
                            {errorsEdit.cardsValue && (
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

                      </DialogContent>
                    </Dialog> */}


                  </div>
                </TableCell>

              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div >
  )
}

export default GiftCards
'use client';
import React, { useState } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import StatusHandler from "@/lib/StatusHandler";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Info } from "../order/view/[orderId]/components/info";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
import { useSections } from "../sections/apisSection";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import { updateComplain } from "../order/view/[orderId]/components/ComplainOrder/apis";
import { Input } from "@/components/ui/input";
import { FaSpinner } from "react-icons/fa";
function getStatusBgColor(status) {
  const colors = {
    resolved: "bg-green-100 text-green-800 inline-block  text-xs font-medium px-2 py-1 rounded-full ",
    open: "bg-primary t inline-block  text-xs font-medium px-2 py-1 rounded-full",
    closed: "bg-red-100 text-red-800 inline-block  text-xs font-medium px-2 py-1 rounded-full",
  };

  return colors[status?.toLowerCase()] || "bg-gray-100 text-gray-800";
}
function Complaints() {
  const { token } = useAuth();
  const { apiBaseUrl } = useSubdomin();
  const isOnline = useOnlineStatus();

  const {
    data: complaintsData,
    isLoadingComplaintsData,
    errorComplaintsData,
    refetch,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "complaints");

  const [inputValue, setInputValue] = useState("");
  const [complaintId, setComplaintId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false)
  // useEffect(() => {
  //   setComplaintId(complaintData?.id || null);
  // }, [complaintData])
  console.log("inputValue", inputValue);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (inputValue.trim() === "") {
      setError("Reply field is required");
      return;
    }

    try {

      const response = await updateComplain(token, apiBaseUrl, complaintId, inputValue);

      if (response.status === 200) {
        setOpen(false);
        refetchViewOrder();
        toast.success("Complaint updated Successfully");
        setInputValue("");
        setError("");

      } else {
        toast.error("Failed to submit complaint");
      }
    } catch (error) {
      console.error("Submission error:", error);
      toast.error(`Error: ${error.message}`);
    }
    finally {
      setLoading(false)
    }

  };
  return (
    <Card>
      <StatusHandler
        isOnline={isOnline}
        isLoading={isLoadingComplaintsData}
        error={errorComplaintsData}
        isEmpty={complaintsData?.length === 0}
        emptyMessage={`No complaints found`}
        loadingMessage={`Loading complaints...`}
        errorMessage={`Error loading complaints`}
      >
        <Table className="rounded-md bg-card text-card-foreground shadow-sm p-4">
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>reason</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created At</TableHead>
              <TableHead>updated At</TableHead>
              <TableHead>Solved By</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {complaintsData?.map((complaint) => (
              <TableRow key={complaint.id}>
                <TableCell>{complaint.id}</TableCell>
                <TableCell>{complaint.reason}</TableCell>
                <TableCell>
                  <div className="flex items-center ">
                    <span

                      className={getStatusBgColor(complaint.status)}
                    // className={` inline-block bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full `}
                    >
                      {complaint.status}
                    </span>
                  </div>
                </TableCell>
                <TableCell>{complaint.created_at}</TableCell>
                <TableCell>{complaint.updated_at}</TableCell>
                <TableCell>{complaint.opened_by}</TableCell>
                <TableCell>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                      >
                        View
                      </Button>
                    </DialogTrigger>
                    <DialogContent size="lg">
                      <DialogHeader>
                        <DialogTitle className="text-important">complaint Details</DialogTitle>
                      </DialogHeader>
                      <StatusHandler
                      >
                        <motion.div
                          initial={{ opacity: 0, y: 15 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4 }}
                        >
                          <div className="border rounded-xl bg-gray-200 dark:bg-card shadow-sm overflow-hidden">
                            <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-300 dark:divide-border">

                              <div className="p-5 space-y-4">
                                <Info label={complaint?.subject} value={complaint?.reason} />
                                <Info label="Opened By" value={complaint?.opened_by} />
                                <Info label="Created" value={complaint?.created_at} />
                                <Info label="solved date" value={complaint?.updated_at} />
                              </div>

                              <div className="p-5 space-y-4 text-right">
                                <Info label="Description" value={complaint?.description} />
                                <Info label="reply" value={complaint?.reply} />

                              </div>
                            </div>
                            {complaint?.status === "open" && (
                              <div className="border-t border-gray-300 dark:border-border p-4 bg-muted/30">

                                <form className="flex gap-2">
                                  <Input
                                    name="reply"
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => {
                                      setInputValue(e.target.value);
                                      if (error) setError("");
                                    }}
                                    placeholder="Type your reply here..."
                                    required
                                    aria-invalid={!!error}
                                    aria-describedby={error ? "reply-error" : undefined}
                                  />
                                  <Button type="submit" color="success" className="capitalize self-end min-w-[80px]">
                                    {
                                      loading ?
                                        <FaSpinner className="animate-spin" /> : "Solved"

                                    }
                                  </Button>
                                  {/* <Button color="success" type="submit">Solved</Button> */}
                                </form>
                              </div>
                            )}

                          </div>
                        </motion.div>

                      </StatusHandler>
                    </DialogContent>
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </StatusHandler>
    </Card>
  )
}

export default Complaints
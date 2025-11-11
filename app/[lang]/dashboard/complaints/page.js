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
import IsDataComplaint from "../order/view/[orderId]/components/ComplainOrder/isDataComplaint";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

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
    refetchcomplaintsData,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "complaints");

  const [visibleColumns, setVisibleColumns] = useState({
    id: true,
    reason: true,
    Status: true,
    Created_At: true,
    Updated_At: true,
    Solved_By: true,
    description: true,
    Action: true,
  });
  const [showDialog, setShowDialog] = useState(false);

  return (
    <>
      <DropdownMenu >
        <DropdownMenuTrigger asChild>
          <Button variant="outline">
            Columns <ChevronDown className="ml-2 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          {Object.keys(visibleColumns).map((colKey) => (
            <DropdownMenuCheckboxItem
              onSelect={(e) => e.preventDefault()}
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
      {/* <Card className='mt-5'> */}
      <div className=" mt-5 rounded-md bg-card text-card-foreground shadow-sm p-4">
        <StatusHandler
          refetchcomplaintsData
          isOnline={isOnline}
          isLoading={isLoadingComplaintsData}
          error={errorComplaintsData}
          isEmpty={complaintsData?.length === 0}
          emptyMessage={`No complaints found`}
          loadingMessage={`Loading complaints...`}
          errorMessage={`Error loading complaints`}
        >
          <Table className="rounded-lg border border-default-200 shadow-sm">
            <TableHeader className="bg-gray-200 dark:bg-gray-900">
              <TableRow>
                {visibleColumns.id && <TableHead>ID</TableHead>}
                {visibleColumns.reason && <TableHead>Reason</TableHead>}
                {visibleColumns.description && <TableHead>Description</TableHead>}
                {visibleColumns.Status && <TableHead>Status</TableHead>}
                {visibleColumns.Created_At && <TableHead>Created At</TableHead>}
                {visibleColumns.Updated_At && <TableHead>Updated At</TableHead>}
                {visibleColumns.Solved_By && <TableHead>Solved By</TableHead>}
                {visibleColumns.Action && (
                  <TableHead className="text-right">Action</TableHead>
                )}
              </TableRow>

            </TableHeader>

            <TableBody>
              {complaintsData?.map((complaint) => (
                <TableRow key={complaint.id}>
                  {visibleColumns.id && (
                    <TableCell className="text-important">{complaint.complaint_code}</TableCell>
                  )}

                  {visibleColumns.reason && (
                    <TableCell className="text-important">{complaint.reason}</TableCell>
                  )}

                  {visibleColumns.description && (
                    <TableCell className="text-important">
                      {complaint.description
                        ? complaint.description.length > 35
                          ? complaint.description.slice(0, 35) + "..."
                          : complaint.description
                        : "-"}
                    </TableCell>
                  )}


                  {visibleColumns.Status && (
                    <TableCell>
                      <div className="flex items-center">
                        <span className={getStatusBgColor(complaint.status)}>
                          {complaint.status}
                        </span>
                      </div>
                    </TableCell>
                  )}

                  {visibleColumns.Created_At && (
                    <TableCell className="text-important">{complaint.created_at}</TableCell>
                  )}

                  {visibleColumns.Updated_At && (
                    <TableCell className="text-important">{complaint.updated_at}</TableCell>
                  )}

                  {visibleColumns.Solved_By && (
                    <TableCell className="text-important">{complaint.opened_by}</TableCell>
                  )}

                  {visibleColumns.Action && (
                    <TableCell className="text-right">
                      <Dialog open={showDialog} onOpenChange={setShowDialog}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" onClick={() => {
                            setShowDialog(true);
                          }}>
                            View
                          </Button>
                        </DialogTrigger>

                        <DialogContent size={complaint ? "2xl" : "spical"}  >
                          <DialogHeader>
                            <DialogTitle className="text-important">{complaint?.complaint_code && `# ${complaint?.complaint_code}`} </DialogTitle>
                          </DialogHeader>

                          <StatusHandler>
                            <IsDataComplaint
                              apiBaseUrl={apiBaseUrl}
                              token={token}
                              complaintData={complaint}
                              setOpen={undefined}  // مش محتاجه هنا
                              refetchViewOrder={undefined} // مش محتاجه
                              setShowDialog={setShowDialog}
                              refetchcomplaintsData={refetchcomplaintsData}
                            />
                          </StatusHandler>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  )}
                </TableRow>

              ))}
            </TableBody>
          </Table>
        </StatusHandler>
      </div>
      {/* </Card> */}
    </>
  )
}

export default Complaints
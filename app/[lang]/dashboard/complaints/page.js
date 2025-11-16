'use client';
import React, { useEffect, useState } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import Select from "react-select";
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
import { Columns3, ChevronDown, Eye } from "lucide-react";
import PaginationAllItems from "../../components/Pagination";
import { selectStyles } from "@/lib/utils";
import { useThemeColor } from "@/hooks/useThemeColor";
import { complaintOptions } from "../order/view/[orderId]/components/ComplainOrder/Schema";
import useVisibleColumns from "@/hooks/useVisibleColumns";
import VisibleColumnsSelector from "../../components/VisibleColumnsSelector";

export function getStatusBgColor(status) {
  const colors = {
    resolved: "bg-green-100 text-green-800 inline-block  text-xs font-medium px-2 py-1 rounded-full ",
    open: "bg-primary t inline-block  text-xs font-medium px-2 py-1 rounded-full",
    closed: "bg-red-100 text-red-800 inline-block  text-xs font-medium px-2 py-1 rounded-full",
  };

  return colors[status?.toLowerCase()] || "bg-gray-100 text-gray-800";
}


function Complaints() {
  const { theme, color, setColor } = useThemeColor();
  const { token } = useAuth();
  const { apiBaseUrl } = useSubdomin();
  const isOnline = useOnlineStatus();

  const {
    data: complaintsData,
    isLoading: isLoadingComplaintsData,
    error: errorComplaintsData,
    refetch: refetchcomplaintsData,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "complaints");
  const statusOptions = [
    { value: "open", label: "Open" },
    { value: "closed", label: "Closed" },
    { value: "resolved", label: "Resolved" },
  ];

  const defaultColumns = {
    id: true,
    reason: true,
    Status: true,
    Created_At: true,
    Updated_At: true,
    Solved_By: true,
    description: true,
    Action: true,
  };
  const { visibleColumns, setVisibleColumns } = useVisibleColumns('complaints-col', defaultColumns)
  const [showDialog, setShowDialog] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [selectedReasons, setSelectedReasons] = useState([]);

  const [selectedStatus, setSelectedStatus] = useState([]);

  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 10;


  const filteredComplaints =
    complaintsData?.filter((complaint) => {

      const matchesStatus =
        selectedStatus?.length === 0 ||
        selectedStatus?.some(
          (status) =>
            complaint.status?.toLowerCase() === status.value.toLowerCase()
        );
      const matchesReason =
        selectedReasons.length === 0 ||
        selectedReasons.some(
          (reason) =>
            complaint.reason?.toLowerCase() === reason.value.toLowerCase()
        );

      return matchesStatus && matchesReason;
    }) || [];


  const currentItems = filteredComplaints?.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  ) || [];

  return (
    <>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Select
            closeMenuOnSelect={false}
            hideSelectedOptions={false}
            options={statusOptions}
            value={selectedStatus}
            // onChange={(options) => { setSelectedStatus(options | []) }}
            onChange={setSelectedStatus}
            components={{
              MultiValue: () => null,
              MultiValueRemove: () => null,
              ClearIndicator: () => null
            }}
            placeholder="Filter by status..."
            className="react-select min-w-[180px] whitespace-nowrap"
            classNamePrefix="select"
            styles={selectStyles(theme, color)}
            controlShouldRenderValue={false}
            isMulti
            isDisabled={isLoadingComplaintsData}
          />
          <Select
            isMulti
            closeMenuOnSelect={false}
            hideSelectedOptions={false}
            options={complaintOptions}
            value={selectedReasons}
            onChange={setSelectedReasons}
            placeholder="Filter by reason..."
            components={{
              MultiValue: () => null,
              MultiValueRemove: () => null,
              ClearIndicator: () => null
            }}
            controlShouldRenderValue={false}
            className="react-select min-w-[200px] whitespace-nowrap"
            classNamePrefix="select"
            isDisabled={isLoadingComplaintsData}
            styles={selectStyles(theme, color)}
          />
        </div>
        <VisibleColumnsSelector
          visibleColumns={visibleColumns}
          setVisibleColumns={setVisibleColumns}
          excluded={["id"]}
          isLoading={isLoadingComplaintsData}
        />

      </div>
      <Card className='mt-5'>
        <StatusHandler
          refetchcomplaintsData
          isOnline={isOnline}
          isLoading={isLoadingComplaintsData}
          error={errorComplaintsData}
          isEmpty={complaintsData?.length === 0 || filteredComplaints?.length === 0}
          emptyMessage={`No complaints found`}
          loadingMessage={`Loading complaints...`}
          errorMessage={`Error loading complaints`}
        >
          <Table className="rounded-lg border border-default-200 shadow-sm ">
            <TableHeader className="bg-gray-200 dark:bg-gray-900">
              <TableRow>
                <TableHead >Complaint ID</TableHead>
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
              {currentItems?.map((complaint) => (
                <TableRow key={complaint.id} onClick={() => {
                  setSelectedComplaint(complaint);
                  setShowDialog(true);
                }} className='cursor-pointer'>
                  {visibleColumns.id && (
                    <TableCell className="text-important">{complaint.complaint_code}</TableCell>
                  )}

                  {visibleColumns.reason && (
                    <TableCell className="text-important whitespace-nowrap overflow-hidden text-ellipsis max-w-[150px]">{complaint.reason}</TableCell>
                  )}

                  {visibleColumns.description && (
                    <TableCell className="text-important whitespace-nowrap overflow-hidden text-ellipsis max-w-[200px]">
                      {complaint.description
                        ? complaint.description.length > 35
                          ? complaint.description.slice(0, 30) + "..."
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
                    <TableCell className="last:text-center">
                      <button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedComplaint(complaint);
                          setShowDialog(true);
                        }}
                      >
                        <Eye className="h-5 w-5 cursor-pointer hover:text-primary" />
                      </button>
                    </TableCell>
                  )}
                </TableRow>

              ))}
            </TableBody>
          </Table>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogContent size="2xl">
              <DialogHeader>
                <DialogTitle className="text-important">
                  {selectedComplaint ? `# ${selectedComplaint.complaint_code}` : ""}
                </DialogTitle>
              </DialogHeader>

              {selectedComplaint && (
                <IsDataComplaint
                  apiBaseUrl={apiBaseUrl}
                  token={token}
                  complaintData={selectedComplaint}
                  setOpen={undefined}
                  refetchViewOrder={undefined}
                  setShowDialog={setShowDialog}
                  refetchcomplaintsData={refetchcomplaintsData}
                />
              )}
            </DialogContent>
          </Dialog>
        </StatusHandler>
        <PaginationAllItems
          currentItems={currentItems}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          pageCount={Math.ceil(filteredComplaints?.length / itemsPerPage)}
          isLoading={isLoadingComplaintsData}
        />
      </Card>
    </>
  )
}

export default Complaints
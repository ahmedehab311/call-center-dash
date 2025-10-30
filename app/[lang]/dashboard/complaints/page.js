'use client';
import React from "react";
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
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
import { useSections } from "../sections/apisSection";
function Complaints() {
  const { token } = useAuth();
  const { apiBaseUrl } = useSubdomin();
  const isOnline = useOnlineStatus();

  const {
    data: complaintsData,
    isLoading,
    error,
    refetch,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "complaints");


  return (
    <StatusHandler>
      <Table className="rounded-md bg-card text-card-foreground shadow-sm p-4">
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead>Created By</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Solved By</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {complaintsData?.map((complaint) => (
            <TableRow key={complaint.id}>
              <TableCell>{complaint.id}</TableCell>
              <TableCell>{complaint.subject}</TableCell>
              <TableCell>{complaint.created_at}</TableCell>
              <TableCell>{complaint.status}</TableCell>
              <TableCell>{complaint.solvedBy}</TableCell>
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
                      <div>
                        data
                      </div>

                    </StatusHandler>
                  </DialogContent>
                </Dialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </StatusHandler>
  )
}

export default Complaints
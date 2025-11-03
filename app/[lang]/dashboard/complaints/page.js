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
import { Card } from "@/components/ui/card";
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
    <Card>


      <StatusHandler
        isOnline={isOnline}
        isLoading={isLoading}
        error={error}
        isEmpty={complaintsData?.length === 0}
        emptyMessage={`No complaints found`}
        loadingMessage={`Loading complaints...`}
        errorMessage={`Error loading complaints`}
      >
        <Table className="rounded-md bg-card text-card-foreground shadow-sm p-4">
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Subject</TableHead>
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
                <TableCell>{complaint.subject}</TableCell>
                <TableCell className="inline-block  bg-red-100 text-red-800 text-xs font-medium px-2 py-1 rounded-full text-center">{complaint.status}</TableCell>
                <TableCell>{complaint.created_at}</TableCell>
                <TableCell>{complaint.updated_at}</TableCell>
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
    </Card>
  )
}

export default Complaints
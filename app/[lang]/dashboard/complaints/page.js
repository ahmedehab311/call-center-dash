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
function Complaints() {
  const complaintsData = [
    {
      id: 1,
      subject: "Login issue",
      createdBy: "Ahmed",
      solvedBy: "Omar",
    },
    {
      id: 2,
      subject: "Payment not processed",
      createdBy: "Sara",
      solvedBy: "Laila",
    },
    {
      id: 3,
      subject: "App crashing on order page",
      createdBy: "Hassan",
      solvedBy: "Nada",
    },
  ];
  return (
    <StatusHandler>

      <Table className="rounded-md bg-card text-card-foreground shadow-sm p-4">
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead>Created By</TableHead>
            <TableHead>Solved By</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {complaintsData.map((complaint) => (
            <TableRow key={complaint.id}>
              <TableCell>{complaint.id}</TableCell>
              <TableCell>{complaint.subject}</TableCell>
              <TableCell>{complaint.createdBy}</TableCell>
              <TableCell>{complaint.solvedBy}</TableCell>
              <TableCell>
                <Button
                  variant="outline"
                  size="sm"
                >
                  View
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </StatusHandler>
  )
}

export default Complaints
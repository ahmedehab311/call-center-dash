"use client";
import React, { useState } from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

// بيانات ثابتة (static array)
const actionsData = [
  { id: 1, action: "Create", actionBy: "Ahmed", date: "11-02-2024", time: "11:00 AM" },
  { id: 2, action: "Update", actionBy: "Sara", date: "12-02-2024", time: "09:45 AM" },
  { id: 3, action: "Create", actionBy: "Omar", date: "13-02-2024", time: "03:20 PM" },
  { id: 4, action: "Update", actionBy: "Lina", date: "14-02-2024", time: "06:10 PM" },
];

const ActionsTableWithDialog = () => {
  const [selectedId, setSelectedId] = useState(null);
  const [open, setOpen] = useState(false);

  const handleOpenDialog = (id) => {
    setSelectedId(id);
    setOpen(true);
  };

  return (
    <div className="p-6">
      <Table className="border border-default-300 rounded-lg">
        <TableHeader>
          <TableRow>
            <TableHead>Action</TableHead>
            <TableHead>Action By</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Time</TableHead>
            <TableHead className="text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {actionsData.map((item) => (
            <TableRow key={item.id}>
              <TableCell>{item.action}</TableCell>
              <TableCell>{item.actionBy}</TableCell>
              <TableCell>{item.date}</TableCell>
              <TableCell>{item.time}</TableCell>
              <TableCell className="text-center">
                <Button
                  variant="outline"
                  className="capitalize"
                  onClick={() => handleOpenDialog(item.id)}
                >
                  View
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-important">Action Details</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            {selectedId ? (
              <p className="text-default-700 text-center text-base">
                Selected ID: <span className="font-semibold">{selectedId}</span>
              </p>
            ) : (
              <p className="text-center text-default-500">No ID selected</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ActionsTableWithDialog;

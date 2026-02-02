"use client";

import {
  Package,
  PlusSquare,
  Hourglass,
  Settings,
  Truck,
  CheckCheck,
  XCircle,
  ThumbsDown,
} from "lucide-react";

export const getStats = (orders) => [
  {
    icon: Package,
    number: orders?.total?.count ?? "—",
    label: "Total Orders",
    statusKey: "Total",
    color: "text-[#231f20]",
    borderColor: "border-[#231f20]",
  },
  {
    icon: PlusSquare,
    number: orders?.countByStatus?.new?.count ?? "—",
    label: "New",
    statusKey: "New",
    color: "text-[#f39c12]",
    borderColor: "border-[#f39c12]",
  },
  {
    icon: Hourglass,
    number: orders?.countByStatus?.pending?.count ?? "—",
    label: "Pending",
    statusKey: "Pending",
    borderColor: "border-[#8e44ad]",
    color: "text-[#8e44ad]",
  },
  {
    icon: Settings,
    number: orders?.countByStatus?.processing?.count ?? "—",
    label: "Processing",
    statusKey: "Processing",
    color: "text-[#2980b9]",
    borderColor: "border-[#2980b9]",
  },
  {
    icon: Truck,
    number: orders?.countByStatus?.inWay?.count ?? "—",
    label: "In way",
    statusKey: "In-way",
    borderColor: "border-[#B53471]",
    color: "text-[#B53471]",
  },
  {
    icon: CheckCheck,
    number: orders?.countByStatus?.delivered?.count ?? "—",
    label: "Delivered",
    statusKey: "Delivered",
    borderColor: "border-[#2ecc71]",
    color: "text-[#2ecc71]",
  },
  {
    icon: XCircle,
    number: orders?.countByStatus?.canceled?.count ?? "—",
    label: "Cancelled",
    statusKey: "canceled",
    borderColor: "border-[#df1f27]",
    color: "text-[#df1f27]",
  },
  {
    icon: ThumbsDown,
    number: orders?.countByStatus?.rejected?.count ?? "—",
    label: "Rejected",
    statusKey: "rejected",
    color: "text-[#df1f27]",
    borderColor: "border-[#df1f27]",
  },
];
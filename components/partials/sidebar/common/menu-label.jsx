import React from "react";
import { cn, translate } from "@/lib/utils";

const MenuLabel = ({ item, className, trans }) => {
  const { title } = item;
  return (
    <div
      className={cn(
        "text-gray-500 dark:text-gray-400  uppercase mb-3 text-[10px]/[12px] mt-4",
        className
      )}
    >
      {translate(title, trans)}
    </div>
  );
};

export default MenuLabel;

// components/StatCard.js
"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import CountUp from "react-countup";
export default function StatCard({
  icon: Icon,
  number,
  label,
  onClick,
  color,
  borderColor,
  isLoadingorders,
  selectedStatus, setSelectedStatus,
  errororders, statusKey
}) {

  const [displayNumber, setDisplayNumber] = useState(0);
  const [isReal, setIsReal] = useState(false);


  useEffect(() => {
    if (number !== "—" && number !== undefined) {
      setIsReal(true);
    }
  }, [number]);
  useEffect(() => {
    if (
      !isLoadingorders &&
      !errororders &&
      number !== undefined &&
      number !== null
    ) {
      setIsReal(true);
    } else {
      setIsReal(false);
    }
  }, [number, isLoadingorders, errororders]);
  useEffect(() => {
    if (!isReal && isLoadingorders) {
      const interval = setInterval(() => {
        const random = Math.floor(Math.random() * 500) + 1;
        setDisplayNumber(random);
      }, 100);

      return () => clearInterval(interval);
    }
  }, [isReal, isLoadingorders]);

  return (
    <div
      onClick={onClick}
      className={`flex items-center justify-between  flex-1  ${selectedStatus === "Total" ? "p-6" : "p-3"}  rounded-xl  hover:opacity-90  cursor-pointer    "rounded-xl bg-card text-card-foreground shadow-sm transition-all duration-300 ease-in-out hover:shadow-lg hover:-translate-y-1 hover:scale-[1.02] hover:border-primary/30 border border-transparent"
  ${selectedStatus === "Total" ? "w-full" : ""}  
    ${selectedStatus === statusKey ? `border-2  ${borderColor}` : ""}  `}

    >
      <div className="flex flex-col text-left">
        <span
          className={` ${selectedStatus === "Total" ? "text-xl" : "text-[13px]"
            }  ${selectedStatus === "Total" ? "font-bold" : "font-medium"
            }  text-[#000] flex items-center gap-2`}
        >
          <span className="text-black dark:text-white">{number}</span>

        </span>
   

        <span className="text-xs text-[#000] dark:text-white mt-1" >{label}</span>
      </div>
      <div className={`${color} `}>
        <Icon size={selectedStatus === "Total" ? 32 : 16} />
      </div>
    </div>
  );
}

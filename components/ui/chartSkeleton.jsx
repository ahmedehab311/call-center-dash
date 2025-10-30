// ChartSkeleton.jsx
import React from "react";

const ChartSkeleton = () => {
  return (
    <div className="flex flex-col items-center justify-center h-[230px]">
      {/* دايرة مكان الشارت */}
      <div className="relative w-[180px] h-[180px] rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse mb-3" />

      {/* الليجند (العناوين تحت الدائرة) */}
      <div className="flex flex-wrap justify-center gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-400 dark:bg-gray-600 animate-pulse" />
            <div className="w-16 h-3 rounded bg-gray-300 dark:bg-gray-700 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChartSkeleton;

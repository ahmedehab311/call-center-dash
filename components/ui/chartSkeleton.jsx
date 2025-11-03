// // ChartSkeleton.jsx
// import React from "react";

// const ChartSkeleton = () => {
//   return (
//     <div className="flex flex-col items-center justify-center h-[230px]">
//       <div className="relative w-[180px] h-[180px] rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse mb-3" />

//       <div className="flex flex-wrap justify-center gap-3">
//         {[1, 2, 3].map((i) => (
//           <div key={i} className="flex items-center gap-2">
//             <div className="w-3 h-3 rounded-full bg-gray-400 dark:bg-gray-600 animate-pulse" />
//             <div className="w-16 h-3 rounded bg-gray-300 dark:bg-gray-700 animate-pulse" />
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default ChartSkeleton;
// import React from "react";

// const ChartSkeleton = () => {
//   return (
//     <div
//       className="
//         flex flex-col items-center justify-center h-[230px] gap-4
//         3xl:flex-row 3xl:items-center 3xl:justify-center 3xl:gap-10
//         transition-all duration-300
//       "
//     >
//       {/* الدائرة */}
//       <div
//         className="
//           relative w-[180px] h-[180px] rounded-full
//           bg-gray-300 dark:bg-gray-700 animate-pulse
//           shadow-md shadow-gray-400/10 dark:shadow-black/20
//         "
//       />

//       {/* الليبلز */}
//       <div
//         className="
//           flex flex-wrap justify-center gap-3
//           3xl:flex-col 3xl:items-start 3xl:justify-center 3xl:gap-4
//         "
//       >
//         {[1, 2, 3].map((i) => (
//           <div key={i} className="flex items-center gap-2">
//             <div className="w-3 h-3 rounded-full bg-gray-400 dark:bg-gray-600 animate-pulse" />
//             <div className="w-16 h-3 rounded bg-gray-300 dark:bg-gray-700 animate-pulse" />
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default ChartSkeleton;

import React, { useEffect, useState } from "react";

const ChartSkeleton = () => {
  const [isLargeScreen, setIsLargeScreen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsLargeScreen(window.innerWidth >= 1500);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div
      className={`flex h-[230px] transition-all duration-300 ${isLargeScreen
        ? "flex-row justify-center items-center gap-10"
        : "flex-col justify-center items-center gap-4"
        }`}
    >

      <div className="relative w-[180px] h-[180px] rounded-full bg-gray-300 dark:bg-gray-700 animate-pulse" />

      <div
        className={`flex flex-wrap ${isLargeScreen ? "flex-col gap-3" : "justify-center gap-3"
          }`}
      >
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-5 h-3 rounded-full bg-gray-400 dark:bg-gray-600 animate-pulse" />
            <div className="w-16 h-3 rounded bg-gray-300 dark:bg-gray-700 animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChartSkeleton;

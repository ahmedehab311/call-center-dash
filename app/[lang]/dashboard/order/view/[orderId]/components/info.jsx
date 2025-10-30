// import React from 'react'

// export function Info({ label, value }) {
//       if (label.toLowerCase() === "status") {
//     const isSolved = value?.toLowerCase() === "solved";
//     const statusColor = isSolved
//       ? "bg-green-100 text-green-700"
//       : "bg-red-100 text-red-700";

//     return (
//       <div>
//         <p className="text-sm text-muted-foreground font-medium">{label}</p>
//         <span
//           className={`inline-block mt-1 px-3 py-1 text-sm font-semibold rounded-full ${statusColor}`}
//         >
//           {value || "-"}
//         </span>
//       </div>
//     );
//   }
//     return (
//         <div>
//             <p className="text-sm text-muted-foreground font-medium">{label}</p>
//             <p className="text-base text-foreground font-semibold mt-1">{value || "-"}</p>
//         </div>
//     )
// }
// import React from "react";

// export function Info({ label, value, align = "left" }) {
//     if (label.toLowerCase() === "status") {
//         const isSolved = value?.toLowerCase() === "solved";
//         const statusColor = isSolved
//             ? "bg-green-100 text-green-700"
//             : "bg-red-100 text-red-700";

//         return (
//             <div className={align === "right" ? "text-right" : "text-left"}>
//                 <p className="text-sm text-muted-foreground font-medium">{label}</p>
//                 <span
//                     className={`inline-block mt-1 px-3 py-1 text-sm font-semibold rounded-full ${statusColor}`}
//                 >
//                     {value || "-"}
//                 </span>
//             </div>
//         );
//     }

//     return (
//         <div className={align === "right" ? "text-right" : "text-left"}>
//             <p className="text-sm text-muted-foreground font-medium">{label}</p>
//             <p
//                 className={`text-base text-foreground font-semibold mt-1`}
//             >
//                 {value || "-"}
//             </p>
//         </div>
//     );
// }
import React from "react";

export function Info({ label, value, align = "left" }) {
    const isRight = align === "right";

    if (label.toLowerCase() === "status") {
        const isSolved = value?.toLowerCase() === "solved";
        const statusColor = isSolved
            ? "bg-green-100 text-green-700"
            : "bg-red-100 text-red-700";

        return (
            <div className={`space-y-1 ${isRight ? "text-right" : "text-left"}`}>
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <span
                    className={`inline-block px-3 py-1 text-sm font-medium rounded-full ${statusColor}`}
                >
                    {value || "-"}
                </span>
            </div>
        );
    }

    return (
        <div className={`space-y-1 ${isRight ? "text-right" : "text-left"}`}>
            <p className="text-sm font-semibold  text-foreground ">{label}</p>
            <p className="text-sm font-medium text-muted-foreground ">{value || "-"}</p>
        </div>
    );
}

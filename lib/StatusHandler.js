// import { useState, useEffect } from "react";
// const StatusHandler = ({
//     isOnline = true,
//     isLoading = false,
//     error = null,
//     isEmpty = false,
//     emptyMessage = "No data found",
//     loadingMessage = "Loading...",
//     errorMessage = "Something went wrong",
//     children,
// }) => {
//     const [dots, setDots] = useState("");

//     useEffect(() => {
//         if (!isLoading) return;

//         const interval = setInterval(() => {
//             setDots(prev => (prev.length < 3 ? prev + "." : ""));
//         }, 300); 

//         return () => clearInterval(interval);
//     }, [isLoading]);

//     if (!isOnline) {
//         return (
//             <div className="w-full text-red-500 text-lg flex justify-center py-3 capitalize">
//                 🚨 Internet disconnected
//             </div>
//         );
//     }

//     if (isLoading) {
//         return (
//             <div className="w-full animate-pulse text-important text-lg flex justify-center py-3 capitalize">
//                 {loadingMessage}{dots}
//             </div>
//         );
//     }
//     if (isEmpty) {
//         return (
//             <div className="w-full text-important text-lg flex justify-center py-3 capitalize">
//                 {emptyMessage}
//             </div>
//         );
//     }
//     if (error) {
//         return (
//             <div className="w-full text-red-500 text-lg flex justify-center py-3 capitalize">
//                 {errorMessage}
//             </div>
//         );
//     }



//     return <>{children}</>;
// };

// export default StatusHandler;

import { useState, useEffect } from "react";

const StatusHandler = ({
  isOnline = true,
  isLoading = false,
  error = null,
  isEmpty = false,
  emptyMessage = "No data found",
  loadingMessage = "Loading",
  errorMessage = "Something went wrong",
  children,
  isTable = false,
  colSpan = 1,
  tableCellClassName = ''
}) => {
  const [dots, setDots] = useState("");

  useEffect(() => {
    if (!isLoading) return;

    const interval = setInterval(() => {
      setDots(prev => (prev.length < 3 ? prev + "." : ""));
    }, 300);

    return () => clearInterval(interval);
  }, [isLoading]);

  const renderMessage = (message, color = "text-important") => {
    if (isTable) {
      return (
        <tr>
          <td colSpan={colSpan} className={`h-24 text-center ${tableCellClassName}`}>
            <span className={`${color} flex justify-center items-center text-lg`}>
              {message}
            </span>
          </td>
        </tr>
      );
    } else {
      return (
        <div className={`w-full flex justify-center items-center py-2 text-lg ${color} capitalize`}>
          {message}
        </div>
      );
    }
  };

  if (!isOnline) return renderMessage("🚨 Internet disconnected", "text-red-500");
  if (isLoading) return renderMessage(`${loadingMessage}${dots}`);
  if (isEmpty) return renderMessage(emptyMessage);
  if (error) return renderMessage(errorMessage, "text-red-500");

  return <>{children}</>;
};

export default StatusHandler;

// // useOnlineStatus.js (Custom Hook)
// import { useEffect, useState } from "react";

// export const useOnlineStatus = () => {
//     const [isOnline, setIsOnline] = useState(navigator.onLine);

//     useEffect(() => {
//         const handleOnline = () => setIsOnline(true);
//         const handleOffline = () => setIsOnline(false);

//         window.addEventListener("online", handleOnline);
//         window.addEventListener("offline", handleOffline);

//         return () => {
//             window.removeEventListener("online", handleOnline);
//             window.removeEventListener("offline", handleOffline);
//         };
//     }, []);


//     return isOnline;
// };

// useOnlineStatus.js
import { useEffect, useState } from "react";

export const useOnlineStatus = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // useEffect(() => {
  //   const checkConnection = async () => {
  //     if (!navigator.onLine) {
  //       setIsOnline(false);
  //       return;
  //     }

  //     try {
  //       await fetch("https://upload.wikimedia.org/favicon.ico", {
  //         method: "HEAD",
  //         cache: "no-store",
  //       });
  //       setIsOnline(true);
  //     } catch (e) {
  //       setIsOnline(false);
  //     }
  //   };

  //   checkConnection();
  //   const interval = setInterval(checkConnection, 4000);

  //   return () => clearInterval(interval);
  // }, []);

  return isOnline;
};

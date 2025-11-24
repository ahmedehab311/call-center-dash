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

  const handleCheck = () => {
    setIsOnline(navigator.onLine);
  }
  useEffect(() => {
    window.addEventListener("online", handleCheck);
    window.addEventListener("offline", handleCheck);
  }, [])

  return isOnline;
};

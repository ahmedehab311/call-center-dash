// import { useState, useEffect } from "react"


// export default function useVisibleColumns(storageKey, defaultColumns) {

//     const getInitial = () => {
//         try {
//             const saved = localStorage.getItem(storageKey);
//             return saved ? JSON.parse(saved) : defaultColumns;
//         } catch {
//             return defaultColumns;
//         }
//     }
//     const [visibleColumns, setVisibleColumns] = useState(getInitial);

//     const isDefault = () => Object.keys(defaultColumns).every(
//         (key) => visibleColumns[key] === defaultColumns[key]
//     );

//     useEffect(() => {

//         if (isDefault()) {
//             localStorage.removeItem(storageKey);
//         } else {
//             localStorage.setItem(storageKey, JSON.stringify(visibleColumns));
//         }
//     }, [visibleColumns, defaultColumns, storageKey]);


//     return { visibleColumns, setVisibleColumns }
// }

import { useEffect, useMemo, useState } from "react";

export default function useVisibleColumns(storageKey, defaultColumns) {
  const mergedInitial = useMemo(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      const parsed = saved ? JSON.parse(saved) : {};

      return {
        ...defaultColumns,
        ...parsed,
      };
    } catch {
      return defaultColumns;
    }
  }, [storageKey, defaultColumns]);

  const [visibleColumns, setVisibleColumns] = useState(mergedInitial);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      const parsed = saved ? JSON.parse(saved) : {};

      setVisibleColumns({
        ...defaultColumns,
        ...parsed,
      });
    } catch {
      setVisibleColumns(defaultColumns);
    }
  }, [storageKey, defaultColumns]);

  useEffect(() => {
    const isDefault = Object.keys(defaultColumns).every(
      (key) => visibleColumns[key] === defaultColumns[key]
    );

    if (isDefault) {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, JSON.stringify(visibleColumns));
    }
  }, [visibleColumns, defaultColumns, storageKey]);

  return { visibleColumns, setVisibleColumns };
}
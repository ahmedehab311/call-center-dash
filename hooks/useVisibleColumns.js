import { useState, useEffect } from "react"


export default function useVisibleColumns(storageKey, defaultColumns) {

    const getInitial = () => {
        try {
            const saved = localStorage.getItem(storageKey);
            return saved ? JSON.parse(saved) : defaultColumns;
        } catch {
            return defaultColumns;
        }
    }
    const [visibleColumns, setVisibleColumns] = useState(getInitial);

    const isDefault = () => Object.keys(defaultColumns).every(
        (key) => visibleColumns[key] === defaultColumns[key]
    );

    useEffect(() => {

        if (isDefault()) {
            localStorage.removeItem(storageKey);
        } else {
            localStorage.setItem(storageKey, JSON.stringify(visibleColumns));
        }
    }, [visibleColumns, defaultColumns, storageKey]);


    return { visibleColumns, setVisibleColumns }
}

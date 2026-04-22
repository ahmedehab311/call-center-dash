import GroupFilterSelect from "./groupFilterSelect";
import PageSizeSelect from "./pageSizeSelect";
import { RefreshCcw, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
export function CardsFilterBar({
    itemsPerPage,
    handleItemsPerPageChange,
    groups,
    selectedGroup,
    setSelectedGroup,
    onClearGroup,
    isLoading,
    isFetching,
    setDebouncedSearchCardNumber, refetchAllCards, refetchGroups, isFetchingCards, lodaingFetchCards
}) {
    const searchInputRef = useRef(null);
    const searchTimerRef = useRef(null);
    const [searchCardNumber, setSearchCardNumber] = useState("");
    const [searchedCardId, setSearchedCardId] = useState(null);
    useEffect(() => {
        if (searchTimerRef.current) {
            clearTimeout(searchTimerRef.current);
        }

        if (!searchCardNumber.trim()) {
            setDebouncedSearchCardNumber("");
            return;
        }

        searchTimerRef.current = setTimeout(() => {
            setDebouncedSearchCardNumber(searchCardNumber.trim());

            requestAnimationFrame(() => {
                searchInputRef.current?.focus();
                searchInputRef.current?.select();
            });
        }, 400);

        return () => {
            if (searchTimerRef.current) {
                clearTimeout(searchTimerRef.current);
            }
        };
    }, [searchCardNumber]);
    const handleSearchFocus = () => {
        searchInputRef.current?.select();
    };
    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchCardNumber(value);
    };

    return (
        <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
                <GroupFilterSelect
                    groups={groups}
                    selectedGroup={selectedGroup}
                    setSelectedGroup={(value) => {
                        setSelectedGroup(value);
                    }}
                    isLoading={isLoading}
                    onClear={onClearGroup}
                />
                <div className="relative w-[280px] ">
                    <Input
                        ref={searchInputRef}
                        value={searchCardNumber}
                        onChange={handleSearchChange}
                        onFocus={handleSearchFocus}
                        placeholder="Search by Card Number"
                        className="pr-8"
                    />

                    {searchCardNumber && (
                        <button
                            onClick={() => {
                                setSearchCardNumber("");
                                setDebouncedSearchCardNumber("");
                                setSearchedCardId(null);
                            }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-red-500 hover:text-red-700"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    )}

                </div>
            </div>
            <div className="flex items-center gap-3" >
                <PageSizeSelect
                    value={itemsPerPage}
                    onChange={handleItemsPerPageChange}
                    isDisabled={isLoading || isFetching}
                />
                <Button
                    variant="outline"
                    className="flex items-center gap-2 hover:bg-transparent"
                    disabled={lodaingFetchCards || isFetchingCards}
                    onClick={() => {
                        refetchAllCards();
                        refetchGroups();
                    }}
                >
                    <RefreshCcw
                        className={`w-4 h-4 ${isFetchingCards ? "animate-spin" : ""
                            }`}
                    />
                </Button>
            </div>
        </div>

    );
}



// const statusOptions = [
//     { value: "all", label: "All Status" },
//     { value: "1", label: "Active" },
//     { value: "0", label: "Inactive" },
// ];

{/* <div className="flex gap-3 items-center">
                <Select
                    options={statusOptions}
                    value={statusOptions.find((o) => o.value === selectedStatus && selectedStatus !== "all") || null}
                    onChange={(opt) => setSelectedStatus(opt ? opt.value : "all")}
                    placeholder="Filter by Status"
                    isDisabled={isLoading || isFetching}
                    isClearable
                    classNamePrefix="react-select"
                    className="w-[180px]"
                    styles={selectStyles(theme, color)}
                />

                <Select
                    options={spentOptions}
                    value={spentOptions.find((o) => o.value === selectedSpent && selectedSpent !== "all") || null}
                    onChange={(opt) => setSelectedSpent(opt ? opt.value : "all")}
                    placeholder="Filter by Spent"
                    isDisabled={isLoading || isFetching}
                    isClearable
                    classNamePrefix="react-select"
                    className="w-[180px]"
                    styles={selectStyles(theme, color)}
                />
            </div> */}

//            const spentOptions = [
//     { value: "all", label: "All" },
//     { value: "0", label: "Not Spent" },
//     { value: "gt0", label: "Spent" },
// ];
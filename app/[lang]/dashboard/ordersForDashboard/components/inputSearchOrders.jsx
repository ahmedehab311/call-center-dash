import { Input } from '@/components/ui/input';

function InputSearchOrders({ orderIdOrPhone, handleInputChange, isOnline, isLoadingorders, latestSearchRef, handleClearSearch, refetchSearchUser, setHasSearched }) {
    return (
        <div className="relative max-w-sm min-w-[200px]">
            <Input
                placeholder="Search by order id or phone"
                value={orderIdOrPhone}
                onChange={handleInputChange}
                className="h-10 pr-3 text-important"
                disabled={!isOnline || isLoadingorders}
                onKeyDown={(e) => {
                    if (e.key === "Enter") {
                        latestSearchRef.current = orderIdOrPhone;
                        refetchSearchUser({ force: true });
                        setHasSearched(true);
                    }
                }}
            />

            {orderIdOrPhone && (
                <button
                    onClick={handleClearSearch}
                    className="absolute top-1/2 right-2 -translate-y-1/2 text-important text-xs font-bold"
                >
                    ✕
                </button>
            )}
        </div>
    )
}

export default InputSearchOrders
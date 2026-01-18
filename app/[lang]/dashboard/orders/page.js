"use client"
import React, { useMemo, useState } from "react";
import Select from "react-select";
import { Search, RotateCcw, Filter } from "lucide-react";
import { Input } from "@/components/ui/Input";
import {
    Card,
    CardHeader,
    CardContent,
} from "@/components/ui/Card";
import {
    statusOptions,
    paymentOptions,
    orderTypeOptions,
    sortOptions, dateRangeOptions
} from "./dataFile";
import { useThemeColor } from "@/hooks/useThemeColor";
import { selectStyles } from "@/lib/utils";
import SelectRange from "./selectRange";
import { useBranches, useOrders } from "@/hooks/useOrders";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useAuth } from "@/provider/TokenContext";
import { BasicDataTable } from "@/app/[lang]/dashboard/ordersTypes/tableOrder/TableOrder"
import { getStats } from "../ordersTypes/getStats";

function Orders() {
    const { apiBaseUrl } = useSubdomin();
    const isOnline = useOnlineStatus();
    const { token } = useAuth();
    const { theme, color } = useThemeColor();
    const defaultRange = dateRangeOptions.find(o => o.value === 1);
    const [filters, setFilters] = useState({
        day: 1,
        search: "",
        dateRange: defaultRange,
        customStartDate: null,
        customEndDate: null,
        status: [],
        payment: [],
        type: [],
        sort: null,
        branch: [],
        hour: null
    });
    const from = filters?.dateRange?.value ?? 1;

    const { data: ordersData, isLoading: isOrdersLoading, error, isError } = useOrders(token, apiBaseUrl, from);
    const { data: BranchesData, isLoading: isBranchesLoading, error: errorBranches, isError: isErrorBranches } = useBranches(token, 1, null, apiBaseUrl);

    console.log("ordersData", ordersData);
    console.log("BranchesData", BranchesData);
    console.log("filters", filters);

    const handleFilterChange = (name, value) => {
        setFilters((prev) => ({
            ...prev,
            [name]: value,
        }));
    };
    const filteredOrdersData = useMemo(() => {
        const sources = ordersData?.sources || {};

        const safeTime = (d) => {
            const t = new Date(d).getTime();
            return Number.isFinite(t) ? t : 0;
        };

        // ✅ 1) اجمع كل الأوردرات
        let result = Object.values(sources).flat();

        // ✅ 2) Base sort: newest -> oldest (دايمًا قبل أي حاجة)
        result = [...result].sort((a, b) => safeTime(b?.created_at) - safeTime(a?.created_at));

        // -----------------------
        // Helpers
        // -----------------------
        const parseTotal = (o) => {
            const v = o?.total ?? 0;
            const n = typeof v === "string" ? parseFloat(v.replace(/,/g, "")) : parseFloat(v);
            return Number.isFinite(n) ? n : 0;
        };

        const itemsCount = (o) => (Array.isArray(o?.items) ? o.items.length : 0);

        const allItemsZero = (o) =>
            Array.isArray(o?.items) &&
            o.items.length > 0 &&
            o.items.every((it) => parseFloat(it.price || it.total_price || 0) === 0);

        const isOpenOrder = (o) => {
            const s = (o?.status || "").toLowerCase().trim();
            return ["new", "pending", "processing", "in way"].includes(s);
        };

        // -----------------------
        // Filters
        // -----------------------

        const statusVals = (filters.status || []).map((x) => x.value?.toLowerCase());
        if (statusVals.length) {
            result = result.filter((o) => statusVals.includes((o?.status || "").toLowerCase()));
        }

        const payVals = (filters.payment || []).map((x) => x.value);
        if (payVals.length) {
            result = result.filter((o) => payVals.includes(o?.payment_method));
        }

        const typeVals = (filters.type || []).map((x) => Number(x.value));
        if (typeVals.length) {
            result = result.filter((o) => typeVals.includes(Number(o?.delivery_type)));
        }

        const branchVals = (filters.branch || []).map((x) => x.value);
        if (branchVals.length) {
            result = result.filter((o) => branchVals.includes(o?.branch?.[0]?.id));
        }

        if (filters.hour != null) {
            result = result.filter((o) => new Date(o?.created_at).getHours() === filters.hour);
        }

        // -----------------------
        // Sort (override لو المستخدم اختار)
        // -----------------------
        const sortValue = filters.sort?.value;

        if (sortValue === "highest_total") {
            result = [...result].sort((a, b) => parseTotal(b) - parseTotal(a));

        } else if (sortValue === "oldest_open") {
            result = [...result].sort((a, b) => {
                const ao = isOpenOrder(a) ? 0 : 1;
                const bo = isOpenOrder(b) ? 0 : 1;
                if (ao !== bo) return ao - bo; // open first
                return safeTime(a?.created_at) - safeTime(b?.created_at); // older first داخل open
            });

        } else if (sortValue === "suspicious_zero") {
            // suspicious فوق + داخلهم يرجع newest->oldest (طبيعي)
            result = [...result].sort((a, b) => {
                const sa = allItemsZero(a) ? 0 : 1;
                const sb = allItemsZero(b) ? 0 : 1;
                if (sa !== sb) return sa - sb;
                return safeTime(b?.created_at) - safeTime(a?.created_at);
            });

        } else if (sortValue === "fastest") {
            result = [...result].sort((a, b) => (a?.preparation_time ?? 0) - (b?.preparation_time ?? 0));

        } else if (sortValue === "slowest") {
            result = [...result].sort((a, b) => (b?.preparation_time ?? 0) - (a?.preparation_time ?? 0));

        } else if (sortValue === "most_items") {
            result = [...result].sort((a, b) => itemsCount(b) - itemsCount(a));

        } else if (sortValue === "loyalty") {
            result = [...result].sort((a, b) => (b?.user?.orders_count ?? 0) - (a?.user?.orders_count ?? 0));
        }

        // ✅ رجّع بنفس شكل ordersData
        return { ...ordersData, sources: { filtered: result } };
    }, [
        ordersData,
        filters.status,
        filters.payment,
        filters.type,
        filters.branch,
        filters.hour,
        filters.sort,
    ]);
    const stats = useMemo(() => getStats(filteredOrdersData), [filteredOrdersData])


    const handleReset = () => {

        setFilters((prev) => ({
            ...prev,
            search: "",
            customStartDate: null,
            customEndDate: null,
            status: [],
            payment: [],
            type: [],
            sort: null,
            branch: [],
            hour: null,
            dateRange: prev.dateRange ?? defaultRange,
        }));
    };

    const getCustomStyles = (hasValue) => {
        const baseStyles = selectStyles(theme, color);
        return {
            ...baseStyles,
            control: (provided, state) => ({
                ...baseStyles.control(provided, state), // استدعاء الستايل الأصلي بتاعك
                borderColor: hasValue ? color : (baseStyles.control(provided, state).borderColor),
                borderWidth: hasValue ? "2px" : "1px",
            }),
        };
    };

    return (
        <Card className="w-full">
            <CardHeader showBorder={true} className="space-y-4">
                <div className="flex flex-wrap items-center gap-4">
                    {/* Input مع أيكون البحث */}
                    <div className="flex-1 min-w-[300px] relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <Input
                            type="text"
                            value={filters.search}
                            onChange={(e) => handleFilterChange("search", e.target.value)}
                            placeholder="Search by ID, Customer, or Phone..."
                            className="w-full h-10 pl-10 border rounded-md"
                        />
                    </div>

                    <SelectRange
                        handleFilterChange={handleFilterChange}
                        filters={filters}
                        theme={theme}
                        color={color}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* Status Select */}
                    <div className="w-[200px]">
                        <Select
                            isMulti
                            closeMenuOnSelect={false}
                            controlShouldRenderValue={false}
                            hideSelectedOptions={false}
                            value={filters.status}
                            onChange={(val) => handleFilterChange("status", val)}
                            placeholder={filters.status?.length > 0 ? `Status (${filters.status.length})` : "Status"}
                            options={statusOptions}
                            styles={getCustomStyles(filters.status?.length > 0)}
                        />
                    </div>

                    {/* Payment Select */}
                    <div className="w-[200px]">
                        <Select
                            isMulti
                            closeMenuOnSelect={false}
                            controlShouldRenderValue={false}
                            hideSelectedOptions={false}
                            value={filters.payment}
                            onChange={(val) => handleFilterChange("payment", val)}
                            placeholder={filters.payment?.length > 0 ? `Payment (${filters.payment.length})` : "Payment"}
                            options={paymentOptions}
                            styles={getCustomStyles(filters.payment?.length > 0)}
                        />
                    </div>
                    <div className="w-[200px]">
                        <Select
                            isMulti
                            closeMenuOnSelect={false}
                            controlShouldRenderValue={false}
                            hideSelectedOptions={false}
                            value={filters.branch} // ✅
                            onChange={(val) => handleFilterChange("branch", val)}
                            placeholder={filters.branch?.length ? `Branches (${filters.branch.length})` : "Branches"}
                            // options={branchOptions} // ✅ لازم options خاصة بالـ branches
                            styles={getCustomStyles(filters.branch?.length > 0)}
                        />
                    </div>


                    {/* Type Select */}
                    <div className="w-[200px]">
                        <Select
                            isMulti
                            closeMenuOnSelect={false}
                            controlShouldRenderValue={false} // إخفاء التاجات
                            hideSelectedOptions={false}
                            value={filters.type}
                            onChange={(val) => handleFilterChange("type", val)}
                            placeholder={filters.type?.length > 0 ? `Type (${filters.type.length})` : "Type"}
                            options={orderTypeOptions}
                            styles={getCustomStyles(filters.type?.length > 0)}
                        />
                    </div>

                    {/* Sort Select */}
                    <div className="w-[200px]">
                        <Select
                            // isMulti
                            closeMenuOnSelect={false}
                            controlShouldRenderValue={true}
                            hideSelectedOptions={false}
                            value={filters.sort}
                            onChange={(val) => handleFilterChange("sort", val)}
                            placeholder={filters.sort?.length > 0 ? `Sort (${filters.sort.length})` : "Sort By..."}
                            options={sortOptions}
                            styles={getCustomStyles(filters.sort?.length > 0)}
                        />
                    </div>

                    <button onClick={handleReset} className="flex items-center gap-1 px-3 text-sm font-medium text-destructive hover:underline ml-auto">
                        <RotateCcw size={14} />
                        Reset Filters
                    </button>
                </div>
            </CardHeader>
            <CardContent>
                <BasicDataTable
                    orders={filteredOrdersData}
                    disableInternalSorting={true}
                    isLoadingorders={isOrdersLoading}
                    errororders={isError ? error : null}
                    searchUser={[]}
                    selectedStatus={"Total"}
                    selectedDayNumber={from}
                    setSelectedDayNumber={() => { }}
                    orderIdOrPhone={filters.search}
                    setOrderIdOrPhone={(v) => handleFilterChange("search", v)}
                    isLoadingSearchUser={false}
                    refetchSearchUser={() => { }}
                    stats={stats}
                    showSearch={false}
                    showDaysSelect={false}
                    showColumnsToggle={false}
                />

            </CardContent>
        </Card>
    );
}

export default Orders;
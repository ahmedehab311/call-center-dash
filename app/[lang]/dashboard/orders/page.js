"use client"
import React, { useMemo, useState } from "react";
import Select from "react-select";

import { Search, SlidersHorizontal, RotateCcw, X } from "lucide-react";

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
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
function Orders() {
    const { apiBaseUrl } = useSubdomin();
    const isOnline = useOnlineStatus();
    const { token } = useAuth();
    const { theme, color } = useThemeColor();
    const defaultRange = dateRangeOptions.find(o => o.value === 1);
    const [branchQuery, setBranchQuery] = useState("");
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
    const branchOptions = useMemo(() => {
        const list = BranchesData?.data || BranchesData || [];
        // عدّل حسب شكل الـ API عندك (name/title)
        return (Array.isArray(list) ? list : []).map((b) => ({
            value: b.id,
            label: b.name || b.title || `Branch ${b.id}`,
        }));
    }, [BranchesData]);



    const activeFiltersCount = useMemo(() => {
        return [
            filters.status?.length ? 1 : 0,
            filters.payment?.length ? 1 : 0,
            filters.type?.length ? 1 : 0,
            filters.branch?.length ? 1 : 0,
            filters.hour != null ? 1 : 0,
        ].reduce((a, b) => a + b, 0);
    }, [filters]);

    // فلترة branches جوه الـ sheet بالبحث
    const filteredBranches = useMemo(() => {
        const q = branchQuery.trim().toLowerCase();
        if (!q) return branchOptions;
        return branchOptions.filter((b) => (b.label || "").toLowerCase().includes(q));
    }, [branchOptions, branchQuery]);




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
    const toggleMulti = (key, option) => {
        setFilters((prev) => {
            const current = Array.isArray(prev[key]) ? prev[key] : [];
            const exists = current.some((x) => x.value === option.value);
            return {
                ...prev,
                [key]: exists ? current.filter((x) => x.value !== option.value) : [...current, option],
            };
        });
    };

    const clearMulti = (key) => {
        setFilters((prev) => ({ ...prev, [key]: [] }));
    };

    const setHour = (hour) => {
        setFilters((prev) => ({ ...prev, hour })); // hour: number | null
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
    const appliedChips = useMemo(() => {
        const chips = [];

        if (filters.status?.length) {
            chips.push({
                key: "status",
                label: `Status: ${filters.status.map(x => x.label).join(", ")}`,
                onClear: () => handleFilterChange("status", []),
            });
        }

        if (filters.payment?.length) {
            chips.push({
                key: "payment",
                label: `Payment: ${filters.payment.map(x => x.label).join(", ")}`,
                onClear: () => handleFilterChange("payment", []),
            });
        }

        if (filters.type?.length) {
            chips.push({
                key: "type",
                label: `Type: ${filters.type.map(x => x.label).join(", ")}`,
                onClear: () => handleFilterChange("type", []),
            });
        }

        if (filters.branch?.length) {
            chips.push({
                key: "branch",
                label: `Branches: ${filters.branch.map(x => x.label).join(", ")}`,
                onClear: () => handleFilterChange("branch", []),
            });
        }


        if (filters.sort?.label) {
            chips.push({
                key: "sort",
                label: `Sort: ${filters.sort.label}`,
                onClear: () => handleFilterChange("sort", null),
            });
        }

        return chips;
    }, [filters]);

    return (
        <Card className="w-full">
            {/* <CardHeader showBorder={true} className="space-y-4">
                <div className="flex flex-wrap items-center gap-4">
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


                    <div className="flex flex-wrap items-center gap-3">
                        <div className="w-[220px]">
                            <Select
                                closeMenuOnSelect
                                value={filters.sort}
                                onChange={(val) => handleFilterChange("sort", val)}
                                placeholder="Sort By..."
                                options={sortOptions}
                                styles={getCustomStyles(!!filters.sort)}
                            />
                        </div>

                        <Sheet>
                            <SheetTrigger asChild>
                                <Button variant="outline" className="h-10 gap-2">
                                    <SlidersHorizontal size={16} />
                                    Filters
                                    {(filters.status?.length ||
                                        filters.payment?.length ||
                                        filters.type?.length ||
                                        filters.branch?.length ||
                                        (filters.hour != null ? 1 : 0)) ? (
                                        <span className="ml-1 inline-flex items-center justify-center rounded-full bg-muted px-2 text-xs">
                                            {[
                                                filters.status?.length ? 1 : 0,
                                                filters.payment?.length ? 1 : 0,
                                                filters.type?.length ? 1 : 0,
                                                filters.branch?.length ? 1 : 0,
                                                filters.hour != null ? 1 : 0,
                                            ].reduce((a, b) => a + b, 0)}
                                        </span>
                                    ) : null}
                                </Button>
                            </SheetTrigger>

                            <SheetContent side="right" className="w-[380px] sm:w-[420px] overflow-y-auto">
                                <SheetHeader>
                                    <SheetTitle>Filters</SheetTitle>
                                </SheetHeader>

                                <div className="mt-5 space-y-6">
                                    <CheckGroup
                                        title="Status"
                                        items={statusOptions}
                                        selected={filters.status}
                                        onToggle={(opt) => toggleMulti("status", opt)}
                                        onClear={() => clearMulti("status")}
                                    />

                                    <Separator />

                                    <CheckGroup
                                        title="Payment"
                                        items={paymentOptions}
                                        selected={filters.payment}
                                        onToggle={(opt) => toggleMulti("payment", opt)}
                                        onClear={() => clearMulti("payment")}
                                    />

                                    <Separator />

                                    <CheckGroup
                                        title="Type"
                                        items={orderTypeOptions}
                                        selected={filters.type}
                                        onToggle={(opt) => toggleMulti("type", opt)}
                                        onClear={() => clearMulti("type")}
                                    />

                                    <Separator />

                                    <CheckGroup
                                        title="Branches"
                                        items={branchOptions}
                                        selected={filters.branch}
                                        onToggle={(opt) => toggleMulti("branch", opt)}
                                        onClear={() => clearMulti("branch")}
                                        maxHeight={260}
                                        isLoading={isBranchesLoading}
                                        emptyText="No branches found."
                                    />

                                    <Separator />

                                </div>


                                <SheetFooter className="mt-6 gap-2">
                                    <Button variant="outline" className="w-full" onClick={handleReset}>
                                        Reset
                                    </Button>
                                    <Button className="w-full">Done</Button>
                                </SheetFooter>
                            </SheetContent>

                        </Sheet>
                    </div>

                    <button onClick={handleReset} className="flex items-center gap-1 px-3 text-sm font-medium text-destructive hover:underline ml-auto">
                        <RotateCcw size={14} />
                        Reset Filters
                    </button>
                </div>


            </CardHeader> */}
            <CardHeader showBorder={true} className="space-y-4">
                {/* Row 1: Search + DateRange */}
                <div className="flex flex-wrap items-center gap-4">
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

                {/* Row 2: Sort + Filters + Reset */}
                <div className="flex flex-wrap items-center gap-3">
                    {/* Sort */}
                    <div className="w-[240px]">
                        <Select
                            closeMenuOnSelect
                            value={filters.sort}
                            onChange={(val) => handleFilterChange("sort", val)}
                            placeholder="Sort By..."
                            options={sortOptions}
                            styles={getCustomStyles(!!filters.sort)}
                            isClearable
                        />
                    </div>

                    {/* Filters Drawer */}
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant="outline" className="h-10 gap-2">
                                <SlidersHorizontal size={16} />
                                Filters
                                {activeFiltersCount > 0 ? (
                                    <Badge variant="secondary" className="ml-1">
                                        {activeFiltersCount}
                                    </Badge>
                                ) : null}
                            </Button>
                        </SheetTrigger>

                        <SheetContent side="right" className="w-[380px] sm:w-[420px] overflow-y-auto">
                            <SheetHeader>
                                <SheetTitle>Filters</SheetTitle>
                            </SheetHeader>

                            <div className="mt-5 space-y-6">
                                {/* ✅ Status: Checkbox Grid */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">Status</span>
                                        {filters.status?.length ? (
                                            <button
                                                type="button"
                                                className="text-xs text-muted-foreground hover:underline"
                                                onClick={() => clearMulti("status")}
                                            >
                                                Clear
                                            </button>
                                        ) : null}
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        {statusOptions.map((s) => {
                                            const checked = filters.status.some((x) => x.value === s.value);
                                            return (
                                                <label
                                                    key={s.value}
                                                    className={`flex items-center gap-2 rounded-md border p-2 cursor-pointer hover:bg-muted ${checked ? "border-primary/50" : ""
                                                        }`}
                                                >
                                                    <Checkbox checked={checked} onCheckedChange={() => toggleMulti("status", s)} />
                                                    <span className="text-sm">{s.label}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>

                                <Separator />

                                {/* ✅ Payment: Radio (Single) */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">Payment</span>
                                        {filters.payment?.length ? (
                                            <button
                                                type="button"
                                                className="text-xs text-muted-foreground hover:underline"
                                                onClick={() => handleFilterChange("payment", [])}
                                            >
                                                Clear
                                            </button>
                                        ) : null}
                                    </div>
                                    <RadioGroup
                                        value={filters.payment?.[0]?.value != null ? String(filters.payment[0].value) : "any"}
                                        onValueChange={(v) => {
                                            if (v === "any") {
                                                handleFilterChange("payment", []);
                                                return;
                                            }

                                            const opt = paymentOptions.find((p) => String(p.value) === String(v));
                                            handleFilterChange("payment", opt ? [opt] : []);
                                        }}
                                        className="space-y-2"
                                    >

                                        <label className="flex items-center gap-3 rounded-md border p-2 cursor-pointer hover:bg-muted">
                                            <RadioGroupItem value="any" />
                                            <span className="text-sm">Any</span>
                                        </label>

                                        {paymentOptions.map((p) => (
                                            <label
                                                key={p.value}
                                                className="flex items-center gap-3 rounded-md border p-2 cursor-pointer hover:bg-muted"
                                            >
                                                <RadioGroupItem value={String(p.value)} />
                                                <span className="text-sm">{p.label}</span>
                                            </label>
                                        ))}
                                    </RadioGroup>
                                </div>

                                <Separator />

                                {/* ✅ Type: Segmented Buttons (Multi) */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">Type</span>
                                        {filters.type?.length ? (
                                            <button
                                                type="button"
                                                className="text-xs text-muted-foreground hover:underline"
                                                onClick={() => clearMulti("type")}
                                            >
                                                Clear
                                            </button>
                                        ) : null}
                                    </div>

                                    <div className="flex gap-2">
                                        {orderTypeOptions.map((t) => {
                                            const active = filters.type.some((x) => x.value === t.value);
                                            return (
                                                <Button
                                                    key={t.value}
                                                    type="button"
                                                    variant={active ? "default" : "outline"}
                                                    className="flex-1"
                                                    onClick={() => toggleMulti("type", t)}
                                                >
                                                    {t.label}
                                                </Button>
                                            );
                                        })}
                                    </div>

                                    <div className="text-xs text-muted-foreground">
                                        You can select one or both.
                                    </div>
                                </div>

                                <Separator />

                                {/* ✅ Branches: Search + Checkbox List */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm font-medium">Branches</span>
                                        {filters.branch?.length ? (
                                            <button
                                                type="button"
                                                className="text-xs text-muted-foreground hover:underline"
                                                onClick={() => clearMulti("branch")}
                                            >
                                                Clear
                                            </button>
                                        ) : null}
                                    </div>

                                    <Input
                                        value={branchQuery}
                                        onChange={(e) => setBranchQuery(e.target.value)}
                                        placeholder="Search branch..."
                                        className="h-9"
                                    />

                                    <div className="max-h-56 overflow-y-auto rounded-lg border p-2 space-y-2">
                                        {isBranchesLoading ? (
                                            <div className="text-sm text-muted-foreground p-2">Loading branches...</div>
                                        ) : filteredBranches.length === 0 ? (
                                            <div className="text-sm text-muted-foreground p-2">No branches found.</div>
                                        ) : (
                                            filteredBranches.map((b) => {
                                                const checked = filters.branch.some((x) => x.value === b.value);
                                                return (
                                                    <label
                                                        key={b.value}
                                                        className={`flex items-center gap-2 rounded-md p-2 cursor-pointer hover:bg-muted ${checked ? "bg-muted" : ""
                                                            }`}
                                                    >
                                                        <Checkbox checked={checked} onCheckedChange={() => toggleMulti("branch", b)} />
                                                        <span className="text-sm">{b.label}</span>
                                                    </label>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>


                            </div>

                            <SheetFooter className="mt-6 gap-2">
                                <Button variant="outline" className="w-full" onClick={handleReset}>
                                    <RotateCcw size={14} className="mr-2" />
                                    Reset
                                </Button>
                                <Button className="w-full">Done</Button>
                            </SheetFooter>
                        </SheetContent>
                    </Sheet>

                    {/* Reset */}
                    {activeFiltersCount > 0 || filters.sort ? (
                        <button
                            type="button"
                            onClick={handleReset}
                            className="flex items-center gap-1 px-3 text-sm font-medium text-destructive hover:underline ml-auto"
                        >
                            <RotateCcw size={14} />
                            Reset Filters
                        </button>
                    ) : (
                        <div className="ml-auto" />
                    )}
                </div>

                {/* Row 3: Applied filters chips */}
                <div className="flex flex-wrap items-center gap-2">
                    {appliedChips.length === 0 ? (
                        <div className="text-sm text-muted-foreground">No filters applied.</div>
                    ) : (
                        <>
                            {appliedChips.map((c) => (
                                <span
                                    key={c.key}
                                    className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-xs"
                                >
                                    {c.label}
                                    <button
                                        type="button"
                                        className="rounded-full p-1 hover:bg-black/10 dark:hover:bg-white/10"
                                        onClick={c.onClear}
                                        aria-label={`Clear ${c.key}`}
                                    >
                                        <X size={14} />
                                    </button>
                                </span>
                            ))}

                        </>
                    )}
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



// import React from "react";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Badge } from "@/components/ui/badge";
// import { Checkbox } from "@/components/ui/checkbox";
// import { Label } from "@/components/ui/label";
// import { Separator } from "@/components/ui/separator";
// import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
// import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
// import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
// import { SlidersHorizontal, ArrowUpDown, X, RotateCcw } from "lucide-react";
// import { useMemo, useState, useEffect } from "react";
// // ---------------------------
// // Options (use your constants)
// // ---------------------------
// const dateRangeOptions = [
//     { value: 0, label: "Today" },
//     { value: 1, label: "Yesterday & Today" },
//     { value: 7, label: "Last 7 Days" },
//     { value: 30, label: "Last 30 Days" },
//     { value: "custom", label: "Custom" },
// ];

// const statusOptions = [
//     { value: "New", label: "New" },
//     { value: "Pending", label: "Pending" },
//     { value: "Processing", label: "Processing" },
//     { value: "In way", label: "In way" },
//     { value: "Delivered", label: "Delivered" },
//     { value: "Canceled", label: "Canceled" },
//     { value: "Rejected", label: "Rejected" },
// ];

// const paymentOptions = [
//     { value: 1, label: "Cash" },
//     { value: 2, label: "Visa" },
// ];

// const orderTypeOptions = [
//     { value: 1, label: "Delivery" },
//     { value: 2, label: "Pickup" },
// ];

// const sortOptions = [
//     { value: "priority", label: "Priority (Recommended)" },
//     { value: "oldest_active", label: "Oldest Active First" },
//     { value: "newest", label: "Newest First" },
//     { value: "highest_total", label: "Highest Total First" },
//     { value: "most_items", label: "Most Items First" },
//     { value: "notes_first", label: "Notes First" },
// ];

// // New filters
// const sourceOptions = [
//     { value: "call center", label: "Call Center" },
//     { value: "app", label: "App" },
//     { value: "web", label: "Web" },
// ];

// const agingOptions = [
//     { value: "any", label: "Any" },
//     { value: "0_5", label: "0-5 min" },
//     { value: "5_15", label: "5-15 min" },
//     { value: "15_30", label: "15-30 min" },
//     { value: "30_plus", label: "30+ min" },
// ];

// const flagOptions = [
//     { value: "has_notes", label: "Has notes" },
//     { value: "zero_total", label: "Zero/Invalid total" },
//     { value: "visa_unknown", label: "Visa with unknown payment status" },
//     { value: "missing_address", label: "Delivery missing address" },
//     { value: "has_discount", label: "Has discount/coupon" },
// ];

// // ---------------------------
// // Helpers
// // ---------------------------
// function toLabelMap(options) {
//     const m = new Map();
//     options.forEach((o) => m.set(o.value, o.label));
//     return m;
// }

// function countActiveFilters(f) {
//     let n = 0;
//     if (f.status.length) n++;
//     if (f.payment.length) n++;
//     if (f.type.length) n++;
//     if (f.branch.length) n++;
//     if (f.source.length) n++;
//     if (f.aging && f.aging !== "any") n++;
//     if (f.flags.length) n++;
//     return n;
// }

// function toggleInArray(arr, value) {
//     const set = new Set(arr);
//     if (set.has(value)) set.delete(value);
//     else set.add(value);
//     return Array.from(set);
// }

// // ---------------------------
// // Component
// // ---------------------------
// export default function OrdersFiltersBar({
//     branches = [], // from API: [{id, name}, ...]
//     statusCounts = null, // optional: { New: 12, Pending: 4, ... } or lowercase keys
//     onChange, // (filters) => void
// }) {
//     const defaultRange = dateRangeOptions.find((o) => o.value === 1);

//     const [filters, setFilters] = useState({
//         search: "",
//         dateRange: defaultRange,
//         customStartDate: null,
//         customEndDate: null,

//         status: [],
//         payment: [],
//         type: [],
//         branch: [],
//         sort: "priority",

//         source: [],
//         aging: "any",
//         flags: [],
//     });

//     // Branch search (drawer)
//     const [branchQuery, setBranchQuery] = useState("");

//     useEffect(() => {
//         onChange?.(filters);
//     }, [filters, onChange]);

//     const activeCount = countActiveFilters(filters);

//     const statusLabel = useMemo(() => toLabelMap(statusOptions), []);
//     const paymentLabel = useMemo(() => toLabelMap(paymentOptions), []);
//     const typeLabel = useMemo(() => toLabelMap(orderTypeOptions), []);
//     const sourceLabel = useMemo(() => toLabelMap(sourceOptions), []);
//     const sortLabel = useMemo(() => toLabelMap(sortOptions), []);
//     const agingLabel = useMemo(() => toLabelMap(agingOptions), []);
//     const flagLabel = useMemo(() => toLabelMap(flagOptions), []);

//     const branchLabel = useMemo(() => {
//         const m = new Map();
//         branches.forEach((b) => m.set(String(b.id), b.name));
//         return m;
//     }, [branches]);

//     const filteredBranches = useMemo(() => {
//         const q = branchQuery.trim().toLowerCase();
//         if (!q) return branches;
//         return branches.filter((b) => (b.name || "").toLowerCase().includes(q));
//     }, [branches, branchQuery]);

//     const setField = (name, value) => setFilters((prev) => ({ ...prev, [name]: value }));

//     const resetAll = () => {
//         setFilters((prev) => ({
//             ...prev,
//             status: [],
//             payment: [],
//             type: [],
//             branch: [],
//             source: [],
//             aging: "any",
//             flags: [],
//             sort: "priority",
//         }));
//     };

//     const clearOne = (key) => {
//         setFilters((prev) => {
//             const next = { ...prev };
//             if (Array.isArray(next[key])) next[key] = [];
//             else if (key === "aging") next[key] = "any";
//             else next[key] = null;
//             return next;
//         });
//     };

//     // Chips builder
//     const chips = useMemo(() => {
//         const list = [];

//         if (filters.status.length) {
//             const labels = filters.status.map((v) => statusLabel.get(v) || v).join(", ");
//             list.push({ key: "status", label: `Status: ${labels}` });
//         }
//         if (filters.payment.length) {
//             const labels = filters.payment.map((v) => paymentLabel.get(v) || v).join(", ");
//             list.push({ key: "payment", label: `Payment: ${labels}` });
//         }
//         if (filters.type.length) {
//             const labels = filters.type.map((v) => typeLabel.get(v) || v).join(", ");
//             list.push({ key: "type", label: `Type: ${labels}` });
//         }
//         if (filters.branch.length) {
//             const labels = filters.branch.map((id) => branchLabel.get(String(id)) || id).join(", ");
//             list.push({ key: "branch", label: `Branch: ${labels}` });
//         }
//         if (filters.source.length) {
//             const labels = filters.source.map((v) => sourceLabel.get(v) || v).join(", ");
//             list.push({ key: "source", label: `Source: ${labels}` });
//         }
//         if (filters.aging && filters.aging !== "any") {
//             list.push({ key: "aging", label: `Aging: ${agingLabel.get(filters.aging)}` });
//         }
//         if (filters.flags.length) {
//             const labels = filters.flags.map((v) => flagLabel.get(v) || v).join(", ");
//             list.push({ key: "flags", label: `Flags: ${labels}` });
//         }

//         return list;
//     }, [filters, statusLabel, paymentLabel, typeLabel, sourceLabel, agingLabel, flagLabel, branchLabel]);

//     return (
//         <div className="space-y-3">
//             <div className="flex flex-wrap items-center gap-3">
//                 <div className="flex-1 min-w-[280px]">
//                     <Input
//                         value={filters.search}
//                         onChange={(e) => setField("search", e.target.value)}
//                         placeholder="Search by ID / Customer / Phone..."
//                         className="h-10"
//                     />
//                 </div>

//                 {/* Date Range - compact as Tabs (no Select mania) */}
//                 <Tabs
//                     value={String(filters.dateRange?.value)}
//                     onValueChange={(v) => {
//                         const opt = dateRangeOptions.find((o) => String(o.value) === String(v));
//                         if (!opt) return;
//                         setField("dateRange", opt);
//                         if (opt.value !== "custom") {
//                             setField("customStartDate", null);
//                             setField("customEndDate", null);
//                         }
//                     }}
//                 >
//                     <TabsList className="h-10">
//                         <TabsTrigger value="0" className="text-xs">Today</TabsTrigger>
//                         <TabsTrigger value="1" className="text-xs">Yest+Today</TabsTrigger>
//                         <TabsTrigger value="7" className="text-xs">7D</TabsTrigger>
//                         <TabsTrigger value="30" className="text-xs">30D</TabsTrigger>
//                         <TabsTrigger value="custom" className="text-xs">Custom</TabsTrigger>
//                     </TabsList>
//                 </Tabs>

//                 {/* Custom dates shown inline only when custom */}
//                 {filters.dateRange?.value === "custom" && (
//                     <div className="flex items-center gap-2">
//                         <Input
//                             type="date"
//                             value={filters.customStartDate || ""}
//                             onChange={(e) => setField("customStartDate", e.target.value || null)}
//                             className="h-10 w-[150px]"
//                         />
//                         <span className="text-muted-foreground text-sm">to</span>
//                         <Input
//                             type="date"
//                             value={filters.customEndDate || ""}
//                             onChange={(e) => setField("customEndDate", e.target.value || null)}
//                             className="h-10 w-[150px]"
//                         />
//                     </div>
//                 )}

//                 {/* Filters Drawer */}
//                 <Sheet>
//                     <SheetTrigger asChild>
//                         <Button variant="outline" className="h-10 gap-2">
//                             <SlidersHorizontal className="h-4 w-4" />
//                             Filters
//                             {activeCount > 0 && (
//                                 <Badge variant="secondary" className="ml-1">
//                                     {activeCount}
//                                 </Badge>
//                             )}
//                         </Button>
//                     </SheetTrigger>

//                     <SheetContent side="right" className="w-[380px] sm:w-[420px] overflow-y-auto">
//                         <SheetHeader>
//                             <SheetTitle>Filters</SheetTitle>
//                         </SheetHeader>

//                         <div className="mt-4 space-y-5">
//                             {/* Status */}
//                             <div className="space-y-2">
//                                 <div className="flex items-center justify-between">
//                                     <Label className="text-sm font-medium">Status</Label>
//                                     {filters.status.length > 0 && (
//                                         <Button variant="ghost" size="sm" onClick={() => clearOne("status")}>
//                                             Clear
//                                         </Button>
//                                     )}
//                                 </div>

//                                 <div className="grid grid-cols-2 gap-2">
//                                     {statusOptions.map((s) => {
//                                         const checked = filters.status.includes(s.value);
//                                         // optional counts
//                                         const count =
//                                             statusCounts?.[s.value] ??
//                                             statusCounts?.[String(s.value).toLowerCase()] ??
//                                             null;

//                                         return (
//                                             <label
//                                                 key={s.value}
//                                                 className={`flex items-center gap-2 rounded-md border p-2 cursor-pointer hover:bg-muted ${checked ? "border-primary/50" : ""
//                                                     }`}
//                                             >
//                                                 <Checkbox
//                                                     checked={checked}
//                                                     onCheckedChange={() => setField("status", toggleInArray(filters.status, s.value))}
//                                                 />
//                                                 <span className="text-sm">
//                                                     {s.label}
//                                                     {count != null ? (
//                                                         <span className="text-muted-foreground"> ({count})</span>
//                                                     ) : null}
//                                                 </span>
//                                             </label>
//                                         );
//                                     })}
//                                 </div>
//                             </div>

//                             <Separator />

//                             {/* Payment (radio: usually one) */}
//                             <div className="space-y-2">
//                                 <div className="flex items-center justify-between">
//                                     <Label className="text-sm font-medium">Payment</Label>
//                                     {filters.payment.length > 0 && (
//                                         <Button variant="ghost" size="sm" onClick={() => clearOne("payment")}>
//                                             Clear
//                                         </Button>
//                                     )}
//                                 </div>

//                                 <RadioGroup
//                                     value={filters.payment[0] != null ? String(filters.payment[0]) : "any"}
//                                     onValueChange={(v) => {
//                                         if (v === "any") setField("payment", []);
//                                         else setField("payment", [Number(v)]);
//                                     }}
//                                     className="space-y-2"
//                                 >
//                                     <div className="flex items-center gap-2 rounded-md border p-2">
//                                         <RadioGroupItem value="any" id="pay-any" />
//                                         <Label htmlFor="pay-any">Any</Label>
//                                     </div>

//                                     {paymentOptions.map((p) => (
//                                         <div key={p.value} className="flex items-center gap-2 rounded-md border p-2">
//                                             <RadioGroupItem value={String(p.value)} id={`pay-${p.value}`} />
//                                             <Label htmlFor={`pay-${p.value}`}>{p.label}</Label>
//                                         </div>
//                                     ))}
//                                 </RadioGroup>
//                             </div>

//                             <Separator />

//                             {/* Type (pills/checkbox) */}
//                             <div className="space-y-2">
//                                 <div className="flex items-center justify-between">
//                                     <Label className="text-sm font-medium">Order Type</Label>
//                                     {filters.type.length > 0 && (
//                                         <Button variant="ghost" size="sm" onClick={() => clearOne("type")}>
//                                             Clear
//                                         </Button>
//                                     )}
//                                 </div>

//                                 <div className="grid grid-cols-2 gap-2">
//                                     {orderTypeOptions.map((t) => {
//                                         const checked = filters.type.includes(t.value);
//                                         return (
//                                             <label
//                                                 key={t.value}
//                                                 className={`flex items-center gap-2 rounded-md border p-2 cursor-pointer hover:bg-muted ${checked ? "border-primary/50" : ""
//                                                     }`}
//                                             >
//                                                 <Checkbox
//                                                     checked={checked}
//                                                     onCheckedChange={() => setField("type", toggleInArray(filters.type, t.value))}
//                                                 />
//                                                 <span className="text-sm">{t.label}</span>
//                                             </label>
//                                         );
//                                     })}
//                                 </div>
//                             </div>

//                             <Separator />

//                             {/* Branch (small list => checkbox + search) */}
//                             <div className="space-y-2">
//                                 <div className="flex items-center justify-between">
//                                     <Label className="text-sm font-medium">Branch</Label>
//                                     {filters.branch.length > 0 && (
//                                         <Button variant="ghost" size="sm" onClick={() => clearOne("branch")}>
//                                             Clear
//                                         </Button>
//                                     )}
//                                 </div>

//                                 <Input
//                                     value={branchQuery}
//                                     onChange={(e) => setBranchQuery(e.target.value)}
//                                     placeholder="Search branch..."
//                                     className="h-9"
//                                 />

//                                 <div className="max-h-44 overflow-y-auto rounded-md border p-2 space-y-2">
//                                     {filteredBranches.map((b) => {
//                                         const id = String(b.id);
//                                         const checked = filters.branch.includes(id);

//                                         return (
//                                             <label key={id} className="flex items-center gap-2 cursor-pointer">
//                                                 <Checkbox
//                                                     checked={checked}
//                                                     onCheckedChange={() => setField("branch", toggleInArray(filters.branch, id))}
//                                                 />
//                                                 <span className="text-sm">{b.name}</span>
//                                             </label>
//                                         );
//                                     })}
//                                     {filteredBranches.length === 0 && (
//                                         <div className="text-sm text-muted-foreground">No branches found.</div>
//                                     )}
//                                 </div>
//                             </div>

//                             <Separator />

//                             {/* More: Source + Aging + Flags */}
//                             <div className="space-y-4">
//                                 <Label className="text-sm font-medium">More</Label>

//                                 {/* Source */}
//                                 <div className="space-y-2">
//                                     <div className="flex items-center justify-between">
//                                         <Label className="text-sm">Source</Label>
//                                         {filters.source.length > 0 && (
//                                             <Button variant="ghost" size="sm" onClick={() => clearOne("source")}>
//                                                 Clear
//                                             </Button>
//                                         )}
//                                     </div>

//                                     <div className="grid grid-cols-2 gap-2">
//                                         {sourceOptions.map((s) => {
//                                             const checked = filters.source.includes(s.value);
//                                             return (
//                                                 <label
//                                                     key={s.value}
//                                                     className={`flex items-center gap-2 rounded-md border p-2 cursor-pointer hover:bg-muted ${checked ? "border-primary/50" : ""
//                                                         }`}
//                                                 >
//                                                     <Checkbox
//                                                         checked={checked}
//                                                         onCheckedChange={() => setField("source", toggleInArray(filters.source, s.value))}
//                                                     />
//                                                     <span className="text-sm">{s.label}</span>
//                                                 </label>
//                                             );
//                                         })}
//                                     </div>
//                                 </div>

//                                 {/* Aging */}
//                                 <div className="space-y-2">
//                                     <div className="flex items-center justify-between">
//                                         <Label className="text-sm">Aging</Label>
//                                         {filters.aging !== "any" && (
//                                             <Button variant="ghost" size="sm" onClick={() => setField("aging", "any")}>
//                                                 Clear
//                                             </Button>
//                                         )}
//                                     </div>

//                                     <RadioGroup
//                                         value={filters.aging}
//                                         onValueChange={(v) => setField("aging", v)}
//                                         className="space-y-2"
//                                     >
//                                         {agingOptions.map((a) => (
//                                             <div key={a.value} className="flex items-center gap-2 rounded-md border p-2">
//                                                 <RadioGroupItem value={a.value} id={`aging-${a.value}`} />
//                                                 <Label htmlFor={`aging-${a.value}`}>{a.label}</Label>
//                                             </div>
//                                         ))}
//                                     </RadioGroup>
//                                 </div>

//                                 {/* Flags */}
//                                 <div className="space-y-2">
//                                     <div className="flex items-center justify-between">
//                                         <Label className="text-sm">Flags (Needs Review)</Label>
//                                         {filters.flags.length > 0 && (
//                                             <Button variant="ghost" size="sm" onClick={() => clearOne("flags")}>
//                                                 Clear
//                                             </Button>
//                                         )}
//                                     </div>

//                                     <div className="space-y-2">
//                                         {flagOptions.map((f) => {
//                                             const checked = filters.flags.includes(f.value);
//                                             return (
//                                                 <label
//                                                     key={f.value}
//                                                     className={`flex items-center gap-2 rounded-md border p-2 cursor-pointer hover:bg-muted ${checked ? "border-primary/50" : ""
//                                                         }`}
//                                                 >
//                                                     <Checkbox
//                                                         checked={checked}
//                                                         onCheckedChange={() => setField("flags", toggleInArray(filters.flags, f.value))}
//                                                     />
//                                                     <span className="text-sm">{f.label}</span>
//                                                 </label>
//                                             );
//                                         })}
//                                     </div>
//                                 </div>
//                             </div>
//                         </div>

//                         <SheetFooter className="mt-6 gap-2">
//                             <Button variant="outline" className="w-full" onClick={resetAll}>
//                                 <RotateCcw className="h-4 w-4 mr-2" />
//                                 Reset
//                             </Button>
//                             <Button className="w-full">Apply</Button>
//                         </SheetFooter>
//                     </SheetContent>
//                 </Sheet>

//                 {/* Sort Popover */}
//                 <Popover>
//                     <PopoverTrigger asChild>
//                         <Button variant="outline" className="h-10 gap-2">
//                             <ArrowUpDown className="h-4 w-4" />
//                             <span className="hidden sm:inline">Sort</span>
//                             <span className="sm:ml-1 text-muted-foreground">
//                                 {sortLabel.get(filters.sort) || "Priority"}
//                             </span>
//                         </Button>
//                     </PopoverTrigger>
//                     <PopoverContent align="end" className="w-64 p-2">
//                         <div className="text-sm font-medium px-2 py-1">Sort by</div>
//                         <div className="mt-1 space-y-1">
//                             {sortOptions.map((s) => {
//                                 const active = filters.sort === s.value;
//                                 return (
//                                     <button
//                                         key={s.value}
//                                         onClick={() => setField("sort", s.value)}
//                                         className={`w-full text-left px-2 py-2 rounded-md text-sm hover:bg-muted ${active ? "bg-muted font-medium" : ""
//                                             }`}
//                                     >
//                                         {s.label}
//                                     </button>
//                                 );
//                             })}
//                         </div>
//                     </PopoverContent>
//                 </Popover>
//             </div>

//             {/* Active chips */}
//             <div className="flex flex-wrap items-center gap-2">
//                 {chips.length === 0 ? (
//                     <div className="text-sm text-muted-foreground">No advanced filters applied.</div>
//                 ) : (
//                     <>
//                         {chips.map((c) => (
//                             <Badge key={c.key} variant="secondary" className="gap-2 py-1">
//                                 <span className="text-xs">{c.label}</span>
//                                 <button
//                                     className="rounded-sm hover:bg-black/10 dark:hover:bg-white/10 p-0.5"
//                                     onClick={() => clearOne(c.key)}
//                                     aria-label={`Remove ${c.key}`}
//                                 >
//                                     <X className="h-3 w-3" />
//                                 </button>
//                             </Badge>
//                         ))}

//                         <Button variant="ghost" size="sm" className="ml-auto" onClick={resetAll}>
//                             Reset all
//                         </Button>
//                     </>
//                 )}
//             </div>
//         </div>
//     );
// }

//    <div className="w-[200px]">
//                         <Select
//                             isMulti
//                             closeMenuOnSelect={false}
//                             controlShouldRenderValue={false}
//                             hideSelectedOptions={false}
//                             value={filters.status}
//                             onChange={(val) => handleFilterChange("status", val)}
//                             placeholder={filters.status?.length > 0 ? `Status (${filters.status.length})` : "Status"}
//                             options={statusOptions}
//                             styles={getCustomStyles(filters.status?.length > 0)}
//                         />
//                     </div>

//                     <div className="w-[200px]">
//                         <Select
//                             isMulti
//                             closeMenuOnSelect={false}
//                             controlShouldRenderValue={false}
//                             hideSelectedOptions={false}
//                             value={filters.payment}
//                             onChange={(val) => handleFilterChange("payment", val)}
//                             placeholder={filters.payment?.length > 0 ? `Payment (${filters.payment.length})` : "Payment"}
//                             options={paymentOptions}
//                             styles={getCustomStyles(filters.payment?.length > 0)}
//                         />
//                     </div>
//                     <div className="w-[200px]">
//                         <Select
//                             isMulti
//                             closeMenuOnSelect={false}
//                             controlShouldRenderValue={false}
//                             hideSelectedOptions={false}
//                             value={filters.branch} // ✅
//                             onChange={(val) => handleFilterChange("branch", val)}
//                             placeholder={filters.branch?.length ? `Branches (${filters.branch.length})` : "Branches"}
//                             // options={branchOptions} // ✅ لازم options خاصة بالـ branches
//                             styles={getCustomStyles(filters.branch?.length > 0)}
//                         />
//                     </div>

//                     <div className="w-[200px]">
//                         <Select
//                             isMulti
//                             closeMenuOnSelect={false}
//                             controlShouldRenderValue={false} // إخفاء التاجات
//                             hideSelectedOptions={false}
//                             value={filters.type}
//                             onChange={(val) => handleFilterChange("type", val)}
//                             placeholder={filters.type?.length > 0 ? `Type (${filters.type.length})` : "Type"}
//                             options={orderTypeOptions}
//                             styles={getCustomStyles(filters.type?.length > 0)}
//                         />
//                     </div>

//                     <div className="w-[200px]">
//                         <Select
//                             // isMulti
//                             closeMenuOnSelect={false}
//                             controlShouldRenderValue={true}
//                             hideSelectedOptions={false}
//                             value={filters.sort}
//                             onChange={(val) => handleFilterChange("sort", val)}
//                             placeholder={filters.sort?.length > 0 ? `Sort (${filters.sort.length})` : "Sort By..."}
//                             options={sortOptions}
//                             styles={getCustomStyles(filters.sort?.length > 0)}
//                         />
//                     </div>
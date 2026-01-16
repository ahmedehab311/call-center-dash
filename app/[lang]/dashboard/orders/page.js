"use client"
import React, { useState } from "react";
import Select from "react-select";
import { Search, RotateCcw, Filter } from "lucide-react";
import {
    Card,
    CardHeader,
    CardContent,
} from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
    statusOptions,
    paymentOptions,
    orderTypeOptions,
    sortOptions,
} from "./dataFile";
import { useThemeColor } from "@/hooks/useThemeColor";
import { selectStyles } from "@/lib/utils";

import SelectRange from "./selectRange";
import { useOrders } from "@/hooks/useOrders";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useAuth } from "@/provider/TokenContext";
function Orders() {
    const { apiBaseUrl } = useSubdomin();
    const isOnline = useOnlineStatus();
    const { token } = useAuth();
    const { theme, color } = useThemeColor();

    const [filters, setFilters] = useState({
        day: 1,
        search: "",
        dateRange: null,
        customStartDate: null,
        customEndDate: null,
        status: [],
        payment: [],
        type: [],
        sort: null,
        branch: [],
        hour: null
    });

    const [selectedDayNumber, setSelectedDayNumber] = useState(dayNumber);
    const { data: ordersData, isLoading: isOrdersLoading } = useOrders(token, filters);
    const orders = ordersData?.data?.data || [];
    console.log("orders", orders);

    const handleFilterChange = (name, value) => {
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };
    const handleReset = () => {
        setFilters({
            search: "",
            // dateRange: null,
            customStartDate: null,
            customEndDate: null,
            status: [],
            payment: [],
            type: [],
            sort: null,
            branch: [],
            hour: null
        });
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
                            controlShouldRenderValue={false} // إخفاء التاجات
                            hideSelectedOptions={false}
                            value={filters.payment}
                            onChange={(val) => handleFilterChange("payment", val)}
                            placeholder={filters.payment?.length > 0 ? `Payment (${filters.payment.length})` : "Payment"}
                            options={paymentOptions}
                            styles={getCustomStyles(filters.payment?.length > 0)}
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
                            isMulti
                            closeMenuOnSelect={false}
                            controlShouldRenderValue={false}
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
                {/* الجدول هنا */}
            </CardContent>
        </Card>
    );
}

export default Orders;
"use client";
import { useMemo, useState } from "react";
import TableCard from "@/app/[lang]/components/BaseTable/table"
import PaginationAllItems from "@/app/[lang]/components/Pagination"
import StatusHandler from "@/lib/StatusHandler"
import FilterRepots from "../../components/reportsFiltersCard";
import ReportsExport from "../../components/reportsExport";
import { areFiltersEqual, normalizeFilters } from "../../components/filterUtils";

function BestSellingItems() {
    const apiResponse = {
        items: [
            { item_id: 11, item_name_en: "طبق بادنجان مقلى", item_name_ar: "طبق بادنجان مقلى", total_sold: 12, total_sales: 480, rank: 1 },
            { item_id: 22, item_name_en: "طبق سمك فيليه", item_name_ar: "طبق سمك فيليه", total_sold: 11, total_sales: 715, rank: 2 },
            { item_id: 45, item_name_en: "Squids casserole - Talabat", item_name_ar: "Squids casserole - Talabat", total_sold: 11, total_sales: 990, rank: 3 },
            { item_id: 44, item_name_en: "Roe casserole - Talabat", item_name_ar: "Roe casserole - Talabat", total_sold: 9, total_sales: 765, rank: 4 },
            { item_id: 118, item_name_en: "ببغى مسلوق محمر", item_name_ar: "ببغى مسلوق محمر", total_sold: 3, total_sales: 165, rank: 5 },
            { item_id: 12, item_name_en: "سردين مملح", item_name_ar: "سردين  مملح", total_sold: 2, total_sales: 70, rank: 6 },
            { item_id: 670, item_name_en: "ارز ابيض بكبد الفراخ", item_name_ar: "ارز ابيض بكبد الفراخ", total_sold: 2, total_sales: 100, rank: 7 },
            { item_id: 113, item_name_en: "طعمية", item_name_ar: "طعمية", total_sold: 2, total_sales: 20, rank: 8 },
            { item_id: 29, item_name_en: "رز صياديه جمبري", item_name_ar: "رز صياديه جمبري", total_sold: 2, total_sales: 150, rank: 9 },
            { item_id: 35, item_name_en: "سباجيتي بزيت الزيتون", item_name_ar: "سباجيتي بزيت الزيتون", total_sold: 2, total_sales: 90, rank: 10 },
        ],
        total_count: 30,
        limit: 10,
    };
    const [draftFilters, setDraftFilters] = useState({
        dateFrom: "",
        dateTo: "",
        restaurantId: "",
        areaId: "",
        branchId: "",
    });

    // أول مرة: null => الصفحة لسه مش جابت داتا
    const [appliedFilters, setAppliedFilters] = useState(null);
    const [currentPage, setCurrentPage] = useState(0);

    const limit = apiResponse?.limit ?? 10;

    const allItems = appliedFilters === null ? [] : (apiResponse?.items ?? []);
    const hasApplied = appliedFilters !== null;
    const pageCount = Math.max(1, Math.ceil(allItems.length / limit));

    const currentItems = useMemo(() => {
        const start = currentPage * limit;
        return allItems.slice(start, start + limit);
    }, [allItems, currentPage, limit]);

    console.log('currentItems', currentItems);
    const columns = useMemo(
        () => [
            {
                key: "item_name",
                label: "Item name",
                render: (row) => row.item_name_ar || row.item_name_en || "-",
            },
            {
                key: "count_ordered",
                label: "Count ordered",
                center: true,
                render: (row) => row.total_sold ?? 0,
            },
            {
                key: "total_sales",
                label: "Total sales",
                center: true,
                render: (row) => row.total_sales ?? 0,
            },
            {
                key: "item_rank",
                label: "Item rank",
                center: true,
                render: (row) => row.rank ?? "-",
            },
        ],
        []
    );
    const visibleColumns = useMemo(
        () => ({
            item_name: true,
            count_ordered: true,
            total_sales: true,
            item_rank: true,
        }),
        []
    );
    
    const isDirty = useMemo(() => {
        // أول مرة: Apply يبقى شغال عشان يجيب "بدون فلتر"
        if (appliedFilters === null) return true;
        return !areFiltersEqual(draftFilters, appliedFilters);
    }, [draftFilters, appliedFilters]);

    const handleApply = () => {
        const next = normalizeFilters(draftFilters);
        setAppliedFilters(next);
        setCurrentPage(0);

        // مؤقت: بدل الفيتش
        console.log("APPLY filters =>", next);
    };

    const handleReset = () => {
        const empty = {
            dateFrom: "",
            dateTo: "",
            restaurantId: "",
            areaId: "",
            branchId: "",
        };
        setDraftFilters(empty);
        setAppliedFilters(null);
        setCurrentPage(0);

        console.log("RESET => no data");
    };
    return (
        <>
            {/* <FilterRepots filters={filters} setFilters={setFilters} currentItems={currentItems} /> */}
            <FilterRepots
                filters={draftFilters}
                setFilters={setDraftFilters}
                currentItems={currentItems}
                onApply={handleApply}
                onReset={handleReset}
                applyDisabled={!isDirty}
                applyLabel={appliedFilters === null ? "Load" : "Apply"}
            />
            {hasApplied && (
                <>
                    <StatusHandler
                    // refetch
                    // isOnline={isOnline}
                    // isLoading={isLoading}
                    // error={error}
                    // isEmpty={currentItems.length === 0}
                    // emptyMessage={emptyMessage}
                    // loadingMessage={loadingMessage}
                    // errorMessage={errorMessage}
                    >

                        <TableCard columns={columns} visibleColumns={visibleColumns} currentItems={currentItems} />

                    </StatusHandler>
                    <PaginationAllItems
                        currentItems={currentItems}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        pageCount={pageCount}
                    // isLoading={isLoadingComplaintsData}
                    />
                </>
            )}

        </>
    )
}

export default BestSellingItems
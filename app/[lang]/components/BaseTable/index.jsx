import StatusHandler from '@/lib/StatusHandler'
import React from 'react'
import VisibleColumnsSelector from '../VisibleColumnsSelector';
import PaginationAllItems from '../Pagination';
import TableCard from "./table"
import AddNavigationButton from './addNavigationButton';
function BaseTable({
    columns = [],
    visibleColumns = {},
    currentItems,
    isLoading = false,
    error = false,
    isOnline = true,
    setVisibleColumns,
    emptyMessage,
    loadingMessage = "Loading...",
    errorMessage = "Something went wrong",
    currentPage,
    setCurrentPage,
    pageCount,
    setOpen,
    label, api
}) {
    return (
        <>
            <div className="flex  gap-4 justify-end items-center my-2">
                <VisibleColumnsSelector
                    visibleColumns={visibleColumns}
                    setVisibleColumns={setVisibleColumns}
                    excluded={["id"]}
                    isLoading={isLoading}
                />
                <AddNavigationButton label={label} />
            </div>

            <div className="table-branch"></div>
            <StatusHandler
                refetch
                isOnline={isOnline}
                isLoading={isLoading}
                error={error}
                isEmpty={currentItems.length === 0}
                emptyMessage={emptyMessage}
                loadingMessage={loadingMessage}
                errorMessage={errorMessage}
            >
                <TableCard columns={columns} visibleColumns={visibleColumns} currentItems={currentItems} api={api} />

            </StatusHandler>
            <PaginationAllItems
                currentItems={currentItems}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                pageCount={pageCount}
            // isLoading={isLoadingComplaintsData}
            />
        </>
    )
}

export default BaseTable
"use client";

import { useState, useMemo, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import PaginationAllItems from "../../components/Pagination";
import TableCard from "../../components/BaseTable/table";
import StatusHandler from "@/lib/StatusHandler";
import { Card } from "@/components/ui/card";
import useTranslate from "@/hooks/useTranslate";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
import { MOCK_ADMINS, ROLE_LABELS, ROLE_COLORS, ROLE_OPTIONS } from "./components/mockadmins";
import BulkActionsBar from "./components/bulkActionsBar";
import toast from "react-hot-toast";
import { Edit, Trash2, Power, PowerOff, Eye } from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import useVisibleColumns from "@/hooks/useVisibleColumns";
import TaskHeader from "../menus/task-header";
import { Switch } from "@/components/ui/switch";
import { FiTrash2, FiEdit } from "react-icons/fi";
import Link from "next/link";
// import { deleteItem, changeItemStatus } from "../sections/apisSection";

export default function AdminsPage() {
    const { lang } = useParams();
    const router = useRouter();
    const { trans } = useTranslate(lang);
    const { token, apiBaseUrl } = useAuth();
    const isOnline = useOnlineStatus();
    const [admins, setAdmins] = useState(MOCK_ADMINS);
    const [selectedRows, setSelectedRows] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortOption, setSortOption] = useState("");
    const [filterOption, setFilterOption] = useState([]);
    const [pageSize, setPageSize] = useState("10");
    const [roleFilter, setRoleFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(0);

    useEffect(() => {
        setCurrentPage(0);
    }, [searchTerm, filterOption, sortOption, pageSize]);

    useEffect(() => {
        setSelectedRows([]);
    }, [searchTerm, filterOption, sortOption]);


    const filteredAdmins = useMemo(() => {
        let result = [...admins];
        const hasAll = filterOption.includes("all");

        // Search
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            result = result.filter(
                (admin) =>
                    admin.name.toLowerCase().includes(term) ||
                    admin.email.toLowerCase().includes(term)
            );
        }

        // Filter (status)
        if (!hasAll && filterOption.includes("active")) {
            result = result.filter((admin) => admin.status === 1);
        }

        if (!hasAll && filterOption.includes("inactive")) {
            result = result.filter((admin) => admin.status === 0);
        }
        // Sort
        if (sortOption === "alphabetical") {
            result.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortOption === "recent") {
            result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        } else if (sortOption === "old") {
            result.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
        }
        if (roleFilter !== "all") {
            result = result.filter((admin) => admin.role === roleFilter);
        }
        return result;
    }, [admins, searchTerm, filterOption, sortOption]);

    // ─── Pagination ───
    const itemsPerPage = pageSize === "all" ? filteredAdmins.length : parseInt(pageSize);
    const pageCount = Math.max(1, Math.ceil(filteredAdmins.length / itemsPerPage));
    const paginatedAdmins = useMemo(() => {
        const start = currentPage * itemsPerPage;
        return filteredAdmins.slice(start, start + itemsPerPage);
    }, [filteredAdmins, currentPage, itemsPerPage]);

    // ─── Selection ───
    const toggleSelectRow = (id) => {
        setSelectedRows((prev) =>
            prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
        );
    };

    // ─── Bulk Actions ───
    const handleBulkDelete = () => {
        if (!confirm(`Delete ${selectedRows.length} admins?`)) return;
        setAdmins((prev) => prev.filter((a) => !selectedRows.includes(a.id)));
        setSelectedRows([]);
        toast.success("Selected admins deleted");
    };

    const handleBulkSuspend = () => {
        setAdmins((prev) =>
            prev.map((a) => (selectedRows.includes(a.id) ? { ...a, status: 0 } : a))
        );
        setSelectedRows([]);
        toast.success("Selected admins suspended");
    };

    // ─── Row Actions ───
    const handleDelete = async (id) => {
        if (!confirm(trans?.delete_confirm || "Are you sure?")) return;
        // TODO: await deleteItem(apiBaseUrl, token, id, "admins");
        setAdmins((prev) => prev.filter((a) => a.id !== id));
        setSelectedRows((prev) => prev.filter((rowId) => rowId !== id));
        toast.success(trans?.deleted || "Deleted successfully");
    };

    const handleStatusToggle = async (id, checked) => {
        const newStatus = checked ? 1 : 0;

        setAdmins((prev) =>
            prev.map((admin) =>
                admin.id === id ? { ...admin, status: newStatus } : admin
            )
        );

        toast.success(newStatus === 1 ? "Admin activated" : "Admin inactive");
    };

    const handleSuspendedToggle = async (id, checked) => {
        setAdmins((prev) =>
            prev.map((admin) =>
                admin.id === id ? { ...admin, suspended: checked } : admin
            )
        );

        toast.success(checked ? "Admin suspended" : "Admin unsuspended");
    };
    // ─── Columns ───
const defaultColumns = useMemo(
    () => ({
        select: true,
        name: true,
        email: true,
        mobile: true,
        email_confirm: true,
        mobile_confirm: true,
        pin_code: true,
        role: true,
        status: true,
        suspended: true,
        created_at: true,
        actions: true,
    }),
    []
);

    const { visibleColumns } = useVisibleColumns("admins-col", defaultColumns);

    const columns = useMemo(
        () => [
            // {
            //     key: "select",
            //     label: "",
            //     center: true,
            //     render: (row) => (
            //         <input
            //             type="checkbox"
            //             checked={selectedRows.includes(row.id)}
            //             onChange={() => toggleSelectRow(row.id)}
            //             className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            //         />
            //     ),
            // },
            {
                key: "name",
                label: trans?.name || "Name",
                render: (row) => (
                    <span className="font-medium">
                        {row.name}
                    </span>
                ),
            },
            {
                key: "email",
                label: trans?.email || "Email",
                render: (row) => (
                    <span>{row.email}</span>
                ),
            },
            {
                key: "role",
                label: trans?.role || "Role",
                render: (row) => (
                    <span>
                        {row.role}
                    </span>
                ),
            },
            {
                key: "status",
                label: trans?.status || "Status",
                center: true,
                render: (row) => (
                    <div className="flex  gap-2">
                        <Switch
                            checked={row.status === 1}
                            onCheckedChange={(checked) => handleStatusToggle(row.id, checked)}
                            color="success"
                            size="md"
                        />
                        {/* <span className="text-xs">
                            {row.status === 1
                                ? trans?.active || "Active"
                                : trans?.inactive || "Inactive"}
                        </span> */}
                    </div>
                ),
            },
            {
                key: "suspended",
                label: trans?.suspended || "Suspended",
                center: true,
                render: (row) => (
                    <div className="flex  gap-2">
                        <Switch
                            checked={!!row.suspended}
                            onCheckedChange={(checked) => handleSuspendedToggle(row.id, checked)}
                            color="destructive"
                            size="md"
                        />
                        {/* <span className="text-xs">
                            {row.suspended ? "Suspended" : "Not Suspended"}
                        </span> */}
                    </div>
                ),
            },
            {
                key: "mobile",
                label: "Mobile",
                render: (row) => <span>{row.mobile}</span>,
            },

            {
                key: "email_confirm",
                label: "Email Confirm",
                render: (row) => (
                    <span>
                        {row.email_confirm ? "True" : "False"}
                    </span>
                ),
            },

            {
                key: "mobile_confirm",
                label: "Mobile Confirm",
                render: (row) => (
                    <span>
                        {row.mobile_confirm ? "True" : "False"}
                    </span>
                ),
            },

            {
                key: "pin_code",
                label: "Pin Code",
                render: (row) => (
                    <span>{row.pin_code}</span>
                ),
            },
            {
                key: "actions",
                label: trans?.actions || "Actions",
                center: true,
                render: (row) => (
                    <div className="flex justify-end gap-2">
                        <Link
                            href={`/${lang}/dashboard/admin/${row.id}/view`}
                            className="p-1.5 text-blue-600 hover:text-blue-200 rounded-lg transition-colors inline-flex"
                            title={trans?.view || "View"}
                        >
                            <FiEdit size={16} />
                        </Link>
                        <button
                            onClick={() => handleDelete(row.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title={trans?.delete || "Delete"}
                        >
                            <FiTrash2 size={16} />
                        </button>
                    </div>
                ),
            },
        ],
        [selectedRows, trans, lang, router]
    );

    const isEmpty = paginatedAdmins.length === 0;
    const isLoading = false;
    const error = null;
    const itemsCount = filteredAdmins.length;

    return (
        <>
            <Card className="pt-2">

                <TaskHeader
                    onSearch={(term) => setSearchTerm(term)}
                    onSort={(option) => setSortOption(option)}
                    onFilterChange={(option) => setFilterOption(option)}
                    onPageSizeChange={(value) => setPageSize(value)}
                    pageSize={pageSize}
                    pageType="admins"
                    pageTypeLabel="Admins"
                    createButtonText={trans?.button?.admin || "Add Admin"}
                    createTargetName="Admin"
                    createTargetPath="admin"
                    filters={[
                        { value: "active", label: trans?.active || "Active" },
                        { value: "inactive", label: trans?.inactive || "Inactive" },
                        { value: "all", label: trans?.all || "All" },
                    ]}
                    extraFilters={[
                        {
                            key: "roles",
                            value: roleFilter,
                            onChange: setRoleFilter,
                            placeholder: "Roles",
                            options: ROLE_OPTIONS,
                        },
                    ]}
                    allowedPageSizes={["all", 8, 15, 30, 60]}
                    trans={trans}
                    arrange={false}
                    isLoading={isLoading}
                    itemsCount={itemsCount}
                    isSettingLoading={false}
                />

                {selectedRows.length > 0 && (
                    <BulkActionsBar
                        selectedCount={selectedRows.length}
                        onDelete={handleBulkDelete}
                        onSuspend={handleBulkSuspend}
                        onClear={() => setSelectedRows([])}
                        trans={trans}
                    />
                )}

                <StatusHandler
                    isOnline={isOnline}
                    isLoading={isLoading}
                    error={error}
                    isEmpty={isEmpty}
                    emptyMessage={trans?.no_admins || "No admins found"}
                    loadingMessage={trans?.loading_admins || "Loading admins..."}
                    errorMessage={trans?.error_admins || "Error loading admins"}
                >
                    <div className="px-2 ">
                        <TableCard
                            columns={columns}
                            visibleColumns={visibleColumns}
                            currentItems={paginatedAdmins}
                            isFetching={false}
                        />

                        {filteredAdmins.length > 0 && (
                            <p className="text-sm text-left px-2 py-1">
                                Showing {currentPage * itemsPerPage + 1} to{" "}
                                {Math.min((currentPage + 1) * itemsPerPage, filteredAdmins.length)} of{" "}
                                {filteredAdmins.length} results
                            </p>
                        )}
                    </div>
                    <PaginationAllItems
                        currentItems={paginatedAdmins}
                        currentPage={currentPage}
                        setCurrentPage={setCurrentPage}
                        pageCount={pageCount}
                        isLoading={isLoading}
                        showFirstLast={true}
                    />
                </StatusHandler>
            </Card>
        </>
    );
}
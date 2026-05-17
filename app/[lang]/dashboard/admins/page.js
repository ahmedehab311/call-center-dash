"use client";

import { useState, useMemo,useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import PaginationAllItems from "../../components/Pagination";
import TableCard from "../../components/BaseTable/table";
import StatusHandler from "@/lib/StatusHandler";
import { Card } from "@/components/ui/card";
import useTranslate from "@/hooks/useTranslate";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
import { MOCK_ADMINS, ROLE_LABELS, ROLE_COLORS } from "./components/mockadmins";
import AdminsFilterBar from "./components/AdminsFilterBar";
import BulkActionsBar from "./components/bulkActionsBar";
import toast from "react-hot-toast";
import { Edit, Trash2, Power, PowerOff, Eye } from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import useVisibleColumns from "@/hooks/useVisibleColumns";
import TaskHeader from "../menus/task-header";
// import { deleteItem, changeItemStatus } from "../sections/apisSection";

// export default function AdminsPage() {
//     const { lang } = useParams();
//     const router = useRouter();
//     const { trans } = useTranslate(lang);
//     const { token, apiBaseUrl } = useAuth();
//     const isOnline = useOnlineStatus();

//     const [admins, setAdmins] = useState(MOCK_ADMINS);
//     const [selectedRows, setSelectedRows] = useState([]);
//     const [searchQuery, setSearchQuery] = useState("");
//     const [roleFilter, setRoleFilter] = useState("");
//     const [currentPage, setCurrentPage] = useState(0);
//     const [itemsPerPage, setItemsPerPage] = useState(10);

//     const filteredAdmins = useMemo(() => {
//         return admins.filter((admin) => {
//             const matchesSearch =
//                 admin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
//                 admin.email.toLowerCase().includes(searchQuery.toLowerCase());
//             const matchesRole = roleFilter ? admin.role === roleFilter : true;
//             return matchesSearch && matchesRole;
//         });
//     }, [admins, searchQuery, roleFilter]);

//     // ─── Pagination ───
//     const pageCount = Math.max(1, Math.ceil(filteredAdmins.length / itemsPerPage));
//     const paginatedAdmins = useMemo(() => {
//         const start = currentPage * itemsPerPage;
//         return filteredAdmins.slice(start, start + itemsPerPage);
//     }, [filteredAdmins, currentPage, itemsPerPage]);

//     // ─── Selection ───
//     const toggleSelectRow = (id) => {
//         setSelectedRows((prev) =>
//             prev.includes(id) ? prev.filter((rowId) => rowId !== id) : [...prev, id]
//         );
//     };

//     const handleBulkDelete = () => {
//         if (!confirm(`Delete ${selectedRows.length} admins?`)) return;
//         setAdmins((prev) => prev.filter((a) => !selectedRows.includes(a.id)));
//         setSelectedRows([]);
//         toast.success("Selected admins deleted");
//     };

//     const handleBulkSuspend = () => {
//         setAdmins((prev) =>
//             prev.map((a) => (selectedRows.includes(a.id) ? { ...a, status: 0 } : a))
//         );
//         setSelectedRows([]);
//         toast.success("Selected admins suspended");
//     };

//     const handleDelete = async (id) => {
//         if (!confirm(trans?.delete_confirm || "Are you sure?")) return;
//         // TODO: await deleteItem(apiBaseUrl, token, id, "admins");
//         setAdmins((prev) => prev.filter((a) => a.id !== id));
//         setSelectedRows((prev) => prev.filter((rowId) => rowId !== id));
//         toast.success(trans?.deleted || "Deleted successfully");
//     };

//     const handleStatusToggle = async (id, currentStatus) => {
//         const newStatus = currentStatus === 1 ? 0 : 1;
//         // TODO: await changeItemStatus(apiBaseUrl, token, id, "admins");
//         setAdmins((prev) =>
//             prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
//         );
//         toast.success(newStatus === 1 ? "Admin activated" : "Admin suspended");
//     };

//     const handleItemsPerPageChange = (value) => {
//         setCurrentPage(0);
//         setItemsPerPage(value);
//     };

//     const defaultColumns = useMemo(
//         () => ({
//             select: true,
//             name: true,
//             email: true,
//             role: true,
//             status: true,
//             created_at: true,
//             actions: true,
//         }),
//         []
//     );

//     const { visibleColumns } = useVisibleColumns("admins-col", defaultColumns);

//     const columns = useMemo(
//         () => [
//             {
//                 key: "select",
//                 label: "",
//                 center: true,
//                 render: (row) => (
//                     <input
//                         type="checkbox"
//                         checked={selectedRows.includes(row.id)}
//                         onChange={() => toggleSelectRow(row.id)}
//                         className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
//                     />
//                 ),
//             },
//             {
//                 key: "name",
//                 label: trans?.name || "Name",
//                 render: (row) => (
//                     <span className="font-medium">
//                         {row.name}
//                     </span>
//                 ),
//             },
//             {
//                 key: "email",
//                 label: trans?.email || "Email",
//                 render: (row) => (
//                     <span >{row.email}</span>
//                 ),
//             },
//             {
//                 key: "role",
//                 label: trans?.role || "Role",
//                 render: (row) => (
//                     <span
//                         // className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${ROLE_COLORS[row.role]}`}
//                     >
//                         {row.role}
//                         {/* {ROLE_LABELS[row.role]} */}
//                     </span>
//                 ),
//             },
//             {
//                 key: "status",
//                 label: trans?.status || "Status",
//                 center: true,
//                 render: (row) => (
//                     <span
//                         className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${row.status === 1
//                             ? "bg-green-100 text-green-700 border-green-200"
//                             : "bg-red-100 text-red-700 border-red-200"
//                             }`}
//                     >
//                         {row.status === 1
//                             ? trans?.active || "Active"
//                             : trans?.suspended || "Suspended"}
//                     </span>
//                 ),
//             },
//             {
//                 key: "created_at",
//                 label: trans?.created_at || "Created",
//                 render: (row) => (
//                     <span >
//                         {new Date(row.created_at).toLocaleDateString()}
//                     </span>
//                 ),
//             },
//             {
//                 key: "actions",
//                 label: trans?.actions || "Actions",
//                 center: true,
//                 render: (row) => (
//                     <div className="flex justify-end gap-2">
//                         <button
//                             onClick={() =>
//                                 router.push(`/${lang}/dashboard/admins/${row.id}/view`)
//                             }
//                             className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
//                             title={trans?.view || "View"}
//                         >
//                             <Eye size={16} />
//                         </button>
//                         <button
//                             onClick={() => handleStatusToggle(row.id, row.status)}
//                             className={`p-1.5 rounded-lg transition-colors ${row.status === 1
//                                 ? "text-amber-600 hover:bg-amber-50"
//                                 : "text-green-600 hover:bg-green-50"
//                                 }`}
//                             title={row.status === 1 ? "Suspend" : "Activate"}
//                         >
//                             {row.status === 1 ? <PowerOff size={16} /> : <Power size={16} />}
//                         </button>
//                         <button
//                             onClick={() => handleDelete(row.id)}
//                             className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
//                             title={trans?.delete || "Delete"}
//                         >
//                             <Trash2 size={16} />
//                         </button>
//                     </div>
//                 ),
//             },
//         ],
//         [selectedRows, trans, lang, router]
//     );

//     const isEmpty = paginatedAdmins.length === 0;
//     const isLoading = false;
//     const error = null;
//     return (
//         <>
//             <div className="flex flex-col gap-2 mb-2">

//                 <AdminsFilterBar
//                     searchQuery={searchQuery}
//                     setSearchQuery={setSearchQuery}
//                     roleFilter={roleFilter}
//                     setRoleFilter={setRoleFilter}
//                     itemsPerPage={itemsPerPage}
//                     handleItemsPerPageChange={handleItemsPerPageChange}
//                     isLoading={isLoading}
//                     trans={trans}
//                 />

//                 {selectedRows.length > 0 && (
//                     <BulkActionsBar
//                         selectedCount={selectedRows.length}
//                         onDelete={handleBulkDelete}
//                         onSuspend={handleBulkSuspend}
//                         onClear={() => setSelectedRows([])}
//                         trans={trans}
//                     />
//                 )}
//             </div>

//             <Card className="px-2 pt-2">
//                 <StatusHandler
//                     isOnline={isOnline}
//                     isLoading={isLoading}
//                     error={error}
//                     isEmpty={isEmpty}
//                     emptyMessage={trans?.no_admins || "No admins found"}
//                     loadingMessage={trans?.loading_admins || "Loading admins..."}
//                     errorMessage={trans?.error_admins || "Error loading admins"}
//                 >
//                     <TableCard
//                         columns={columns}
//                         visibleColumns={visibleColumns}
//                         currentItems={paginatedAdmins}
//                         isFetching={false}
//                     />

//                     {filteredAdmins.length > 0 && (
//                         <p className="text-sm text-left px-2 py-1">
//                             Showing {currentPage * itemsPerPage + 1} to{" "}
//                             {Math.min((currentPage + 1) * itemsPerPage, filteredAdmins.length)} of{" "}
//                             {filteredAdmins.length} results
//                         </p>
//                     )}

//                     <PaginationAllItems
//                         currentItems={paginatedAdmins}
//                         currentPage={currentPage}
//                         setCurrentPage={setCurrentPage}
//                         pageCount={pageCount}
//                         isLoading={isLoading}
//                         showFirstLast={true}
//                     />
//                 </StatusHandler>
//             </Card>
//         </>
//     );
// }

export default function AdminsPage() {
    const { lang } = useParams();
    const router = useRouter();
    const { trans } = useTranslate(lang);
    const { token, apiBaseUrl } = useAuth();
    const isOnline = useOnlineStatus();

    const [admins, setAdmins] = useState(MOCK_ADMINS);
    const [selectedRows, setSelectedRows] = useState([]);

    // ─── TaskHeader States ───
    const [searchTerm, setSearchTerm] = useState("");
    const [sortOption, setSortOption] = useState("");
    const [filterOption, setFilterOption] = useState("");
    const [pageSize, setPageSize] = useState("10");
    const [currentPage, setCurrentPage] = useState(0);

    // Reset page + selection when filters change
    useEffect(() => {
        setCurrentPage(0);
    }, [searchTerm, filterOption, sortOption, pageSize]);

    useEffect(() => {
        setSelectedRows([]);
    }, [searchTerm, filterOption, sortOption]);

    // ─── Filtering & Sorting ───
    const filteredAdmins = useMemo(() => {
        let result = [...admins];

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
        if (filterOption === "active") {
            result = result.filter((admin) => admin.status === 1);
        } else if (filterOption === "inactive") {
            result = result.filter((admin) => admin.status === 0);
        }

        // Sort
        if (sortOption === "name_asc") {
            result.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sortOption === "name_desc") {
            result.sort((a, b) => b.name.localeCompare(a.name));
        } else if (sortOption === "created_newest") {
            result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        } else if (sortOption === "created_oldest") {
            result.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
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

    const handleStatusToggle = async (id, currentStatus) => {
        const newStatus = currentStatus === 1 ? 0 : 1;
        // TODO: await changeItemStatus(apiBaseUrl, token, id, "admins");
        setAdmins((prev) =>
            prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
        );
        toast.success(newStatus === 1 ? "Admin activated" : "Admin suspended");
    };

    // ─── Columns ───
    const defaultColumns = useMemo(
        () => ({
            select: true,
            name: true,
            email: true,
            role: true,
            status: true,
            created_at: true,
            actions: true,
        }),
        []
    );

    const { visibleColumns } = useVisibleColumns("admins-col", defaultColumns);

    const columns = useMemo(
        () => [
            {
                key: "select",
                label: "",
                center: true,
                render: (row) => (
                    <input
                        type="checkbox"
                        checked={selectedRows.includes(row.id)}
                        onChange={() => toggleSelectRow(row.id)}
                        className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                ),
            },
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
                    <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${row.status === 1
                                ? "bg-green-100 text-green-700 border-green-200"
                                : "bg-red-100 text-red-700 border-red-200"
                            }`}
                    >
                        {row.status === 1
                            ? trans?.active || "Active"
                            : trans?.suspended || "Suspended"}
                    </span>
                ),
            },
            {
                key: "created_at",
                label: trans?.created_at || "Created",
                render: (row) => (
                    <span>
                        {new Date(row.created_at).toLocaleDateString()}
                    </span>
                ),
            },
            {
                key: "actions",
                label: trans?.actions || "Actions",
                center: true,
                render: (row) => (
                    <div className="flex justify-end gap-2">
                        <button
                            onClick={() =>
                                router.push(`/${lang}/dashboard/admins/${row.id}/view`)
                            }
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title={trans?.view || "View"}
                        >
                            <Eye size={16} />
                        </button>
                        <button
                            onClick={() => handleStatusToggle(row.id, row.status)}
                            className={`p-1.5 rounded-lg transition-colors ${row.status === 1
                                    ? "text-amber-600 hover:bg-amber-50"
                                    : "text-green-600 hover:bg-green-50"
                                }`}
                            title={row.status === 1 ? "Suspend" : "Activate"}
                        >
                            {row.status === 1 ? <PowerOff size={16} /> : <Power size={16} />}
                        </button>
                        <button
                            onClick={() => handleDelete(row.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title={trans?.delete || "Delete"}
                        >
                            <Trash2 size={16} />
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
            <div className="flex flex-col gap-2 mb-2">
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
                    createTargetPath="create-admin"
                    filters={[
                        { value: "active", label: trans?.active || "Active" },
                        { value: "inactive", label: trans?.inactive || "Inactive" },
                        { value: "all", label: trans?.all || "All" },
                    ]}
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
            </div>

            <Card className="px-2 pt-2">
                <StatusHandler
                    isOnline={isOnline}
                    isLoading={isLoading}
                    error={error}
                    isEmpty={isEmpty}
                    emptyMessage={trans?.no_admins || "No admins found"}
                    loadingMessage={trans?.loading_admins || "Loading admins..."}
                    errorMessage={trans?.error_admins || "Error loading admins"}
                >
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
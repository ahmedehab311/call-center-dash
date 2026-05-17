"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Card from "@/components/ui/card-snippet";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { adminEditSchema } from "../../adminSchema";
import { MOCK_ADMINS, ROLE_OPTIONS, ROLE_LABELS } from "../../../admins/components/mockadmins";
import useTranslate from "@/hooks/useTranslate";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
import toast from "react-hot-toast";
import { ArrowLeft, Save, Power, PowerOff, Trash2, KeyRound, Eye, EyeOff } from "lucide-react";

// TODO: Replace with real API when backend is ready
// import { deleteItem, changeItemStatus } from "../../../sections/apisSection";
// import { useOneSectionById } from "../../../sections/apisSection";
// import useUpdateResource from "@/hooks/useUpdateResource";

export default function AdminViewPage() {
    const { lang, id } = useParams();
    const router = useRouter();
    const { trans } = useTranslate(lang);
    const { token, apiBaseUrl } = useAuth();
    const { subdomain } = useSubdomin();

    const [admin, setAdmin] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [showResetPassword, setShowResetPassword] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
        reset,
        setValue,
        watch,
    } = useForm({
        resolver: zodResolver(adminEditSchema),
    });

    // Load admin (mock)
    useEffect(() => {
        // TODO: Replace with useOneSectionById(token, apiBaseUrl, "admins", id)
        const found = MOCK_ADMINS.find((a) => a.id === Number(id));
        if (found) {
            setAdmin(found);
            reset({
                name: found.name,
                email: found.email,
                role: found.role,
                status: found.status,
            });
        } else {
            toast.error(trans?.not_found || "Admin not found");
            router.push(`/${lang}/dashboard/admins`);
        }
    }, [id, reset, router, lang, trans]);

    const watchedStatus = watch("status");

    const handleUpdate = (data) => {
        // TODO: Replace with useUpdateResource hook
        setAdmin((prev) => ({ ...prev, ...data }));
        setIsEditing(false);
        toast.success(trans?.updated || "Admin updated successfully");
    };

    const handleDelete = async () => {
        if (!confirm(trans?.delete_confirm || "Are you sure you want to delete this admin?")) return;

        // TODO: await deleteItem(apiBaseUrl, token, id, "admins");
        toast.success(trans?.deleted || "Admin deleted");
        router.push(`/${lang}/dashboard/admins`);
    };

    const handleStatusToggle = async () => {
        const newStatus = admin.status === 1 ? 0 : 1;

        // TODO: await changeItemStatus(apiBaseUrl, token, id, "admins");
        setAdmin((prev) => ({ ...prev, status: newStatus }));
        setValue("status", newStatus);
        toast.success(newStatus === 1 ? "Admin activated" : "Admin suspended");
    };

    const handleResetPassword = () => {
        if (!newPassword || newPassword.length < 8) {
            toast.error(trans?.password_short || "Password must be at least 8 characters");
            return;
        }

        // TODO: Call /api/reset-admin-password
        console.log("Reset password for admin", id, "→", newPassword);
        toast.success(trans?.password_reset || "Password reset successfully");
        setNewPassword("");
        setShowResetPassword(false);
    };

    if (!admin) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-4xl">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => router.push(`/${lang}/dashboard/admins`)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                >
                    <ArrowLeft size={20} />
                </button>
                <div className="flex-1">
                    <h1 className="text-xl font-semibold">{admin.name}</h1>
                    <p className="text-sm text-gray-500">{admin.email}</p>
                </div>
                <button
                    onClick={() => setIsEditing((p) => !p)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isEditing
                        ? "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200"
                        : "bg-blue-600 text-white hover:bg-blue-700 shadow-sm"
                        }`}
                >
                    {isEditing ? (trans?.cancel || "Cancel") : (trans?.edit || "Edit")}
                </button>
            </div>

            {/* Edit Form */}
            <Card>
                <h3 className="text-lg font-semibold mb-5">{trans?.admin_info || "Admin Information"}</h3>
                <form onSubmit={handleSubmit(handleUpdate)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium mb-1.5">
                                {trans?.full_name || "Full Name"}
                            </label>
                            <input
                                {...register("name")}
                                disabled={!isEditing}
                                className="w-full px-3 py-2.5 border rounded-lg disabled:bg-gray-50 dark:disabled:bg-gray-800 dark:bg-gray-900 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            {errors.name && (
                                <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium mb-1.5">
                                {trans?.email || "Email Address"}
                            </label>
                            <input
                                {...register("email")}
                                type="email"
                                disabled={!isEditing}
                                className="w-full px-3 py-2.5 border rounded-lg disabled:bg-gray-50 dark:disabled:bg-gray-800 dark:bg-gray-900 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            {errors.email && (
                                <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
                            )}
                        </div>

                        {/* Role */}
                        <div>
                            <label className="block text-sm font-medium mb-1.5">
                                {trans?.role || "Role"}
                            </label>
                            <select
                                {...register("role")}
                                disabled={!isEditing}
                                className="w-full px-3 py-2.5 border rounded-lg disabled:bg-gray-50 dark:disabled:bg-gray-800 dark:bg-gray-900 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {ROLE_OPTIONS.map((role) => (
                                    <option key={role.value} value={role.value}>
                                        {role.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Status */}
                        <div>
                            <label className="block text-sm font-medium mb-1.5">
                                {trans?.status || "Status"}
                            </label>
                            <div className="flex items-center gap-3 px-3 py-2 border rounded-lg bg-gray-50 dark:bg-gray-800 dark:border-gray-700">
                                <span
                                    className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${admin.status === 1
                                        ? "bg-green-100 text-green-700 border-green-200"
                                        : "bg-red-100 text-red-700 border-red-200"
                                        }`}
                                >
                                    {admin.status === 1 ? (trans?.active || "Active") : (trans?.suspended || "Suspended")}
                                </span>
                                {isEditing && (
                                    <button
                                        type="button"
                                        onClick={handleStatusToggle}
                                        className="ml-auto text-sm text-blue-600 hover:text-blue-700 font-medium"
                                    >
                                        {admin.status === 1 ? (trans?.suspend || "Suspend") : (trans?.activate || "Activate")}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Save Button */}
                    {isEditing && (
                        <div className="flex gap-3 pt-2">
                            <button
                                type="submit"
                                className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium shadow-sm"
                            >
                                <Save size={16} />
                                {trans?.save_changes || "Save Changes"}
                            </button>
                        </div>
                    )}
                </form>
            </Card>

            {/* Security / Reset Password */}
            <Card>
                <h3 className="text-lg font-semibold mb-5 flex items-center gap-2">
                    <KeyRound size={18} />
                    {trans?.security || "Security"}
                </h3>
                <div className="max-w-md">
                    {!showResetPassword ? (
                        <button
                            onClick={() => setShowResetPassword(true)}
                            className="flex items-center gap-2 px-4 py-2.5 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium"
                        >
                            <KeyRound size={16} />
                            {trans?.reset_password || "Reset Password"}
                        </button>
                    ) : (
                        <div className="space-y-3 p-4 border rounded-lg bg-gray-50 dark:bg-gray-800 dark:border-gray-700">
                            <label className="block text-sm font-medium">
                                {trans?.new_password || "New Password"}
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full px-3 py-2.5 border rounded-lg pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-900 dark:border-gray-700"
                                    placeholder="Enter new password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((p) => !p)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                            <div className="flex gap-2 pt-1">
                                <button
                                    onClick={handleResetPassword}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                                >
                                    {trans?.confirm || "Confirm Reset"}
                                </button>
                                <button
                                    onClick={() => {
                                        setShowResetPassword(false);
                                        setNewPassword("");
                                    }}
                                    className="px-4 py-2 border rounded-lg text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                >
                                    {trans?.cancel || "Cancel"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </Card>

            {/* Danger Zone */}
            <Card className="border-red-200 dark:border-red-900">
                <h3 className="text-lg font-semibold text-red-600 mb-4">
                    {trans?.danger_zone || "Danger Zone"}
                </h3>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {trans?.delete_admin || "Delete this admin"}
                        </p>
                        <p className="text-sm text-gray-500 mt-0.5">
                            {trans?.delete_admin_desc || "This action cannot be undone. The admin will be permanently removed."}
                        </p>
                    </div>
                    <button
                        onClick={handleDelete}
                        className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium shadow-sm"
                    >
                        <Trash2 size={16} />
                        {trans?.delete || "Delete Admin"}
                    </button>
                </div>
            </Card>
        </div>
    );
}
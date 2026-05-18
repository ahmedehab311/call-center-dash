"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Card } from "@/components/ui/card-sections";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import Select from "react-select";
import toast from "react-hot-toast";
import {  MOCK_ADMINS, ROLE_OPTIONS } from "../../../admins/components/mockadmins";
import { useThemeColor } from "@/hooks/useThemeColor";
import { selectStyles } from "@/lib/utils";
import { Edit, Eye, Save } from "lucide-react";

export default function ViewAndEditAdmin() {
    const { lang, id } = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const mode = searchParams.get("mode");
    const { theme, color } = useThemeColor();

    const admin = useMemo(
        () => MOCK_ADMINS.find((item) => String(item.id) === String(id)),
        [id]
    );

    const [isEditing, setIsEditing] = useState(mode === "edit");

    const [form, setForm] = useState({
        name: "",
        email: "",
        role: null,
        status: 1,
        suspended: false,
    });

    useEffect(() => {
        if (!admin) return;

        setForm({
            name: admin.name || "",
            email: admin.email || "",
            role: ROLE_OPTIONS.find((role) => role.value === admin.role) || null,
            status: admin.status ?? 1,
            suspended: admin.suspended ?? false,
        });
    }, [admin]);

    if (!admin) {
        return (
            <Card className="p-4 mt-3">
                <p>Admin not found</p>
            </Card>
        );
    }

    const handleChange = (key, value) => {
        setForm((prev) => ({
            ...prev,
            [key]: value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const payload = {
            name: form.name,
            email: form.email,
            role: form.role?.value,
            status: form.status,
            suspended: form.suspended,
        };

        console.log("Admin payload:", payload);

        toast.success("Admin updated successfully");

        router.push(`/${lang}/dashboard/admins`);
    };

    return (
        <Card className="gap-6 p-4 mt-3">
            <form onSubmit={handleSubmit}>
                <div className="flex items-center justify-between mb-5">
                    <div>
                        <h2 className="text-xl font-semibold">
                            {isEditing ? "Edit Admin" : "View Admin"}
                        </h2>
                        <p className="text-sm text-default-500">
                            {isEditing
                                ? "Update admin information"
                                : "Admin information preview"}
                        </p>
                    </div>

                    <Button
                        type="button"
                        onClick={() => setIsEditing((prev) => !prev)}
                        variant="outline"
                    >
                        {isEditing ? (
                            <>
                                <Eye className="w-4 h-4 mr-1" />
                                View
                            </>
                        ) : (
                            <>
                                <Edit className="w-4 h-4 mr-1" />
                                Edit
                            </>
                        )}
                    </Button>
                </div>

                <div className="w-full max-w-[600px] flex flex-col gap-4">
                    <div>
                        <label className="text-sm font-medium">Name</label>
                        <Input
                            value={form.name}
                            disabled={!isEditing}
                            onChange={(e) => handleChange("name", e.target.value)}
                            placeholder="Admin name"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium">Email</label>
                        <Input
                            type="email"
                            value={form.email}
                            disabled={!isEditing}
                            onChange={(e) => handleChange("email", e.target.value)}
                            placeholder="Admin email"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium">Role</label>
                        <Select
                            options={ROLE_OPTIONS}
                            value={form.role}
                            isDisabled={!isEditing}
                            onChange={(option) => handleChange("role", option)}
                            placeholder="Select role"
                            className="react-select"
                            classNamePrefix="select"
                            styles={selectStyles(theme, color)}
                        />
                    </div>

                    <div className="flex items-center gap-10">
                        <div className="flex items-center gap-3">
                            <Switch
                                checked={form.status === 1}
                                disabled={!isEditing}
                                color="success"
                                onCheckedChange={(checked) =>
                                    handleChange("status", checked ? 1 : 0)
                                }
                            />

                            <span className="text-sm">
                                {form.status === 1 ? "Active" : "Inactive"}
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <Switch
                                checked={!!form.suspended}
                                disabled={!isEditing}
                                color="destructive"
                                onCheckedChange={(checked) =>
                                    handleChange("suspended", checked)
                                }
                            />

                            <span className="text-sm">
                                {form.suspended ? "Suspended" : "Not Suspended"}
                            </span>
                        </div>
                    </div>

                    {isEditing && (
                        <Button type="submit" className="w-fit mt-2">
                            <Save className="w-4 h-4 mr-1" />
                            Save Admin
                        </Button>
                    )}
                </div>
            </form>
        </Card>
    );
}
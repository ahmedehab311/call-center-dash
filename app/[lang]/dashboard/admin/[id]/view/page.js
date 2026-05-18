"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Edit, Eye } from "lucide-react";

import Card from "@/components/ui/card-snippet";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { adminSchema } from "../../../(createResources)/create-admin/adminschema";
import { MOCK_ADMINS, ROLE_OPTIONS } from "../../../admins/components/mockadmins";

import {
    EditAndViewButton,
    NameFields,
    StatusFields,
    SubmitButton,
} from "@/app/[lang]/components/FormFields";

import TextInputField from "@/app/[lang]/components/FormFields/textInputField";
// import RoleSelectField from "../components/roleSelectField";

export default function ViewAndEditAdmin() {
    const { lang, id } = useParams();
    const router = useRouter();

    const [isEditing, setIsEditing] = useState(true);

    const admin = useMemo(
        () => MOCK_ADMINS.find((item) => String(item.id) === String(id)),
        [id]
    );

    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
        setValue,
        watch,
    } = useForm({
        resolver: zodResolver(adminSchema),
    });

    useEffect(() => {
        if (!admin) return;

        setValue("name", admin.name || "");
        setValue("email", admin.email || "");
        setValue("mobile", admin.mobile || "");
        setValue("pin_code", admin.pin_code || "");
        setValue("role", admin.role || "");
        setValue("status", admin.status ?? 1);
        setValue("suspended", admin.suspended ?? false);
        setValue("email_confirm", admin.email_confirm ?? false);
        setValue("mobile_confirm", admin.mobile_confirm ?? false);
    }, [admin, setValue]);

    const onEditChange = () => {
        setIsEditing((prev) => !prev);
    };

    const onSubmit = async (data) => {
        try {
            const payload = {
                ...data,
                id: admin.id,
            };

            console.log("Update admin payload:", payload);

            // TODO API update

            toast.success("Admin updated successfully");

            router.push(`/${lang}/dashboard/admins`);
        } catch (err) {
            toast.error("Something went wrong");
        }
    };

    if (!admin) {
        return (
            <Card className="gap-6 p-4 mt-3">
                <p>Admin not found</p>
            </Card>
        );
    }

    return (
        <Card className="gap-6 p-4 mt-3">
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="flex items-center justify-between">
                    <NameFields
                        register={register}
                        errors={errors}
                        labelEn="Name En"
                        labelAr="Name AR"
                        maxLength={20}
                        isEditing={isEditing}
                        created={false}
                    />

                    <EditAndViewButton
                        isEditing={isEditing}
                        onEditChange={onEditChange}
                    />
                </div>
                <div className="flex items-center w-[50%] ">
                    <TextInputField
                        register={register}
                        errors={errors}
                        name="email"
                        label="Email"
                        type="email"
                        placeholder="Admin email"
                        created={false}
                        isEditing={isEditing}
                    />

                    <TextInputField
                        register={register}
                        errors={errors}
                        name="mobile"
                        label="Mobile"
                        type="text"
                        placeholder="Admin mobile"
                        created={false}
                        isEditing={isEditing}
                    />
                </div>
                <div className="w-[50%] ">

                    <div className="flex items-center justify-between mb-2 gap-2">
                        <TextInputField
                            register={register}
                            errors={errors}
                            name="pin_code"
                            label="Pin Code"
                            type="text"
                            placeholder="Pin code"
                            created={false}
                            isEditing={isEditing}
                        />
                    </div>

                    {/* <RoleSelectField
            control={control}
            errors={errors}
            roleOptions={ROLE_OPTIONS}
            name="role"
            label="Role:"
            isEditing={isEditing}
          /> */}

                    <div className="flex items-center justify-between gap-2">
                        <StatusFields
                            control={control}
                            register={register}
                            name="status"
                            label="status"
                            isEditing={isEditing}
                        />
                        <StatusFields
                            control={control}
                            register={register}
                            name="suspended"
                            label="suspended"
                            isEditing={!isEditing}
                        />
                    </div>


                    <SubmitButton
                        label="Edit Admin"
                        isEditing={isEditing}
                    />
                </div>
            </form>
        </Card>
    );
}
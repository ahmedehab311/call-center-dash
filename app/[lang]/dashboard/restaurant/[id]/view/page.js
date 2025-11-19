"use client";
import { useEffect, useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import { Card } from "@/components/ui/CardSections";
import { selectStyles } from "@/lib/utils";
import { menuSchema } from "../../../create-menu/menuSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useThemeColor } from "@/hooks/useThemeColor";
import useRestaurantFetch from "../../../[orderType]/apICallCenter/hooksFetch/useRestaurantFetch";
import {
    NameFields,
    DescriptionFields,
    RestaurantField,
    StatusFields,
    DefaultStatusFields,
    ImageUploadField,
    SubmitButton,
    EditAndViewButton,
} from "@/app/[lang]/components/FormFields";
import { useParams } from "next/navigation";
import { BASE_URL } from "@/api/BaseUrl";
import { useOneSectionById } from "../../../sections/apisSection";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";
import { useAuth } from "@/provider/TokenContext";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useSession } from "@/provider/SessionContext";
import StatusHandler from "@/lib/StatusHandler";
export function ViewAndEditRestaurants() {
    const { id } = useParams();
    const { apiBaseUrl, subdomain } = useSubdomin();
    const { setBreadcrumbsList } = useBreadcrumbHistory();
    const { token } = useAuth();
    const isOnline = useOnlineStatus();
    const { handleInvalidToken } = useSession();
    const labelStatus = 'restaurant'
    const [wasOffline, setWasOffline] = useState(false);
    const {
        data: Restaurant,
        isLoading,
        error,
        refetch,
    } = useOneSectionById(token, apiBaseUrl, "restaurants", id);
    const fileInputRef = useRef(null);
    const [isEditing, setIsEditing] = useState(true);
    const [imagePreview, setImagePreview] = useState(null);

    useEffect(() => {
        if (error?.message === "Invalid token") {
            handleInvalidToken();
        }
    }, [error, handleInvalidToken]);
    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
        setValue,
        watch,
        ...rest
    } = useForm({
        resolver: zodResolver(menuSchema),
        defaultValues: {
            ...Restaurant,
        },
    });

    useEffect(() => {
        if (!isOnline) {
            setWasOffline(true);
        } else if (isOnline && wasOffline) {
            toast.success("Online now!");
            refetch();
            setWasOffline(false);
        }
    }, [isOnline, wasOffline]);
    useEffect(() => {
        if (Restaurant) {
            setValue("enName", Restaurant.name_en);
            setValue("arName", Restaurant.name_ar);
            setValue("enDesc", Restaurant.description_en);
            setValue("arDesc", Restaurant.description_ar);
            setValue("restaurant", Restaurant.restaurant_id);
            setValue("status", Restaurant.status ? 1 : 2);
            setValue("default", Restaurant.default ? 1 : 2);
            if (Restaurant.image) {
                setImagePreview(`${BASE_URL()}/${subdomain}/${Restaurant.image}`);
            }
        }
    }, [setValue, Restaurant, subdomain]);
    useEffect(() => {
        if (Restaurant?.name_en) {
            setBreadcrumbsList((prev) => {
                const updated = [...prev];
                const index = updated.findIndex(
                    (item) => item.path === `/en/dashboard/sizes/${id}/view`
                );

                // نضيف كلمة "View" مع الاسم في نفس اللابل
                const combinedLabel = `${Restaurant.name_en} View`;

                if (index !== -1) {
                    updated[index] = { ...updated[index], label: combinedLabel };
                } else {
                    updated.push({
                        label: combinedLabel,
                        path: `/en/dashboard/sizes/${id}/view`,
                    });
                }

                return updated;
            });
        }
    }, [Restaurant?.name_en, id]);
    const handleRemoveImage = () => {
        setImagePreview(null);
        setValue("image", null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };
    const onSubmit = (data) => {
        console.log(data);
    };
    const onEditChange = () => {
        setIsEditing((prev) => !prev);
    };
    return (
        <Card className="gap-6 p-4 mt-3 ">
            <StatusHandler
                isOnline={isOnline}
                isLoading={isLoading}
                error={error}
                isEmpty={!Restaurant || (typeof Restaurant === "object" && Object.keys(Restaurant).length === 0)}
                emptyMessage={`No ${labelStatus} details found`}
                loadingMessage={`Loading ${labelStatus} details`}
                errorMessage={`Error loading ${labelStatus} details`}
            >
                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="flex  items-center justify-between gap-5 ">
                      
                        <NameFields
                            register={register}
                            errors={errors}
                            labelEn="Name En"
                            labelAr="Name AR"
                            maxLength={20}
                            isEditing={isEditing}
                        /> 
                         <EditAndViewButton
                            label="edit"
                            isEditing={isEditing}
                            onEditChange={onEditChange}
                        />

                    </div>
                    <div className="flex items-center gap-2 my-3 ">
                        <StatusFields
                            control={control}
                            register={register}
                            name="status"
                            isEditing={isEditing}
                        />
                    </div>
                    <ImageUploadField
                        errors={errors}
                        control={control}
                        fileInputRef={fileInputRef}
                        handleRemoveImage={handleRemoveImage}
                        imagePreview={imagePreview}
                        setImagePreview={setImagePreview}
                        isEditing={isEditing}
                    />

                    <SubmitButton label="Edit Restaurant" isEditing={isEditing} />
                </form>
            </StatusHandler>
        </Card>

    );
}

export default ViewAndEditRestaurants;
"use client";
import { useRef, useState, useEffect } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import Card from "@/components/ui/card-snippet";
import { selectStyles } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    NameFields,
    StatusFields,
    ImageUploadField,
    SubmitButton,
    MenuItemId,
} from "../../components/FormFields";

import { useSections } from "../sections/apisSection";
import { useAuth } from "@/provider/TokenContext";
import { useThemeColor } from "@/hooks/useThemeColor";
import ItemForSizeSelect from "../../components/FormFields/ItemForSizeSelect";
import PriceField from "../../components/FormFields/PriceField";
import { sizeShcema } from "../size/sizeSchema";

export default function CreateSize() {
    const { apiBaseUrl } = useSubdomin();
    const { theme, color } = useThemeColor();
    const { token } = useAuth();
    const fileInputRef = useRef(null);
    const [imagePreview, setImagePreview] = useState(null);

    // GET PriceLists
    const {
        data: PriceLists,
        isLoadingPriceLists,
        errorPriceLists,
    } = useSections(token, apiBaseUrl, "price-lists");

    // GET Items
    const {
        data: Items,
        isLoadingItems,
        errorItems,
    } = useSections(token, apiBaseUrl, "items");

    const AllItemOptions =
        Array.isArray(Items) && Items.length > 0
            ? Items.map((item) => ({
                value: item.id,
                label: item.name_en,
            }))
            : [];

    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
        setValue,
    } = useForm({
        resolver: zodResolver(sizeShcema),
        defaultValues: {
            status: 1,
            item: null,
            prices: [],
        },
    });

    // Remove image
    const handleRemoveImage = () => {
        setImagePreview(null);
        setValue("image", null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };
    console.log("errors", errors);
    // Submit
    const onSubmit = (data) => {
        // convert selected item to ID
        if (data.item && data.item.value) {
            data.item = data.item.value;
        }

        // Clean empty fields
        const cleanedData = Object.fromEntries(
            Object.entries(data).filter(
                ([_, value]) => value !== null && value !== undefined && value !== ""
            )
        );

        console.log("Cleaned Create Size:", cleanedData);
    };

    return (
        <Card>
            <form onSubmit={handleSubmit(onSubmit)}>

                {/* Name En / AR */}
                <NameFields
                    register={register}
                    errors={errors}
                    labelEn="Name En"
                    labelAr="Name AR"
                    maxLength={20}
                />

                <ItemForSizeSelect
                    control={control}
                    AllItemOptions={AllItemOptions}
                    selectStyles={selectStyles(theme, color)}
                    register={register}
                    errors={errors}
                />
                <MenuItemId register={register} errors={errors} isEditing={isEditing} />
                {/* PRICE LISTS */}
                <PriceField
                    label="Price"
                    name="price"
                    PriceLists={PriceLists}
                    register={register}
                    errors={errors}
                    isEditing={false}
                    prices={[]}
                />

                {/* Status */}
                <div className="flex items-center gap-2">
                    <StatusFields control={control} register={register} name="status" />
                </div>

                {/* Image */}
                <ImageUploadField
                    errors={errors}
                    control={control}
                    fileInputRef={fileInputRef}
                    handleRemoveImage={handleRemoveImage}
                    imagePreview={imagePreview}
                    setImagePreview={setImagePreview}
                />

                <SubmitButton label="Add Size" isEditing={false} />
            </form>
        </Card>
    );
}

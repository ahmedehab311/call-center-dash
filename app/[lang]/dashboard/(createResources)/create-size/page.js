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
} from "../../../components/FormFields";
import { useSections } from "../../sections/apisSection";
import { useAuth } from "@/provider/TokenContext";
import { useThemeColor } from "@/hooks/useThemeColor";
import ItemForSizeSelect from "../../../components/FormFields/ItemForSizeSelect";
import PriceField from "../../../components/FormFields/PriceField";
import { sizeShcema } from "../../size/sizeSchema";
import InputType from "@/app/[lang]/components/FormFields/InputNumberType";
import useCreateResource from "@/hooks/useCreateResource";
import { buildLangObject } from "../buildLangObjectSubmitFun";
import { useParams } from "next/navigation";

export default function CreateSize() {
    const { lang } = useParams();
    const { apiBaseUrl } = useSubdomin();
    const { theme, color } = useThemeColor();
    const { token } = useAuth();
    const fileInputRef = useRef(null);
    const [imagePreview, setImagePreview] = useState(null);

    // GET PriceLists
    const {
        data: PriceLists,
        isLoading: isLoadingPriceLists,
        isError: errorPriceLists,
    } = useSections(token, apiBaseUrl, "price-lists");

    // GET Items
    const { data: Items, isLoading: isLoadingItems, isError: errorItems } = useSections(token, apiBaseUrl, "items");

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
        setValue, reset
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

    const { submit, loading } = useCreateResource({
        resource: "sizes",
        redirectTo: `/${lang}/dashboard/items`,
        reset: reset,
        transformPayload: (data) => {
            const ItemId = data.item_id?.value;
            const cleanedData = Object.fromEntries(
                Object.entries({
                    ...data,
                    ...(ItemId && { item_id: ItemId }),
                }).filter(([key, value]) =>
                    value !== null &&
                    value !== undefined &&
                    value !== '' &&
                    key !== 'image'
                )
            );
            const { enName, arName, ...rest } = cleanedData;
            const name = buildLangObject(enName, arName)
            return {
                ...rest,
                ...(name && { name }),
            };
        }
    })

    return (
        <Card>
            <form onSubmit={handleSubmit(submit)} className=" w-[50%]">

                {/* Name En / AR */}
                <NameFields
                    register={register}
                    errors={errors}
                    labelEn="Name En"
                    labelAr="Name AR"
                    maxLength={20}
                    created={true}
                />

                <ItemForSizeSelect
                    control={control}
                    AllItemOptions={AllItemOptions}
                    selectStyles={selectStyles(theme, color)}
                    register={register}
                    errors={errors}
                    isLoading={isLoadingItems}
                    errorSize={errorItems}
                />

                <InputType registerName="menu_item_id" register={register} errors={errors} label="menu item id" type="string" isEditing={false} />

                {/* PRICE LISTS */}

                {/* <PriceField
                    label="Price"
                    name="price"
                    PriceLists={PriceLists}
                    register={register}
                    errors={errors}
                    isEditing={false}
                    prices={[]}
                    isLoadingPriceLists={isLoadingPriceLists}
                    errorPriceLists={errorPriceLists}

                /> */}

                {/* Status */}
                <div className="flex items-center  gap-2">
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

                <SubmitButton label="Add Size" isEditing={false} loading={loading} />
            </form>
        </Card>
    );
}

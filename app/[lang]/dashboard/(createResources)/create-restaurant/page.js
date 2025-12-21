"use client";
import { useRef, useState } from "react";
import { useParams } from "next/navigation";
import Card from "@/components/ui/card-snippet";
import { restaurantSchema } from "./restaurantSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    NameFields,
    StatusFields,
    ImageUploadField,
    SubmitButton,
} from "../../../components/FormFields";
import useCreateResource from "@/hooks/useCreateResource";
import { buildLangObject } from "../buildLangObjectSubmitFun";
function CreateRestaurant() {
    const { lang } = useParams();
    const fileInputRef = useRef(null);
    const [imagePreview, setImagePreview] = useState(null);
    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
        setValue,
        watch,
        reset
    } = useForm({
        resolver: zodResolver(restaurantSchema),
        defaultValues: {
            status: 1,
        },
    });

    const handleRemoveImage = () => {
        setImagePreview(null);
        setValue("image", null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const { submit, loading } = useCreateResource({
        resource: "restaurants",
        redirectTo: `/${lang}/dashboard/restaurants`,
        reset: reset,
        transformPayload: (data) => {
            const cleanedData = Object.fromEntries(
                Object.entries(data).filter(([_, value]) =>
                    value !== null && value !== undefined && value !== ''
                )
            )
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
            <form onSubmit={handleSubmit(submit)} className=" w-[50%]" >
                <NameFields
                    register={register}
                    errors={errors}
                    labelEn="Name En"
                    labelAr="Name AR"
                    maxLength={20}
                    isEditing={false}
                    created={true}
                />
                <StatusFields control={control} register={register} name="status" label="status" />
                <ImageUploadField
                    errors={errors}
                    control={control}
                    fileInputRef={fileInputRef}
                    handleRemoveImage={handleRemoveImage}
                    imagePreview={imagePreview}
                    setImagePreview={setImagePreview}

                />

                <SubmitButton loading={loading} isEditing={false} />
            </form>
        </Card>
    );
}

export default CreateRestaurant;

"use client";
import { useRef, useState } from "react";
import Card from "@/components/ui/card-snippet";
import { restaurantSchema } from "./restaurantSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    NameFields,
    DescriptionFields,
    StatusFields,
    ImageUploadField,
    SubmitButton,
} from "../../components/FormFields";
import { createResource } from "../sections/apisSection";
import { useRouter } from "next/navigation";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useAuth } from "@/provider/TokenContext";
import toast from "react-hot-toast";
function CreateRestaurant({ params: { lang } }) {
    const fileInputRef = useRef(null);
    const router = useRouter();
    const { token } = useAuth();

    const { apiBaseUrl } = useSubdomin();
    const [imagePreview, setImagePreview] = useState(null);
    const [loadingCreateRes, setLoadingCreateRes] = useState(false);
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
    const onSubmit = async (data) => {
        setLoadingCreateRes(true)
        console.log(data);
        const cleanedData = Object.fromEntries(
            Object.entries(data).filter(([_, value]) =>
                value !== null && value !== undefined && value !== ''
            )
        )
        const {
            enName,
            arName,
            ...rest
        } = cleanedData;
        const payload = {
            ...rest,
            name: {
                en: enName,
                ar: arName,
            },
        };

        try {
            const res = await createResource(token, apiBaseUrl, "restaurants", payload);
            console.log("res", res);

            router.push(`/${lang}/dashboard/restaurants`);
            toast.success(`${res?.data?.messages[0]}` || "Added Successfully!");
            reset()
            console.log("cleanedData", cleanedData);
            console.log("payload", payload);

        } catch (err) {
            const message = err?.response?.data?.message || err?.message || "Something went wrong";

            toast.error(message);
        } finally {
            setLoadingCreateRes(false)
        }

    };
    return (
        <Card>
            <form onSubmit={handleSubmit(onSubmit)} >
                <div className="flex items-center">
                    <NameFields
                        register={register}
                        errors={errors}
                        labelEn="Name En"
                        labelAr="Name AR"
                        maxLength={20}

                    />
                </div>

                <div className="flex items-center gap-2">
                    <StatusFields control={control} register={register} name="status" />

                </div>
                <ImageUploadField
                    errors={errors}
                    control={control}
                    fileInputRef={fileInputRef}
                    handleRemoveImage={handleRemoveImage}
                    imagePreview={imagePreview}
                    setImagePreview={setImagePreview}

                />

                <SubmitButton loading={loadingCreateRes} isEditing={false} />
            </form>
        </Card>
    );
}

export default CreateRestaurant;

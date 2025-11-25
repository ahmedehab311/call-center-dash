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
function CreateRestaurant() {
    const fileInputRef = useRef(null);
    const [imagePreview, setImagePreview] = useState(null);
    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
        setValue,
        watch,
        ...rest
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
    const onSubmit = (data) => {
        console.log(data);

        const cleanedData = Object.fromEntries(
            Object.entries(data).filter(([_, value]) =>
                value !== null && value !== undefined && value !== ''
            )
        )
        console.log("cleanedData", cleanedData);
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
                {/* <div className="mt-3">
                    <DescriptionFields
                        register={register}
                        errors={errors}
                        labelEn="description En"
                        labelAr="description AR"
                    // maxLength={20}

                    />
                </div> */}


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

                <SubmitButton isEditing={false} />
            </form>
        </Card>
    );
}

export default CreateRestaurant;

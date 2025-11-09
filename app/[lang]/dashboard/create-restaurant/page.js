"use client";
import { useRef, useState } from "react";
import Card from "@/components/ui/card-snippet";
import { restaurantSchema } from "./restaurantSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    NameFields,
    DescriptionFields,
    RestaurantField,
    StatusFields,
    DefaultStatusFields,
    ImageUploadField,
    SubmitButton,
    EditAndViewButton,
} from "../../components/FormFields";
import { useThemeColor } from "@/hooks/useThemeColor";
function CreateRestaurant() {
    const { theme, color } = useThemeColor();
    // const { restaurantOptions } = useRestaurantFetch();
    const fileInputRef = useRef(null);
    const [trans, setTrans] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [isEditing, setIsEditing] = useState(null);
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
    };
    return (
        <Card>

            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="flex items-center">
                    <NameFields
                        register={register}
                        errors={errors}
                        labelEn="Name En"
                        labelAr="Name AR"
                        maxLength={20}

                    />
                </div>
                <DescriptionFields
                    register={register}
                    errors={errors}
                    labelEn="description En"
                    labelAr="description AR"
                // maxLength={20}

                />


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

                <SubmitButton />
            </form>
        </Card>
    );
}

export default CreateRestaurant;

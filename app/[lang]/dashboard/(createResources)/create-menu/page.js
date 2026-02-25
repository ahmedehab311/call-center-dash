"use client";
import { useEffect, useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import Card from "@/components/ui/card-snippet";
import { selectStyles } from "@/lib/utils";
import { menuSchema } from "./menuSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  NameFields,
  DescriptionFields,
  RestaurantField,
  StatusFields,
  ImageUploadField,
  SubmitButton,
} from "../../../components/FormFields";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useRestaurantFetch } from "../../[orderType]/apICallCenter/hooksFetch/useRestaurantFetch";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import { useAuth } from "@/provider/TokenContext";
import useCreateResource from "@/hooks/useCreateResource";
import { buildLangObject } from "../buildLangObjectSubmitFun";
function CreateMenu() {
  const { lang } = useParams();
  const { theme, color } = useThemeColor();
  const { restaurantOptions, isLoading, error } = useRestaurantFetch();
  const fileInputRef = useRef(null);
  const [imagePreview, setImagePreview] = useState(null);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    reset
  } = useForm({
    resolver: zodResolver(menuSchema),
    defaultValues: {
      restaurant_id: restaurantOptions?.length === 1 ? restaurantOptions[0] : null,
      status: 1,
      default: 1,
    },
  });

  useEffect(() => {
    if (restaurantOptions?.length === 1) {
      setValue("restaurant_id", restaurantOptions[0]);
    }
  }, [restaurantOptions, setValue]);

  const handleRemoveImage = () => {
    setImagePreview(null);
    setValue("image", null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const { submit, loading } = useCreateResource({
    resource: "menus",
    redirectTo: `/${lang}/dashboard/menus`,
    reset: reset,
    transformPayload: (data) => {
      const restaurantId = data.restaurant_id?.value;
      const cleanedData = Object.fromEntries(
        Object.entries({
          ...data,
          ...(restaurantId && { restaurant_id: restaurantId }),
        }).filter(([key, value]) =>
          value !== null &&
          value !== undefined &&
          value !== '' &&
          key !== 'image'
        )
      );
      const { enName, arName, enDesc, arDesc, ...rest } = cleanedData;
      const name = buildLangObject(enName, arName)
      const description = buildLangObject(enDesc, arDesc)
      return {
        ...rest,
        ...(name && { name }),
        ...(description && { description }),
      };
    }
  })
  return (
    <Card>
      <form onSubmit={handleSubmit(submit)} className=" w-[50%]">
        <NameFields
          register={register}
          errors={errors}
          labelEn="Name En"
          labelAr="Name AR"
          maxLength={20}
          created={true}
        />
        <DescriptionFields
          register={register}
          errors={errors}
          labelEn="description En"
          labelAr="description AR"
        // maxLength={20}
        />
        <RestaurantField
          restaurantOptions={restaurantOptions}
          isLoading={isLoading}
          error={error}
          selectStyles={selectStyles(theme, color)}
          control={control}
          register={register}
          errors={errors}

        />

        <div className="flex items-center justify-between gap-2">
          <StatusFields control={control} register={register} name="status" label="status" />
          <StatusFields control={control} register={register} name="default" label="default" />
        </div>
        <ImageUploadField
          errors={errors}
          control={control}
          fileInputRef={fileInputRef}
          handleRemoveImage={handleRemoveImage}
          imagePreview={imagePreview}
          setImagePreview={setImagePreview}
        />

        <SubmitButton label="Add menu" isEditing={false} loading={loading} />
      </form>
    </Card>
  );
}

export default CreateMenu;

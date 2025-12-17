"use client";
import { useEffect, useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import Card from "@/components/ui/card-snippet";
import makeAnimated from "react-select/animated";
import { selectStyles } from "@/lib/utils";
import { useTheme } from "next-themes";
import { menuSchema } from "./menuSchema";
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
} from "../../components/FormFields";
import { useThemeColor } from "@/hooks/useThemeColor";
import useRestaurantFetch from "../[orderType]/apICallCenter/hooksFetch/useRestaurantFetch";
import { createResource } from "../sections/apisSection";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useAuth } from "@/provider/TokenContext";
function CreateMenu() {
  const { lang } = useParams();
  const { theme, color } = useThemeColor();
  const router = useRouter();
  const { token } = useAuth();
  const { apiBaseUrl } = useSubdomin();
  const { restaurantOptions, isLoading, error } = useRestaurantFetch();
  const fileInputRef = useRef(null);
  const [trans, setTrans] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm({
    resolver: zodResolver(menuSchema),
    defaultValues: {
      restaurant_id: restaurantOptions?.length === 1 ? restaurantOptions[0] : null,
      status: 1,
      default: 1,
    },
  });
  console.log("errors", errors);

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
  const onSubmit = async (data) => {
    setLoadingCreate(true)
    console.log(data);
    if (data.restaurant_id && data.restaurant_id.value) {
      data.restaurant_id = data.restaurant_id.value;
    }

    const cleanedData = Object.fromEntries(
      Object.entries(data).filter(([_, value]) =>
        value !== null && value !== undefined && value !== ''
      )
    )
    console.log("cleanedData", cleanedData);
    const {
      enName,
      arName,
      enDesc, arDesc,
      ...rest
    } = cleanedData;
    const payload = {
      ...rest,
      name: {
        en: enName,
        ar: arName,
      },
      description: {
        en: enDesc,
        ar: arDesc,
      },
    };

    try {
      const res = await createResource(token, apiBaseUrl, "menus", payload);
      console.log("res", res);

      router.push(`/${lang}/dashboard/menus`);
      toast.success(`${res?.data?.messages[0]}` || "Added Successfully!");
      reset()
      console.log("cleanedData", cleanedData);
      console.log("payload", payload);

    } catch (err) {
      const message = err?.response?.data?.message || err?.message || "Something went wrong";

      toast.error(message);
    } finally {
      setLoadingCreate(false)
    }
  };
  return (
    <Card>
      <form onSubmit={handleSubmit(onSubmit)}>
        <NameFields
          register={register}
          errors={errors}
          labelEn="Name En"
          labelAr="Name AR"
          maxLength={20}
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

        <div className="flex items-center gap-2">
          <StatusFields control={control} register={register} name="status" label="status" />
          <StatusFields control={control} register={register} name="default" label="default" />
          {/* <DefaultStatusFields
            control={control}
            register={register}
            name="defaul" label="status" 
          /> */}
        </div>
        <ImageUploadField
          errors={errors}
          control={control}
          fileInputRef={fileInputRef}
          handleRemoveImage={handleRemoveImage}
          imagePreview={imagePreview}
          setImagePreview={setImagePreview}
        />

        <SubmitButton label="Add menu" isEditing={false} loading={loadingCreate} />
      </form>
    </Card>
  );
}

export default CreateMenu;

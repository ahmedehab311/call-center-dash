"use client";
import { useEffect, useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import { Card } from "@/components/ui/CardSections";
import { selectStyles } from "@/lib/utils";
import { menuSchema } from "../../../create-menu/menuSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useThemeColor } from "@/hooks/useThemeColor";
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
import { useParams, useRouter } from "next/navigation";
import { BASE_URL } from "@/api/BaseUrl";
import { updateResource, useOneSectionById, useSections } from "../../../sections/apisSection";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";
import { useAuth } from "@/provider/TokenContext";
import StatusHandler from "@/lib/StatusHandler";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import toast from "react-hot-toast";

function ViewAndEditMenu({ params: { lang } }) {
  const { menuId } = useParams();
  const { apiBaseUrl, subdomain } = useSubdomin();
  const router = useRouter();
  const { token } = useAuth();
  const isOnline = useOnlineStatus();
  const {
    data: Menu,
    isLoading,
    error,
    refetch,
  } = useOneSectionById(token, apiBaseUrl, "menus", menuId);

  const {
    data: Restaurant,
    isLoadingRestaurant,
    errorRestaurant,
    refetchRestaurant,
  } = useSections(token, apiBaseUrl, "restaurants");

  const { theme, color } = useThemeColor();
  const { setBreadcrumbsList } = useBreadcrumbHistory();
  const fileInputRef = useRef(null);
  const [isEditing, setIsEditing] = useState(true);
  const labelStatus = 'menu'
  const [imagePreview, setImagePreview] = useState(null);
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const restaurantOptions =
    Array.isArray(Restaurant) && Restaurant.length > 0
      ? Restaurant.map((res) => ({
        value: res.id,
        label: res.name_en,
      }))
      : [];
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    watch,
    rest
  } = useForm({
    resolver: zodResolver(menuSchema),
    defaultValues: {
      ...Menu,
    },
  });
  useEffect(() => {
    if (restaurantOptions?.length === 1) {
      setValue("restaurant_id", restaurantOptions[0]);
    }
  }, [restaurantOptions, setValue]);
  useEffect(() => {
    if (!Menu || restaurantOptions.length === 0) return;

    const selectedRestaurant = restaurantOptions.find(
      (r) => r.value === Menu.restaurant_id
    );

    setValue("restaurant_id", selectedRestaurant || null);
  }, [Menu, restaurantOptions, setValue]);

  useEffect(() => {
    if (Menu) {
      setValue("enName", Menu.name_en);
      setValue("arName", Menu.name_ar);
      setValue("enDesc", Menu.description_en);
      setValue("arDesc", Menu.description_ar);
      // const selectedRestaurant = restaurantOptions.find(
      //   (r) => r.value === Menu.restaurant_id
      // );
      // setValue("restaurant", selectedRestaurant || null);
      setValue("status", Menu.status ? 1 : 0);
      setValue("default", Menu.default ? 1 : 0);
      if (Menu.image) {
        setImagePreview(`${BASE_URL()}/${subdomain}/${Menu.image}`);
      }
    }
  }, [setValue, Menu, subdomain]);

  useEffect(() => {
    if (Menu?.name_en) {
      setBreadcrumbsList((prev) => {
        const updated = [...prev];
        const index = updated.findIndex(
          (item) => item.path === `/en/dashboard/sizes/${menuId}/view`
        );
        const combinedLabel = `${Menu.name_en} View`;

        if (index !== -1) {
          updated[index] = { ...updated[index], label: combinedLabel };
        } else {
          updated.push({
            label: combinedLabel,
            path: `/en/dashboard/sizes/${menuId}/view`,
          });
        }

        return updated;
      });
    }
  }, [Menu?.name_en, menuId]);

  const handleRemoveImage = () => {
    setImagePreview(null);
    setValue("image", null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };


  const onSubmit = async (data) => {
    setLoadingUpdate(true)
    console.log("data", data);
    if (data.restaurant_id && data.restaurant_id.value) {
      data.restaurant_id = data.restaurant_id.value;
    }

    const cleanedData = Object.fromEntries(
      Object.entries(data)
        .filter(([key, value]) => value !== null && value !== undefined && value !== '' && key !== "image"));
    const {
      enName,
      arName,
      enDesc, 
      arDesc,
      description,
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
      const res = await updateResource(token, apiBaseUrl, "menus", menuId, payload);

      router.push(`/${lang}/dashboard/menus`);
      toast.success(`${res?.data?.messages[0]}` || "updated Successfully!");
 

    } catch (err) {
      const message = err?.response?.data?.message || err?.message || "Something went wrong";
      toast.error(message);
    } finally {
      setLoadingUpdate(false)
    }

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
        isEmpty={!Menu || (typeof Menu === "object" && Object.keys(Menu).length === 0)}
        emptyMessage={`No ${labelStatus} details found`}
        loadingMessage={`Loading ${labelStatus} details`}
        errorMessage={`Error loading ${labelStatus} details`}

      >
        <form onSubmit={handleSubmit(onSubmit)} >
          <div className="flex  items-center justify-between   ">
            <NameFields
              register={register}
              errors={errors}
              labelEn="Name En"
              labelAr="Name AR"
              maxLength={20}
              isEditing={isEditing}
            />
            <EditAndViewButton
              isEditing={isEditing}
              onEditChange={onEditChange}
            />
          </div>
          <div className="my-3">
            <DescriptionFields
              register={register}
              errors={errors}
              labelEn="description En"
              labelAr="description AR"
              // maxLength={20}
              isEditing={isEditing}
            />

          </div>
          <RestaurantField
            restaurantOptions={restaurantOptions}
            selectStyles={selectStyles(theme, color)}
            control={control}
            register={register}
            errors={errors}
            isEditing={isEditing}
          />

          <div className="flex items-center gap-2 my-3">
            <StatusFields
              control={control}
              register={register}
              name="status"
              isEditing={isEditing}
            />
            <DefaultStatusFields
              control={control}
              register={register}
              name="default"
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

          <SubmitButton label="Edit menu" isEditing={isEditing} loading={loadingUpdate} />
        </form>
      </StatusHandler>
    </Card>
  );
}

export default ViewAndEditMenu;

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
import { useOneSectionById, useSections } from "../../../sections/apisSection";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";
import { useAuth } from "@/provider/TokenContext";
import StatusHandler from "@/lib/StatusHandler";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";

function ViewAndEditMenu() {
  const { menuId } = useParams();
  const { apiBaseUrl, subdomain } = useSubdomin();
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
  console.log("Restaurant", Restaurant);

  const { theme, color } = useThemeColor();
  const { setBreadcrumbsList } = useBreadcrumbHistory();
  const fileInputRef = useRef(null);
  const [isEditing, setIsEditing] = useState(true);
  const [trans, setTrans] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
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
    ...rest
  } = useForm({
    resolver: zodResolver(menuSchema),
    defaultValues: {
      ...Menu,
    },
  });
  useEffect(() => {
    if (restaurantOptions?.length === 1) {
      setValue("restaurant", restaurantOptions[0]);
    }
  }, [restaurantOptions, setValue]);
  useEffect(() => {
    if (Menu) {
      setValue("enName", Menu.name_en);
      setValue("arName", Menu.name_ar);
      setValue("enDesc", Menu.description_en);
      setValue("arDesc", Menu.description_ar);
      // setValue("restaurant", Menu.restaurant_id);
      const selectedRestaurant = restaurantOptions.find(
        (r) => r.value === Menu.restaurant_id
      );
      setValue("restaurant", selectedRestaurant || null);
      setValue("status", Menu.status ? 1 : 2);
      setValue("default", Menu.default ? 1 : 2);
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

        // نضيف كلمة "View" مع الاسم في نفس اللابل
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
  const onSubmit = (data) => {
    console.log(data);
  };
  const onEditChange = () => {
    setIsEditing((prev) => !prev);
  };
  return (
    <Card className="gap-6 p-4 mt-3 ">
      <EditAndViewButton
        label="edit"
        isEditing={isEditing}
        onEditChange={onEditChange}
      />
      <StatusHandler
        isOnline={isOnline}
        isLoading={isLoading}
        error={error}
        isEmpty={!Menu || (typeof Menu === "object" && Object.keys(Menu).length === 0)}
        emptyMessage={`No menu details found`}
        loadingMessage={`Loading menu details...`}
        errorMessage={`Error loading menu details`}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <NameFields
            register={register}
            errors={errors}
            labelEn="Name En"
            labelAr="Name AR"
            maxLength={20}
            isEditing={isEditing}
          />
          <DescriptionFields
            register={register}
            errors={errors}
            labelEn="description En"
            labelAr="description AR"
            // maxLength={20}
            isEditing={isEditing}
          />
          <RestaurantField
            restaurantOptions={restaurantOptions}
            selectStyles={selectStyles(theme, color)}
            control={control}
            register={register}
            errors={errors}
            isEditing={isEditing}
          />

          <div className="flex items-center gap-2">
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

          <SubmitButton label="Edit menu" isEditing={isEditing} />
        </form>
      </StatusHandler>
    </Card>
  );
}

export default ViewAndEditMenu;

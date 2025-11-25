"use client";
import { useEffect, useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import { Card } from "@/components/ui/CardSections";
import { selectStyles } from "@/lib/utils";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useThemeColor } from "@/hooks/useThemeColor";
import {
  NameFields,
  DescriptionFields,
  RestaurantField,
  StatusFields,
  ImageUploadField,
  SubmitButton,
  EditAndViewButton, MenuItemId
} from "../../../../components/FormFields";
import { useParams } from "next/navigation";
import { BASE_URL } from "@/api/BaseUrl";
import { useSections, useOneSectionById } from "../../../sections/apisSection";
import PriceField from "../../../../components/FormFields/PriceField";
import { sizeShcema } from "../../sizeSchema";
import ItemForSizeSelect from "../../../../components/FormFields/ItemForSizeSelect";
import { useAuth } from "@/provider/TokenContext";
import StatusHandler from "@/lib/StatusHandler";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
export default function SiseForItem({ params: { lang } }) {
  const { id } = useParams();
  const { token } = useAuth();
  const { menuId } = useParams();
  const { apiBaseUrl, subdomain } = useSubdomin();
  const isOnline = useOnlineStatus();
  const {
    data: PriceLists,
    isLoadingPriceLists,
    errorPriceLists,
    refetchPriceLists,
  } = useSections(token, apiBaseUrl, "price-lists");
  const {
    data: Size,
    isLoading,
    error,
    refetch,
  } = useOneSectionById(token, apiBaseUrl, "sizes", id);
  const {
    data: AllItem,
    isLoadingAllItem,
    errorAllItem,
    refetchAllItem,
  } = useSections(token, apiBaseUrl, "items");

  const {
    data: Restaurant,
    isLoadingRestaurant,
    errorRestaurant,
    refetchRestaurant,
  } = useSections(token, apiBaseUrl, "restaurants");

  const { theme, color } = useThemeColor();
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
  const AllItemOptions =
    Array.isArray(AllItem) && AllItem.length > 0
      ? AllItem.map((item) => ({
        value: item.id,
        label: item.name_en,
      }))
      : [];
  const normalizedPrices =
    Array.isArray(Size?.prices)
      ? Object.fromEntries(Size.prices.map((p) => [p.price_list, Number(p.price)]))
      : {};
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    watch,
    ...rest
  } = useForm({
    resolver: zodResolver(sizeShcema),
    defaultValues: {
      ...Size, prices: normalizedPrices
    },
  });

  console.log("errors", errors);
  useEffect(() => {
    if (Size) {
      setValue("enName", Size.name_en);
      setValue("arName", Size.name_ar);
      setValue("menuItemId", Size.menu_item_id);
      setValue("status", Size.status ? 1 : 2);
      if (Size.image) {
        setImagePreview(`${BASE_URL()}/${subdomain}/${Size.image}`);
      }
      if (Size.item) {
        setValue("itemForSize", {
          value: Size.item.id,
          label: Size.item.name_en,
        });
      }
    }
  }, [setValue, Size, subdomain]);

  const handleRemoveImage = () => {
    setImagePreview(null);
    setValue("image", null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const cleanDataForApi = (data) => {
    const cleanedPrices = Object.fromEntries(
      Object.entries(data.prices || {}).filter(
        ([_, value]) => !isNaN(value) && value !== null && value !== ''
      )
    );
    const cleanedData = Object.fromEntries(
      Object.entries({
        ...data,
        prices: cleanedPrices,
      }).filter(
        ([key, value]) =>
          key !== 'image' && value !== null && value !== undefined && value !== ''
      )
    );

    return cleanedData;
  };

  const onSubmit = (data) => {
    console.log(data);
    const finalData = cleanDataForApi(data);
    console.log("finalData", finalData);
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
        isEmpty={!Size || (typeof Size === "object" && Object.keys(Size).length === 0)}
        emptyMessage={`No size details found`}
        loadingMessage={`Loading size details`}
        errorMessage={`Error loading size details`}
      >

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="flex  items-center justify-between  gap-5 ">
            <NameFields
              register={register}
              errors={errors}
              labelEn="Name En"
              labelAr="Name AR"
              maxLength={20}
              isEditing={isEditing}
            />
            <div className="my-3">
              <EditAndViewButton
                isEditing={isEditing}
                onEditChange={onEditChange}
              />
            </div>
          </div>
          <ItemForSizeSelect
            control={control}
            AllItemOptions={AllItemOptions}
            selectStyles={selectStyles(theme, color)}
            isEditing={isEditing}
            register={register}
            errors={errors}
          />
          <div className="mb-3">
            <PriceField
              label="Price"
              name="price"
              PriceLists={PriceLists}
              register={register}
              errors={errors}
              isEditing={isEditing}
              prices={Size?.prices}
              error={errorPriceLists}
              isLoading={isLoadingPriceLists}
            />
          </div>
          <MenuItemId register={register} errors={errors} isEditing={isEditing} />

          <div className="flex items-center gap-2">
            <StatusFields
              control={control}
              register={register}
              name="status"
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

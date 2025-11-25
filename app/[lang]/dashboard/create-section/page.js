"use client";
import { useEffect, useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import Card from "@/components/ui/card-snippet";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import makeAnimated from "react-select/animated";
import { selectStyles } from "@/lib/utils";
import { useTheme } from "next-themes";
import { sectionSchema } from "./sectionSchema";
import Select from "react-select";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { fetchRestaurantsList } from "../[orderType]/apICallCenter/ApisCallCenter";
import { useQuery } from "@tanstack/react-query";
import {
  NameFields,
  DescriptionFields,
  StatusFields,
  ImageUploadField,
  SubmitButton,
  MenuField,
  ParentSectionSelect,
} from "../../components/FormFields";
import { useSections } from "../sections/apisSection";
import { useAuth } from "@/provider/TokenContext";
import { useThemeColor } from "@/hooks/useThemeColor";
import ItemField from "../../components/FormFields/itemField";
function CreateSection() {
  const { apiBaseUrl } = useSubdomin();
  const fileInputRef = useRef(null);
  const { theme, color } = useThemeColor();
  const [imagePreview, setImagePreview] = useState(null);
  const { token } = useAuth();
  const {
    data: Menus,
    isLoading: isLoadingMenus,
    error: errorMenus,
    refetch: refetchMenus,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "menus");
  const {
    data: Sections,
    isLoading: isLoadingSections,
    error: errorSections,
    refetch: refetchSections,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "sections");
  const {
    data: Items,
    isLoading: isLoadingItems,
    error: errorItems,
    refetch: refetchItems,
  } = useSections(token, apiBaseUrl, "items");
  const menuOptions =
    Array.isArray(Menus) && Menus.length > 0
      ? Menus.map((menu) => ({
        value: menu.id,
        label: menu.name_en,
      }))
      : [];
  const sectionsOptions =
    Array.isArray(Sections) && Sections.length > 0
      ? Sections.map((Sections) => ({
        value: Sections.id,
        label: Sections.name_en,
      }))
      : [];
  const itemOptions = Items?.map((item) => ({
    value: item.id,
    label: item.name_en,
  }));
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    watch,
    ...rest
  } = useForm({
    resolver: zodResolver(sectionSchema),
    defaultValues: {
      menu: null,
      status: 1,
      default: 1,
      ParentSection: null,
      item: []
    },
  });

  const onSubmit = (data) => {
    console.log(data);
    if (data.ParentSection && data.ParentSection.value) {
      data.ParentSection = data.ParentSection.value;
    }
    if (data.menu && data.menu.value) {
      data.menu = data.menu.value;
    }
    data.item = data.item.map(i => i.value);
    const cleanedData = Object.fromEntries(
      Object.entries(data).filter(([_, value]) =>
        value !== null && value !== undefined && value !== ''
      )
    )
    console.log("cleanedData", cleanedData);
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
          className=''
        />
        <DescriptionFields
          register={register}
          errors={errors}
          labelEn="description En"
          labelAr="description AR"
        // maxLength={20}
        />

        <MenuField
          menuOptions={menuOptions}
          isLoading={isLoadingMenus}
          errorMenu={errorMenus}
          errors={errors}
          selectStyles={selectStyles(theme, color)}
          control={control}
        />

        <ParentSectionSelect
          sectionsOptions={sectionsOptions}
          isLoading={isLoadingSections}
          errorSection={errorSections}
          errors={errors}
          selectStyles={selectStyles(theme, color)}
          control={control}
          
          />
        <ItemField
          itemOptions={itemOptions}
          isLoading={isLoadingItems}
          errorItems={errorItems}
          errors={errors}
          selectStyles={selectStyles(theme, color)}
          control={control}
          isEditing={false}

        />
        <div className="flex items-center gap-2">
          <StatusFields control={control} register={register} name="status" />
        </div>
        <ImageUploadField
          errors={errors}
          control={control}
          fileInputRef={fileInputRef}
          imagePreview={imagePreview}
          setImagePreview={setImagePreview}
        />

        <SubmitButton label="Add section" isEditing={false} />
      </form>
    </Card>
  );
}

export default CreateSection;

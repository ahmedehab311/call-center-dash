"use client";
import { useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import { useParams } from "next/navigation";
import Card from "@/components/ui/card-snippet";
import { selectStyles } from "@/lib/utils";
import { sectionSchema } from "./sectionSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  NameFields,
  DescriptionFields,
  StatusFields,
  ImageUploadField,
  SubmitButton,
  MenuField,
  ParentSectionSelect,
} from "../../../components/FormFields";
import { useSections } from "../../sections/apisSection";
import { useAuth } from "@/provider/TokenContext";
import { useThemeColor } from "@/hooks/useThemeColor";
import InputNumberType from "../../../components/FormFields/InputNumberType";
import useCreateResource from "@/hooks/useCreateResource";
import { buildLangObject } from "../buildLangObjectSubmitFun";
function CreateSection() {
  const { lang } = useParams();
  const { apiBaseUrl } = useSubdomin();
  const fileInputRef = useRef(null);
  const { theme, color } = useThemeColor();
  const { token } = useAuth();
  const [imagePreview, setImagePreview] = useState(null);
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

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset
  } = useForm({
    resolver: zodResolver(sectionSchema),
    defaultValues: {
      menu_id: null,
      status: 1,
      default: 1,
      parent: null,

    },
  });

  const { submit, loading } = useCreateResource({
    resource: "sections",
    redirectTo: `/${lang}/dashboard/sections`,
    reset: reset,
    transformPayload: (data) => {
      const parent = data.parent?.value;
      const menuId = data.menu_id?.value;
      const cleanedData = Object.fromEntries(
        Object.entries({
          ...data,
          ...(parent && { parent: parent }),
          ...(menuId && { menu_id: menuId }),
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

        <InputNumberType registerName="pos_section_id" register={register} errors={errors} label="pos section id" type="number" />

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
          name="parent"
        />

        <div className="flex items-center gap-2">
          <StatusFields control={control} register={register} name="status" label="status" />
        </div>
        <ImageUploadField
          errors={errors}
          control={control}
          fileInputRef={fileInputRef}
          imagePreview={imagePreview}
          setImagePreview={setImagePreview}
        />

        <SubmitButton label="Add section" isEditing={false} loading={loading} />
      </form>
    </Card>
  );
}

export default CreateSection;

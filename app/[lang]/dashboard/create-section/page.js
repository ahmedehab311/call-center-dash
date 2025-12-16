"use client";
import { useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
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
} from "../../components/FormFields";
import { createResource, useSections } from "../sections/apisSection";
import { useAuth } from "@/provider/TokenContext";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import PosSectionId from "../../components/FormFields/PosSectionId";
function CreateSection({ params: { lang } }) {
  const router = useRouter();
  const { apiBaseUrl } = useSubdomin();
  const fileInputRef = useRef(null);
  const { theme, color } = useThemeColor();
  const [imagePreview, setImagePreview] = useState(null);
  const [loadingCreate, setLoadingCreate] = useState(false);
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

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    watch,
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

  const onSubmit = async (data) => {
    setLoadingCreate(true)
    console.log("data", data);
    if (data.parent && data.parent.value) {
      data.parent = data.parent.value;
    }
    if (data.menu_id && data.menu_id.value) {
      data.menu_id = data.menu_id.value;
    }
    const cleanedData = Object.fromEntries(
      Object.entries(data).filter(([key, value]) =>
        value !== null && value !== undefined && value !== '' && key !== 'image'
      )
    )

    const {
      enName,
      arName,
      enDesc, arDesc, ...rest
    } = cleanedData;

    const name = {};
    if (enName) name.en = enName;
    if (arName) name.ar = arName;

    const description = {};
    if (enDesc) description.en = enDesc;
    if (arDesc) description.ar = arDesc;

    const payload = {
      ...rest,
      ...(Object.keys(name).length && { name }),
      ...(Object.keys(description).length && { description }),
    };

    console.log("payload", payload);
    try {
      const res = await createResource(token, apiBaseUrl, "sections", payload);

      console.log("res", res);
      router.push(`/${lang}/dashboard/sections`);
      toast.success(`${res?.data?.messages[0]}` || "Added Successfully!");
      reset()

    } catch (err) {
      const message = err?.response?.data?.message || err?.message || "Something went wrong";

      toast.error(message);
    } finally {
      setLoadingCreate(false)
    }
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
        <PosSectionId registerName="pos_section_id" register={register} errors={errors} label="pos section id" type="number" />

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

        <SubmitButton label="Add section" isEditing={false} loading={loadingCreate} />
      </form>
    </Card>
  );
}

export default CreateSection;

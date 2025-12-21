"use client";
import { useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import Card from "@/components/ui/card-snippet";
import { selectStyles } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  NameFields,
  DescriptionFields,
  StatusFields,
  ImageUploadField,
  SubmitButton,
  ParentSectionSelect,
} from "../../../components/FormFields";
import { useSections } from "../../sections/apisSection";
import { useAuth } from "@/provider/TokenContext";
import { useThemeColor } from "@/hooks/useThemeColor";
import { itemSchema } from "./itemSchema";
import { useParams } from "next/navigation";
import InputType from "../../../components/FormFields/InputNumberType";
import useCreateResource from "@/hooks/useCreateResource";
import { buildLangObject } from "../buildLangObjectSubmitFun";
function CreateItem() {
  const { lang } = useParams();
  const { apiBaseUrl } = useSubdomin();
  const fileInputRef = useRef(null);
  const { theme, color } = useThemeColor();
  const { token } = useAuth();
  const [imagePreview, setImagePreview] = useState(null);

  const {
    data: Sections,
    isLoading: isLoadingSections,
    isError: errorSections,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "sections");

  const sectionsOptions =
    Array.isArray(Sections) && Sections.length > 0
      ? Sections.map((sec) => ({
        value: sec.id,
        label: sec.name_en,
      }))
      : [];

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue, reset
  } = useForm({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      status: 1
    }
  });

  const handleRemoveImage = () => {
    setImagePreview(null);
    setValue("image", null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const { submit, loading } = useCreateResource({
    resource: "items",
    redirectTo: `/${lang}/dashboard/items`,
    reset: reset,
    transformPayload: (data) => {
      const sectionId = data.section_id?.value;
      const cleanedData = Object.fromEntries(
        Object.entries({
          ...data,
          ...(sectionId && { section_id: sectionId }),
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
          labelEn="Description En"
          labelAr="Description AR"
        />

        <InputType registerName="menu_item_id" register={register} errors={errors} label="menu item id" type="number" isEditing={false} />

        <ParentSectionSelect
          sectionsOptions={sectionsOptions}
          isLoading={isLoadingSections}
          errorSection={errorSections}
          selectStyles={selectStyles(theme, color)}
          control={control}
          errors={errors}
          item={true}
          name="section_id"
        />

        <div className="flex items-center justify-between gap-2">
          <StatusFields control={control} register={register} name="status" label="status" />
          <StatusFields control={control} register={register} name="offer" label="offer" />
        </div>


        <ImageUploadField
          errors={errors}
          control={control}
          fileInputRef={fileInputRef}
          handleRemoveImage={handleRemoveImage}
          imagePreview={imagePreview}
          setImagePreview={setImagePreview}
        />

        <SubmitButton label="Add Item" isEditing={false} loading={loading} />
      </form>
    </Card>
  );
}

export default CreateItem

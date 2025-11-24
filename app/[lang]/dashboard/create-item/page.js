"use client";
import { useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import Card from "@/components/ui/card-snippet";
import makeAnimated from "react-select/animated";
import { selectStyles } from "@/lib/utils";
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
import { useSections } from "../sections/apisSection";
import { useAuth } from "@/provider/TokenContext";
import { useThemeColor } from "@/hooks/useThemeColor";
import { itemSchema } from "./itemSchema";
import { object } from "zod";

function CreateItem() {
  const { apiBaseUrl } = useSubdomin();
  const fileInputRef = useRef(null);
  const { theme, color } = useThemeColor();
  const [imagePreview, setImagePreview] = useState(null);
  const { token } = useAuth();
  const {
    data: Sections,
    isLoadingSections,
    errorSections,
    refetchSections,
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
    setValue,
    watch,
  } = useForm({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      ParentSection: null,
      status: 1,
      default: 1,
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
 if (data.ParentSection && data.ParentSection.value) {
    data.ParentSection = data.ParentSection.value;
  }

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
        />
        <DescriptionFields
          register={register}
          errors={errors}
          labelEn="Description En"
          labelAr="Description AR"
        />

        <ParentSectionSelect
          sectionsOptions={sectionsOptions}
          selectStyles={selectStyles(theme, color)}
          control={control}
          errors={errors}
          item={true}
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

        <SubmitButton label="Add Item" isEditing={false} />
      </form>
    </Card>
  );
}

export default CreateItem

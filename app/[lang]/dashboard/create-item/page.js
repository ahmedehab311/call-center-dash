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

function CreateItem() {
  const animatedComponents = makeAnimated();
  const { apiBaseUrl } = useSubdomin();
  const fileInputRef = useRef(null);
  const { theme, color } = useThemeColor();
  const [imagePreview, setImagePreview] = useState(null);
  const { token } = useAuth();

  // Fetch Sections فقط (مش منيو)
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
      section: null,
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

  const handleGenerateDescription = async () => {
    const name = watch("enName");
    if (!name) return alert("Please enter a name first.");

    try {
      const res = await fetch("/api/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      const data = await res.json();
      if (data.description) {
        setValue("enDesc", data.description);
      }
    } catch (error) {
      console.error("Error generating description:", error);
    }
  };

  const onSubmit = (data) => {
    console.log("Item Created!");
    console.log(data);
  };

  return (
    <Card>
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Name EN / AR */}
        <NameFields
          register={register}
          errors={errors}
          labelEn="Item Name En"
          labelAr="Item Name AR"
          maxLength={20}
        />

        {/* Description EN / AR */}
        <DescriptionFields
          register={register}
          errors={errors}
          labelEn="Item Description En"
          labelAr="Item Description AR"
          handleGenerateDescription={handleGenerateDescription}
        />

        {/* Select Section فقط */}
        <ParentSectionSelect
          sectionsOptions={sectionsOptions}
          selectStyles={selectStyles(theme, color)}
          control={control}
          errors={errors}
          item={true}
        />

        {/* Status Switch */}
        <div className="flex items-center gap-2">
          <StatusFields control={control} register={register} name="status" />
        </div>

        {/* Image Upload */}
        <ImageUploadField
          errors={errors}
          control={control}
          fileInputRef={fileInputRef}
          handleRemoveImage={handleRemoveImage}
          imagePreview={imagePreview}
          setImagePreview={setImagePreview}
        />

        {/* Submit */}
        <SubmitButton label="Add Item" isEditing={false} />
      </form>
    </Card>
  );
}

export default CreateItem

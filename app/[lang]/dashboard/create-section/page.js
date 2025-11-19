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
function CreateSection() {
  const animatedComponents = makeAnimated();
  const { apiBaseUrl } = useSubdomin();
  const fileInputRef = useRef(null);
  const { theme, color } = useThemeColor();
  const [trans, setTrans] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const { token } = useAuth();
  const {
    data: Menus,
    isLoadingMenus,
    errorMenus,
    refetchMenus,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "menus");
  const {
    data: Sections,
    isLoadingSections,
    errorSections,
    refetchSections,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "sections");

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
    ...rest
  } = useForm({
    resolver: zodResolver(sectionSchema),
    defaultValues: {
      menu: null,
      status: 1,
      default: 1,
    },
  });
  useEffect(() => {
    console.log("Errors:", errors);
  }, [errors]);


  const handleRemoveImage = () => {
    setImagePreview(null);
    setValue("image", null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  const handleGenerateDescription = async () => {
    const name = watch("enName");

    if (!name) {
      alert("Please enter a name first.");
      return;
    }

    try {
      const res = await fetch("/api/generate-description", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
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
    console.log("Form submitted!");
    console.log(data);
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
          handleGenerateDescription={handleGenerateDescription}
        // maxLength={20}
        />

        <MenuField
          menuOptions={menuOptions}
          selectStyles={selectStyles(theme, color)}
          control={control}
          errors={errors}
        />

        <ParentSectionSelect
          sectionsOptions={sectionsOptions}
          selectStyles={selectStyles(theme, color)}
          control={control}
          errors={errors}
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

        <SubmitButton label="Add section" isEditing={false} />
      </form>
    </Card>
  );
}

export default CreateSection;

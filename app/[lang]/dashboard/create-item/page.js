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
} from "../../components/FormFields";
import { createResource, useSections } from "../sections/apisSection";
import { useAuth } from "@/provider/TokenContext";
import { useThemeColor } from "@/hooks/useThemeColor";
import { itemSchema } from "./itemSchema";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import InputType from "../../components/FormFields/InputNumberType";

function CreateItem({ params: { lang } }) {
  const { apiBaseUrl } = useSubdomin();
  const fileInputRef = useRef(null);
  const { theme, color } = useThemeColor();
  const [imagePreview, setImagePreview] = useState(null);
  const [loadingCreate, setLoadingCreate] = useState(false);
  const { token } = useAuth();
  const router = useRouter();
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
    setValue, reset
  } = useForm({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      status: 1
    }
  });
  console.log(":errors", errors)
  const handleRemoveImage = () => {
    setImagePreview(null);
    setValue("image", null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  const onSubmit = async (data) => {
    setLoadingCreate(true)
    console.log(data);
    if (data.section_id && data.section_id.value) {
      data.section_id = data.section_id.value;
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
      const res = await createResource(token, apiBaseUrl, "items", payload);

      console.log("res", res);
      // router.push(`/${lang}/dashboard/items`);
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

        <div className="flex items-center gap-2">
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

        <SubmitButton label="Add Item" isEditing={false} loading={loadingCreate} />
      </form>
    </Card>
  );
}

export default CreateItem

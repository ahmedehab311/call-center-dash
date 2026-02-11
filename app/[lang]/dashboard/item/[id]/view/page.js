"use client";
"use client";
import { useEffect, useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import { Card } from "@/components/ui/card-sections";
import { selectStyles } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  NameFields,
  DescriptionFields,
  StatusFields,
  ImageUploadField,
  SubmitButton,
  EditAndViewButton,
  MenuField,
  ParentSectionSelect,
} from "@/app/[lang]/components/FormFields";
import { useParams, useRouter } from "next/navigation";
import { BASE_URL } from "@/api/BaseUrl";
import {
  AssignItemToSection,
  updateResource,
  useOneSectionById,
  useSections,
} from "../../../sections/apisSection";
import { itemSchema } from "../../../(createResources)/create-item/itemSchema";
import toast from "react-hot-toast";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";
import { useAuth } from "@/provider/TokenContext";
import StatusHandler from "@/lib/StatusHandler";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import InputType from "@/app/[lang]/components/FormFields/InputNumberType";
import useUpdateResource from "@/hooks/useUpdateResource";
import { buildLangObject } from "../../../(createResources)/buildLangObjectSubmitFun";
function ViewAndEditItem() {
  const { lang, id } = useParams();
  const { apiBaseUrl, subdomain } = useSubdomin();
  const { setBreadcrumbsList } = useBreadcrumbHistory();
  const isOnline = useOnlineStatus();
  const router = useRouter()
  const { token } = useAuth();
  const {
    data: AllSections,
    isLoadingAllSections,
    errorAllSections,
    refetchAllSections,
  } = useSections(token, apiBaseUrl, "sections");
  const {
    data: Item,
    isLoading,
    error,
    refetch,
  } = useOneSectionById(token, apiBaseUrl, "items", id);

  const sectionsOptions =
    Array.isArray(AllSections) && AllSections.length > 0
      ? AllSections.map((section) => ({
        value: section.id,
        label: section.name_en,
      }))
      : [];

  const fileInputRef = useRef(null);
  const [isEditing, setIsEditing] = useState(true);
  const [imagePreview, setImagePreview] = useState(null);
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const [loadingAssignItemToSection, setLoadingAssignItemToSection] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    setValue,
    watch,
    reset,
    ...rest
  } = useForm({
    mode: "onSubmit",
    resolver: zodResolver(itemSchema),

  });
  console.log("errors", errors);

  useEffect(() => {
    if (Item) {
      setValue("enName", Item?.name_en);
      setValue("arName", Item?.name_ar);
      setValue("enDesc", Item?.description_en);
      setValue("arDesc", Item?.description_ar);
      setValue("status", Item?.status ? 1 : 0);
      setValue("offer", Item?.offer ? 1 : 0);
      setValue("menu_item_id", Item?.menu_item_id);
      if (Item?.section) {
        setValue("section_id", {
          value: Item.section.id,
          label: Item.section.name_en,
        });
      }

      if (Item?.section?.menu) {
        setValue("menu", {
          value: Item?.section?.menu.id,
          label: Item.section?.menu?.name_en,
        });
      }
      if (Item.image) {
        setImagePreview(`${BASE_URL()}/${subdomain}/${Item.image}`);
      }
    }
  }, [setValue, Item, subdomain]);
  useEffect(() => {
    if (Item?.section && sectionsOptions.length > 0) {
      const selectedSection = sectionsOptions.find(
        (opt) => opt.value === Item.section
        // لو Item.section = رقم
        // لو Item.section.id → opt.value === Item.section.id
      );

      if (selectedSection) {
        setValue("section_id", selectedSection);
      }
    }
  }, [Item, sectionsOptions, setValue]);

  useEffect(() => {
    if (Item?.name_en) {
      setBreadcrumbsList((prev) => {
        const updated = [...prev];
        const index = updated.findIndex(
          (item) => item.path === `/en/dashboard/sizes/${id}/view`
        );

        const combinedLabel = `${Item.name_en} View`;

        if (index !== -1) {
          updated[index] = { ...updated[index], label: combinedLabel };
        } else {
          updated.push({
            label: combinedLabel,
            path: `/en/dashboard/sizes/${id}/view`,
          });
        }

        return updated;
      });
    }
  }, [Item?.name_en, id]);

  const handleSectionChange = async (selctedOption, fieldOnchange) => {
    setLoadingAssignItemToSection(true)
    const newSectionId = selctedOption.value;
    const currentSectionId = Item.section.id;
    fieldOnchange(selctedOption);

    if (newSectionId !== currentSectionId) {
      try {
        const res = await AssignItemToSection(token, apiBaseUrl, id, {
          sectionId: newSectionId,
        });
        if (
          res?.responseStatus &&
          Array.isArray(res.messages) &&
          res.messages.length > 0
        ) {
          refetch();
          toast.success(res.messages[0]);
        }
      } catch (error) {
        toast.error("Failed to assign item to section");
        console.error(error);
      }
      finally {
        setLoadingAssignItemToSection(false)
      }
    }
  };
  const handleRemoveImage = () => {
    setImagePreview(null);
    setValue("image", null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (data) => {
    setLoadingUpdate(true)
    console.log(data);
    if (data.section_id && data.section_id.value) {
      data.section_id = data.section_id.value;
    }
    const cleanedData = Object.fromEntries(
      Object.entries(data)
        .filter(([key, value]) => value !== null && value !== undefined && value !== '' && key !== "image"));

    const {
      enName,
      arName,
      enDesc,
      arDesc,
      description,
      ...rest
    } = cleanedData;

    const payload = {
      ...rest,
      name: {
        en: enName,
        ar: arName,
      },
      description: {
        en: enDesc,
        ar: arDesc,
      },
    };


    try {
      const res = await updateResource(token, apiBaseUrl, "items", id, payload);
      router.push(`/${lang}/dashboard/items`);
      toast.success(`${res?.data?.messages[0]}` || "updated Successfully!");

      refetch()
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || "Something went wrong";
      toast.error(message);
    } finally {
      setLoadingUpdate(false)
    }

  };

  const { submit, loading } = useUpdateResource({
    resource: "items",
    id,
    refetch,
    redirectTo: `/${lang}/dashboard/items`,
    transformPayload: (data) => {
      const sectionId = data.section_id?.value;
      const menuId = data.menu_id?.value;
      const cleanedData = Object.fromEntries(
        Object.entries({
          ...data,
          ...(sectionId && { section_id: sectionId }),
          ...(menuId && { menu_id: menuId }),
        }).filter(
          ([key, value]) =>
            value !== null &&
            value !== undefined &&
            value !== '' &&
            key !== 'image'
        )
      );

      const { enName, arName, enDesc, arDesc, ...rest } = cleanedData;

      const name = buildLangObject(enName, arName);
      const description = buildLangObject(enDesc, arDesc);

      return {
        ...rest,
        ...(name && { name }),
        ...(description && { description }),
      };
    },
  });



  const onEditChange = () => setIsEditing((prev) => !prev)
  return (
    <>

      <Card className="gap-6 p-4 mt-3  w-[50]">

        <form onSubmit={handleSubmit(submit)}>
          {/* <EditAndViewButton
            label="edit"
            isEditing={isEditing}
            onEditChange={onEditChange}
          /> */}
          <StatusHandler
            isOnline={isOnline}
            isLoading={isLoading}
            error={error}
            isEmpty={!Item || (typeof Item === "object" && Object.keys(Item).length === 0)}
            emptyMessage={`No item details found`}
            loadingMessage={`Loading item details`}
            errorMessage={`Error loading item details`}
          >

            <div className="flex  items-center justify-between gap-5 ">

              <NameFields
                register={register}
                errors={errors}
                labelEn="Name En"
                labelAr="Name AR"
                maxLength={20}
                isEditing={isEditing}
                created={false}
              />
              <EditAndViewButton
                isEditing={isEditing}
                onEditChange={onEditChange}
              />

            </div>
            <div className="w-[50%]">

              <DescriptionFields
                register={register}
                errors={errors}
                labelEn="description En"
                labelAr="description AR"
                // maxLength={20} 
                isEditing={isEditing}
              />

              <InputType registerName="menu_item_id" register={register} errors={errors} label="menu item id" type="string" isEditing={isEditing} />
              <ParentSectionSelect
                sectionsOptions={sectionsOptions}
                isLoading={isLoadingAllSections}
                errorSection={errorAllSections}
                isEditing={isEditing}
                control={control}
                errors={errors}
                item={true}
                name="section_id"
                loadingAssignItemToSection={loadingAssignItemToSection}
                onChangeSection={handleSectionChange}
              />

              <div className="flex items-center gap-2">
                <StatusFields
                  control={control}
                  register={register}
                  isEditing={isEditing}
                  name="status"

                />
                <StatusFields
                  control={control} register={register} name="offer" isEditing={isEditing} />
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
              {!isEditing && (
                <SubmitButton label="s" isEditing={isEditing} loading={loading} />
              )}
            </div>
          </StatusHandler>
        </form>
      </Card>
    </>
  );
}

export default ViewAndEditItem;

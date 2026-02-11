"use client";
import { useEffect, useRef, useState } from "react";
import { useSubdomin } from "@/provider/SubdomainContext";
import { Card } from "@/components/ui/card-sections";
import { selectStyles } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useThemeColor } from "@/hooks/useThemeColor";
import useRestaurantFetch from "../../../[orderType]/apICallCenter/hooksFetch/useRestaurantFetch";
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
import { BASE_URL } from "/api/BaseUrl";
import { updateResource, useOneSectionById, useSections } from "../../../sections/apisSection";
import { sectionSchema } from "../../../(createResources)/create-section/sectionSchema";
import { useBreadcrumbHistory } from "@/provider/BreadcrumbHistoryProvider";
import { useAuth } from "@/provider/TokenContext";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { useSession } from "@/provider/SessionContext";
import StatusHandler from "@/lib/StatusHandler";
import ItemField from "@/app/[lang]/components/FormFields/itemField";
import toast from "react-hot-toast";
import InputNumberType from "@/app/[lang]/components/FormFields/InputNumberType";
import useUpdateResource from "@/hooks/useUpdateResource";
import { buildLangObject } from "../../../(createResources)/buildLangObjectSubmitFun";
function ViewAndEditSection() {
  const { lang, id } = useParams();
  const { apiBaseUrl, subdomain } = useSubdomin();
  const { token } = useAuth();
  const { setBreadcrumbsList } = useBreadcrumbHistory();
  const router = useRouter()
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
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "items");
  const {
    data: Section,
    isLoading,
    error,
    refetch,
  } = useOneSectionById(token, apiBaseUrl, "sections", id);
  const {
    data: Menus,
    isLoading: isLoadingMenus,
    error: errorMenus,
    refetch: refetchMenus,
  } = useSections(token && apiBaseUrl ? token : null, apiBaseUrl, "menus");
  const menuOptions =
    Array.isArray(Menus) && Menus.length > 0
      ? Menus.map((menu) => ({
        value: menu.id,
        label: menu.name_en,
      }))
      : [];
  const sectionsOptions =
    Array.isArray(Sections) && Sections.length > 0
      ? Sections.map((section) => ({
        value: section.id,
        label: section.name_en,
      }))
      : [];
  const itemOptions = Items?.map((item) => ({
    value: item.id,
    label: item.name_en,
  }));


  const selectedMenu = menuOptions?.find(
    (menu) => menu.value === Section?.menu?.id
  );
  const selectedParentSection = sectionsOptions?.find(
    (section) => section.value === Section?.subsections?.id
  );
  console.log("selectedParentSection", selectedParentSection);

  const selectedItem = itemOptions?.find(
    (item) => item.value === Section?.items?.id
  );

  const { theme, color } = useThemeColor();
  const [formInitialized, setFormInitialized] = useState(false);
  const fileInputRef = useRef(null);
  const [isEditing, setIsEditing] = useState(true);
  const [imagePreview, setImagePreview] = useState(null);
  const isOnline = useOnlineStatus();
  const labelStatus = 'section'
  const [wasOffline, setWasOffline] = useState(false);
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const initializedItemsRef = useRef(false);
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
    resolver: zodResolver(sectionSchema),
    defaultValues: {
      ...Section,
      menu_id: selectedMenu || null,
      parent: selectedParentSection || null,
      item: selectedItem || [],

    },
  });

  // menuOptions select
  useEffect(() => {
    if (Section && menuOptions.length > 0 && !formInitialized) {
      const selectedMenu = menuOptions.find(
        (menu) => menu.value === Section.menu_id
      );
      reset({
        ...Section,
        Menu: selectedMenu || null,
      });
      setFormInitialized(true);
    }
  }, [Section, menuOptions, reset, formInitialized]);
  // paerntsection select

  useEffect(() => {
    if (Section && sectionsOptions.length > 0 && !formInitialized) {
      const selectedParentSection = sectionsOptions.find(
        (section) => section.value === Section.parent
      );
      reset({
        ...Section,
        section: selectedParentSection || null,
      });
      setFormInitialized(true);
    }
  }, [Section, sectionsOptions, reset, formInitialized]);



  useEffect(() => {
    if (Section) {
      setValue("enName", Section.name_en);
      setValue("arName", Section.name_ar);
      setValue("enDesc", Section.description_en);
      setValue("arDesc", Section.description_ar);
      setValue("restaurant", Section.restaurant_id);
      setValue("pos_section_id", Section.pos_section_id);
      setValue("status", Section.status ? 1 : 2);
      if (Section.image) {
        setImagePreview(`${BASE_URL()}/${subdomain}/${Section.image}`);
      }
      if (Section.menu) {
        setValue("menu_id", {
          value: Section.menu.id,
          label: Section.menu.name_en,
        });
      }

    }
  }, [setValue, Section, subdomain]);

  useEffect(() => {
    if (Section?.name_en) {
      setBreadcrumbsList((prev) => {
        const updated = [...prev];
        const index = updated.findIndex(
          (item) => item.path === `/en/dashboard/sizes/${id}/view`
        );

        const combinedLabel = `${Section.name_en} View`;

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
  }, [Section?.name_en, id]);
  const handleRemoveImage = () => {
    setLoadingUpdate(true)
    setImagePreview(null);
    setValue("image", null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };


  const { submit, loading } = useUpdateResource({
    resource: "sections",
    id,
    refetch,
    redirectTo: `/${lang}/dashboard/sections`,
    transformPayload: (data) => {
      const parent = data.parent?.value;
      const menuId = data.menu_id?.value;
      const { parent: _parent, menu_id: _menu, ...restData } = data;

      const cleanedData = Object.fromEntries(
        Object.entries({
          ...restData,
          ...(parent && parent !== 0 && { parent }),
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


  const onEditChange = () => {
    initializedItemsRef.current = false;
    setIsEditing((prev) => !prev);

  };
  return (
    <Card className="gap-6 p-4 mt-3 ">
      <StatusHandler
        isOnline={isOnline}
        isLoading={isLoading}
        error={error}
        isEmpty={!Section || (typeof Section === "object" && Object.keys(Section).length === 0)}
        emptyMessage={`No ${labelStatus} details found`}
        loadingMessage={`Loading ${labelStatus} details`}
        errorMessage={`Error loading ${labelStatus} details`}
      >
        <form onSubmit={handleSubmit(submit)}>
          <div className="flex  items-center justify-between  gap-5 ">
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
              label="edit"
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

            <InputNumberType registerName="pos_section_id" register={register} errors={errors} label="pos section id" type="number" isEditing={isEditing} />

            <MenuField
              menuOptions={menuOptions}
              isLoading={isLoadingMenus}
              errorMenu={errorMenus}
              errors={errors}
              selectStyles={selectStyles(theme, color)}
              control={control}
              selectedMenu={selectedMenu}
              isEditing={isEditing}
            />

            <ParentSectionSelect
              sectionsOptions={sectionsOptions}
              isLoading={isLoadingSections}
              errorSection={errorSections}
              isEditing={isEditing}
              control={control}
              errors={errors}
              item={false}
              name="parent"
              loadingAssignItemToSection={false}
            // onChangeSection={null}

            />

            <div className="flex items-center gap-2">
              <StatusFields
                isEditing={isEditing}
                control={control}
                register={register}
                name="status"
                label="status"
              />
            </div>
            <ImageUploadField
              errors={errors}
              isEditing={isEditing}
              control={control}
              fileInputRef={fileInputRef}
              handleRemoveImage={handleRemoveImage}
              imagePreview={imagePreview}
              setImagePreview={setImagePreview}
            />

            {!isEditing && (
              <SubmitButton label="Add section" isEditing={isEditing} loading={loading} />
            )}
          </div>
        </form>
      </StatusHandler>
    </Card>
  );
}

export default ViewAndEditSection;

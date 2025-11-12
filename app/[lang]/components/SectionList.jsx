"use client";
import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/CardSections";
import { useRouter } from "next/navigation";
import "@/app/[lang]/dashboard/menus/index.css";
import TaskHeader from "@/app/[lang]/dashboard/menus/task-header.jsx";
import "@/app/[lang]/dashboard/items/main.css";
import CardGridRenderer from "./CardGridRenderer";
import {
  changeItemStatus,
  deleteItem,
  restoreItem,
  saveArrangement,
} from "@/app/[lang]/dashboard/sections/apisSection";
import PaginationAllItems from "./Pagination";
import toast from "react-hot-toast";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { applyFiltersAndSort } from "@/lib/applyFiltersAndSort";
import { useMutation, useQueryClient } from "@tanstack/react-query";
function SectionList({
  lang,
  sections,
  isLoading,
  error,
  refetch,
  trans,
  subdomain,
  token,
  apiBaseUrl,
  navigate,
  pageType,
  apis
}) {
  const router = useRouter();
  const isOnline = useOnlineStatus();
  const [filteredSections, setFilteredSections] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("");
  const [arrangement, setArrangement] = useState([]);
  const [filterOption, setFilterOption] = useState("");
  const [pageSize, setPageSize] = useState("15");
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [isSettingLoading, setIsSettingDefaultLoading] = useState(false);
  const itemsCount = filteredSections?.length;
  const [isLoadingStatus, setIsLoadingStauts] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [localStatuses, setLocalStatuses] = useState({});
  const previousPageRef = useRef(0);
  const wasSearching = useRef(false);
  const itemsPerPage =
    pageSize === "all" ? filteredSections.length : parseInt(pageSize);
  useEffect(() => {
    // reset الصفحة هنا
    setCurrentPage(0);

    const updatedSections = applyFiltersAndSort({
      data: sections,
      searchTerm,
      filters: filterOption,
      sortOption,
      pageSize,
    });

    setFilteredSections(updatedSections);
  }, [sections, searchTerm, filterOption, sortOption, pageSize]);

  useEffect(() => {
    if (searchTerm && !wasSearching.current) {
      previousPageRef.current = currentPage;
      wasSearching.current = true;
      setCurrentPage(0);
    }
    if (!searchTerm && wasSearching.current) {
      setCurrentPage(previousPageRef.current);
      wasSearching.current = false;
    }

    applyFiltersAndSort();
  }, [searchTerm, sortOption, filterOption, pageSize, sections]);

  const handleEnter = (sectionId) => {
    router.push(`/${lang}/dashboard/section/${sectionId}`);
  };
  const handleViewEdit = (sectionId) => {
    router.push(`/${lang}/dashboard/${navigate}/${sectionId}/view`);
  };
  // const handleDelete = async (id) => {
  //   try {
  //     setIsSettingDefaultLoading(true);
  //     const res = await deleteItem(apiBaseUrl, token, id, apis);
  //     //  console.log("res handlechangeStatus", res);
  //     if (res.messages?.[0]?.includes("so you can't delete")) {
  //       toast.error(res.message);
  //       return;
  //     }
  //     if (
  //       res?.success &&
  //       Array.isArray(res.data.messages) &&
  //       res.data.messages.length > 0
  //     ) {
  //       refetch();
  //       toast.success(res.message);
  //     }
  //   } catch (error) {
  //     toast.error(`An error occurred while deleting the ${apis}.`);
  //     console.error("Error default item:", error);
  //   } finally {
  //     setIsSettingDefaultLoading(false);
  //   }
  // };
  const { mutate: handleDelete } = useMutation({
    mutationFn: async (id) => {
      setIsSettingDefaultLoading(true);
      const res = await deleteItem(apiBaseUrl, token, id, apis);


      if (res.message?.includes("so you can't delete")) {
        // toast.error(res.message);
        throw new Error(res.message);
      }
      if (res.message?.includes("is deleted")) {
        toast.error(res.message);
        throw new Error(res.message);
      }
      if (res.success) {
        toast.success(res.message || "Deleted successfully");
        return res;
      } else {
        toast.error(res.message || "Error deleting menu");
        throw new Error(res.message);
      }
    },

    onSuccess: () => {
      refetch();
    },

    onError: (error) => {
      toast.error(error.message);
      console.error("Error deleting menu:", error);
    },

    onSettled: () => {
      setIsSettingDefaultLoading(false);
    },
  });

  const { mutate: handleRestore } = useMutation({
    mutationFn: async (id) => {
      setIsSettingDefaultLoading(true);
      const res = await restoreItem(token, apiBaseUrl, id, apis);
      if (res?.success && Array.isArray(res.data.messages) && res.data.messages.length > 0) {
        toast.success(res.message || "Restored successfully");
        return res;
      } else {
        toast.error(res.message || `Error Restoring ${apis}`);
        throw new Error(res.message);
      }
    },
    onSuccess: () => {
      refetch();
    },

    onError: (error) => {
      toast.error(error.message);
      console.error("Error Restoring section:", error);
    },

    onSettled: () => {
      setIsSettingDefaultLoading(false);
    },
  });
  const { mutate: handlechangeStatus } = useMutation({
    mutationFn: async (id) => {
      setIsSettingDefaultLoading(true);
      const res = await changeItemStatus(apiBaseUrl, token, id, apis)
      if (res?.success && res?.message?.toLowerCase()?.includes("This Item is deleted")) {
        throw new Error(res.message);
      }

      if (res?.success && Array.isArray(res.data.messages) && res.data.messages.length > 0) {
        toast.success(res.message || `${apis} status changed successfully`);
        return res;
      } else {
        toast.error(res.message || `Error changing ${apis}`);
        throw new Error(res.message);
      }
    },
    onSuccess: () => {
      refetch();
    },

    onError: (error) => {
      toast.error(error.message);
      console.error("Error Restoring section:", error);
    },

    onSettled: () => {
      setIsSettingDefaultLoading(false);
    },
  });

  // const handlechangeStatus = async (id) => {
  //   try {
  //     setIsSettingDefaultLoading(true);

  //     const res = await changeItemStatus(apiBaseUrl, token, id, apis);
  //     // console.log("res handlechangeStatus", res);

  //     if (res?.message?.toLowerCase()?.includes("This Item is deleted")) {
  //       toast.error(res.message);
  //       return;
  //     }

  //     if (
  //       res?.success &&
  //       Array.isArray(res.data.messages) &&
  //       res.data.messages.length > 0
  //     ) {
  //       refetch();
  //       toast.success(res.message);
  //     }
  //   } catch (error) {
  //     toast.error("An error occurred while changing status the item.");
  //     console.error("Error changing status item:", error);
  //   } finally {
  //     setIsSettingDefaultLoading(false);
  //   }
  // };



  const handleSaveArrange = async () => {
    setIsSettingDefaultLoading(true);
    const ids = filteredSections.map((sections) => sections.id);
    const arrangement = filteredSections.map((_, index) => index + 1);
    console.log("ids from api", ids);
    console.log("arrangement from api", arrangement);

    const body = {
      ids: ids,
      arrangement: arrangement,
    };
    try {
      const res = await saveArrangement(token, apiBaseUrl, pageType, body);
      console.log("respone data :", res);
      if (
        res?.responseStatus &&
        Array.isArray(res.messages) &&
        res.messages.length > 0
      ) {
        refetch();
        toast.success(res.messages[0]);
      }
    } catch (error) {
      toast.error("An error occurred while arrange the items.");
      console.error("error save arrangment", error);
    } finally {

      setIsSettingDefaultLoading(false);
    }
  };
  const pageCount = Math.ceil(filteredSections?.length / itemsPerPage);
  const offset = currentPage * itemsPerPage;
  const currentItems = filteredSections?.slice(offset, offset + itemsPerPage);
  if (!filteredSections) {
    return <div>Loading...</div>;
  }
  return (
    <Card className="gap-6 p-4 mt-3 mb-5">
      <div>
        <TaskHeader
          onSearch={(term) => setSearchTerm(term)}
          onSort={(option) => setSortOption(option)}
          onFilterChange={(option) => setFilterOption(option)}
          onPageSizeChange={(value) => setPageSize(value)}
          pageSize={pageSize}
          createButtonText={trans?.button?.section}
          // searchPlaceholder={trans?.sectionsItems.searchSections}
          pageType={pageType}
          createTargetPath={navigate}

          trans={trans}
          handleSaveArrange={handleSaveArrange}
          arrange={true}
          isLoading={isLoading}
          itemsCount={itemsCount}
        />
      </div>

      {/* Check for loading state first */}

      <CardGridRenderer
        currentItems={currentItems}
        isLoading={isLoading}
        error={error}
        localStatuses={localStatuses}
        setLocalStatuses={setLocalStatuses}
        trans={trans}
        isLoadingStatus={isLoadingStatus}
        isDefaultForMenu={false}
        labelLoading={pageType}
        handleRestore={handleRestore}
        handleEnter={handleEnter}
        handleViewEdit={handleViewEdit}
        handleDelete={handleDelete}
        handlechangeStatus={handlechangeStatus}
        isSettingLoading={isSettingLoading}
        subdomain={subdomain}
        offset={offset}
        setDraggedIndex={setDraggedIndex}
        filteredSections={filteredSections}
        setFilteredSections={setFilteredSections}
        navigate={navigate}
        refetch={refetch}
      />

      <PaginationAllItems
        currentItems={currentItems}
        isLoading={isLoading}
        pageCount={pageCount}
        offset={offset}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        isOnline={isOnline}
      />
    </Card>
  );
}

export default SectionList;
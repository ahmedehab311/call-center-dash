"use client";
import { Plus, Search } from "lucide-react";
import {
  Selected,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Select from "react-select";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import Cookies from "js-cookie";
import { selectStyles } from "@/lib/utils";
import { useThemeColor } from "@/hooks/useThemeColor";
import { useParams } from "next/navigation";
const TaskHeader = ({
  onSearch,
  onSort,
  onPageSizeChange,
  onFilterChange,
  searchPlaceholder = "Search",
  createTargetPath = "item",
  createButtonText,
  pageType = "",
  pageTypeLabel = "",
  trans,
  itemsCount,
  handleSaveArrange,
  arrange,
  isLoading,
  pageSize,
  isSettingLoading,
  extraFilters = [],
  filters: customFilters,
  allowedPageSizes: customAllowedPageSizes,

}) => {
  const { lang } = useParams();
  const { theme, color, setColor } = useThemeColor();
  const [searchTerm, setSearchTerm] = useState("");
  const [localCreateButtonText, setLocalCreateButtonText] = useState("");
  const [pageSizePlaceholder, setPageSizePlaceholder] = useState("");
  const [selectedOptions, setSelectedOptions] = useState([]);

  const defaultFilters =
    [
      { value: "active", label: trans?.sectionsItems?.active },
      { value: "inactive", label: trans?.sectionsItems?.inactive },
      { value: "have_image", label: trans?.sectionsItems?.haveImage },
      { value: "deleted", label: "Deleted" },
    ]
  const filters = customFilters || defaultFilters;
  const allowedPageSizes = customAllowedPageSizes || ["all", 15, 30, 60];
  const formatPath =
    createTargetPath.charAt(0).toUpperCase() + createTargetPath.slice(1);
  const createButtonLink = `/${lang}/dashboard/create-${formatPath.toLowerCase()}`;
  const isPageSizeValid =
    allowedPageSizes.map(String).includes(pageSize?.toString()) &&
    (pageSize === "all" || parseInt(pageSize) <= itemsCount);
  const defaultSortOptions = [
    { value: "alphabetical", label: trans?.sectionsItems?.alphabetical || "Alphabetical" },
    { value: "recent", label: trans?.sectionsItems?.newestToOldest || "Newest" },
    { value: "old", label: trans?.sectionsItems?.oldstTonewst || "Oldest" },
  ];

  const pageSizeOptions = allowedPageSizes.map((size) => ({
    value: size.toString(),
    label:
      size === "all"
        ? `${trans?.sectionsItems?.all || "All"} (${itemsCount})`
        : size.toString(),
  }));



  useEffect(() => {
    let label = pageTypeLabel || pageType;

    setPageSizePlaceholder(`${label} per page`);
  }, [pageTypeLabel, pageType]);



  useEffect(() => {
    if (trans?.add) {
      setLocalCreateButtonText(`${trans.add} ${formatPath}`);
    } else {
      setLocalCreateButtonText(`Add ${formatPath}`);
    }
  }, [createTargetPath, trans]);
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    onSearch(value);
  };

  const handleChange = (selected) => {
    if (!selected || selected.length === 0) {
      setSelectedOptions([]);
      onFilterChange([]);
      return;
    }
    const values = selected.map((s) => s.value);
    setSelectedOptions(selected);
    onFilterChange(values);
  };



  return (
    <div className="flex items-center flex-wrap px-2 my-1">
      <div className="flex-1 flex items-center flex-wrap gap-5">
        {/* Search */}
        <div className="relative min-w-[240px]">
          <span className="absolute top-1/2 -translate-y-1/2 ltr:left-2 rtl:right-2">
            <Search className="w-4 h-4 text-default-500" />
          </span>
          <Input
            type="text"
            placeholder={searchPlaceholder}
            className="ltr:pl-7 rtl:pr-7"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>

        {/* Sort */}
        <div className="relative">
          {/* <Selected onValueChange={onSort}>
            <SelectTrigger className="min-w-[120px] whitespace-nowrap [&_[data-placeholder]]:text-gray-900
    dark:[&_[data-placeholder]]:text-white" >
              <SelectValue placeholder={trans?.sectionsItems?.sortBy} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="alphabetical">
                {trans?.sectionsItems?.alphabetical}
              </SelectItem>
              <SelectItem value="recent">
                {trans?.sectionsItems?.newestToOldest}
              </SelectItem>
              <SelectItem value="old">
                {trans?.sectionsItems?.oldstTonewst}
              </SelectItem>
            </SelectContent>
          </Selected> */}
          <Select
            options={defaultSortOptions}
            onChange={(option) => onSort(option?.value || "")}
            placeholder={trans?.sectionsItems?.sortBy || "Sort by"}
            isClearable
            className="react-select min-w-[130px]"
            classNamePrefix="select"
            styles={selectStyles(theme, color)}
          />
        </div>

        <div className="relative">
          <Selected
            value={isPageSizeValid ? pageSize?.toString() : undefined}
            onValueChange={onPageSizeChange}
          >
            <SelectTrigger className="min-w-[130px] whitespace-nowrap ">
              <SelectValue placeholder={pageSizePlaceholder} />
            </SelectTrigger>
            <SelectContent>
              {allowedPageSizes.map((size) => (
                <SelectItem key={size} value={size.toString()}>
                  {" "}
                  {size === "all"
                    ? `${trans?.sectionsItems?.all} ${`(${itemsCount})`}`
                    : size}
                </SelectItem>
              ))}
            </SelectContent>
          </Selected>
        </div>
        {/* Filter */}
        {filters.length > 0 && (
          <div className="relative">
            <Select
              isMulti
              closeMenuOnSelect={false}
              hideSelectedOptions={false}
              options={filters}
              value={selectedOptions}
              onChange={handleChange}
              placeholder={trans?.sectionsItems?.filterBy || "Filter by..."}
              components={{
                MultiValue: () => null, ClearIndicator: () => null,
                MultiValueRemove: () => null
              }}
              controlShouldRenderValue={false}
              className="react-select min-w-[130px] whitespace-nowrap "
              classNamePrefix="select"
              styles={selectStyles(theme, color)}
            />

          </div>
        )}
        {extraFilters?.map((filterItem) => (
          <div className="relative" key={filterItem.key}>
            <Select
              options={filterItem.options}
              value={
                filterItem.options.find(
                  (option) => option.value === filterItem.value
                ) || null
              }
              onChange={(option) => filterItem.onChange(option?.value || "all")}
              placeholder={filterItem.placeholder || "Filter"}
              isClearable
              className="react-select min-w-[150px]"
              classNamePrefix="select"
              styles={selectStyles(theme, color)}
            />
          </div>
        ))}
      </div>
      {arrange && (
        <>
          <Button
            onClick={handleSaveArrange}
            type="submit"
            disabled={isLoading}
            // className="mr-4"
            className="flex items-center justify-center w-full max-w-[180px] mr-4"
          >
            Save Arrangement
          </Button>

        </>
      )}
      <Link href={createButtonLink}>
        <Button disabled={isSettingLoading}>
          <Plus className="h-4 w-4 ltr:mr-1 rtl:ml-1" /> {localCreateButtonText}
        </Button>
      </Link>
    </div>
  );
};

export default TaskHeader;

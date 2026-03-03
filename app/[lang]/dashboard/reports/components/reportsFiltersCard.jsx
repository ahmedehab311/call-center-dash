import { useState, useMemo } from 'react'
import { useRestaurants, useAreasFetch, useBranchesFetch } from "@/hooks/fetchData/callcenter/index";
import Select from "react-select";
import { Card } from "@/components/ui/card";
import { selectStyles } from '@/lib/utils';
import { useThemeColor } from '@/hooks/useThemeColor';
import ReportsExport from './reportsExport';
import DateRangeTimePicker from './dateRangeTimePicker';
function FilterRepots({
  filters,
  setFilters,
  enabledFilters = ["date", "restaurant", "area", "branch"],
  DatePickerComponent = null,
  onApply = null,
  onReset = null,
  currentItems = [],
  applyDisabled = false,
  applyLabel = "Apply",
}) {
  const { theme, color, setColor } = useThemeColor();
  const showDate = enabledFilters.includes("date");
  const showRestaurant = enabledFilters.includes("restaurant");
  const showArea = enabledFilters.includes("area");
  const showBranch = enabledFilters.includes("branch");

  const {
    restaurantOptions,
    isLoading: isLoadingRestaurants,
    error: restaurantsError,
  } = useRestaurants();

  const {
    areaOptions,
    isLoading: isLoadingAreas,
    error: areasError,
  } = useAreasFetch();

  const {
    branchOptions,
    isLoading: isLoadingBranches,
    error: branchesError,
  } = useBranchesFetch({
    restaurantId: filters.restaurantId,
    areaId: filters.areaId,
  });
  const selectedRestaurant = useMemo(() => {
    return (
      restaurantOptions.find((o) => String(o.value) === String(filters.restaurantId)) || null
    );
  }, [restaurantOptions, filters.restaurantId]);

  const selectedArea = useMemo(() => {
    return areaOptions.find((o) => String(o.value) === String(filters.areaId)) || null;
  }, [areaOptions, filters.areaId]);

  const selectedBranch = useMemo(() => {
    return branchOptions.find((o) => String(o.value) === String(filters.branchId)) || null;
  }, [branchOptions, filters.branchId]);
  const handleRestaurantChange = (opt) => {
    const restaurantId = opt?.value ? String(opt.value) : "";

    setFilters((prev) => ({
      ...prev,
      restaurantId,
      // ✅ reset cascade
      areaId: "",
      branchId: "",
    }));
  };

  const handleAreaChange = (opt) => {
    const areaId = opt?.value ? String(opt.value) : "";

    setFilters((prev) => ({
      ...prev,
      areaId,
      // ✅ reset branch
      branchId: "",
    }));
  };

  const handleBranchChange = (opt) => {
    const branchId = opt?.value ? String(opt.value) : "";

    setFilters((prev) => ({
      ...prev,
      branchId,
    }));
  };


  const handleReset = () => {
    setFilters((prev) => ({
      ...prev,
      dateFrom: "",
      dateTo: "",
      restaurantId: "",
      areaId: "",
      branchId: "",
    }));
    onReset?.();
  };

  const hasLookupError = !!restaurantsError || !!areasError || !!branchesError;

  // console.log('restaurantOptions',restaurantOptions);
  // console.log('areaOptions',areaOptions);
  // console.log('branchOptions',branchOptions);
  return (
    <Card className="mb-4 p-2">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Date */}
        {showDate && (
          <DateRangeTimePicker
            theme={theme}
            value={{ dateFrom: filters.dateFrom, dateTo: filters.dateTo }}
            onChange={({ dateFrom, dateTo }) => {
              setFilters((prev) => ({
                ...prev,
                dateFrom,
                dateTo,
              }));
            }}
          />
        )}

        {/* Restaurant */}
        {showRestaurant && (
          <div>
            {/* <label className="text-sm block mb-1">Restaurant</label> */}
            <Select
              options={restaurantOptions}
              value={selectedRestaurant}
              isLoading={isLoadingRestaurants}
              isClearable
              placeholder="Select restaurant"
              onChange={handleRestaurantChange}
              styles={selectStyles(theme, color)}
            />
          </div>
        )}

        <div>
          {/* <label className="text-sm block mb-1">Area</label> */}
          <Select
            options={areaOptions}
            value={selectedArea}
            isLoading={isLoadingAreas}
            isClearable
            placeholder={!filters.restaurantId ? "Select restaurant first" : "Select area"}
            onChange={handleAreaChange}
            styles={selectStyles(theme, color)}
          />

        </div>

        {/* Branch */}
        {showBranch && (
          <div>
            {/* <label className="text-sm block mb-1">Branch</label>   */}
            <Select
              options={branchOptions}
              value={selectedBranch}
              isLoading={isLoadingBranches}
              isDisabled={!filters.restaurantId}
              isClearable
              placeholder={
                !filters.restaurantId
                  ? "Select restaurant"
                  : "Select branch"
              }
              onChange={handleBranchChange}
              styles={selectStyles(theme, color)}
            />
          </div>
        )}
      </div>

      {/* Footer actions (اختياري) */}
      <div className="flex items-center justify-between mt-3">
        <ReportsExport
          rows={currentItems}
          fileName="best-selling-items"
          headers={["Item name", "Count ordered", "Total sales", "Item rank"]}
          mapRow={(row) => ({
            "Item name": row.item_name_ar || row.item_name_en || "",
            "Count ordered": row.total_sold ?? 0,
            "Total sales": row.total_sales ?? 0,
            "Item rank": row.rank ?? "",
          })}
        />
        <div className="text-xs text-gray-500">
          {hasLookupError ? "في مشكلة في تحميل بعض القوائم (Restaurants/Areas/Branches)." : ""}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            className="border rounded px-3 py-2 text-sm"
            onClick={handleReset}
          >
            Reset
          </button>

          {typeof onApply === "function" && (
            <button
              type="button"
              className={`rounded px-3 py-2 text-sm ${applyDisabled ? "bg-gray-400 cursor-not-allowed" : "bg-black text-white"
                }`}
              disabled={applyDisabled}
              onClick={() => onApply(filters)}
            >
              {applyLabel}
            </button>
          )}
        </div>
      </div>
    </Card>
  )
}

export default FilterRepots
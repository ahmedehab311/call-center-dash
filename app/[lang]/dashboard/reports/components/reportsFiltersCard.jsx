import { useMemo } from 'react'
import { useParams } from 'next/navigation';
import { useRestaurants, useAreasFetch } from "@/hooks/fetchData/callcenter/index";
import Select from "react-select";
import { Card } from "@/components/ui/card";
import { selectStyles } from '@/lib/utils';
import { useThemeColor } from '@/hooks/useThemeColor';
import ReportsExport from './reportsExport';
import DateRangeTimePicker from './dateRangeTimePicker';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/provider/TokenContext';
import { useSubdomin } from '@/provider/SubdomainContext';
import { useSections } from '../../sections/apisSection';
import { getDefaultReportFilters } from './utils/reportFilters';
import { RefreshCcw } from "lucide-react";
function FilterRepots({
  filters,
  setFilters,
  enabledFilters = ["date", "restaurant", "area", "branch"],
  onApply = null,
  onReset = null,
  applyDisabled = false,
  resetDisabled = false,
  exportConfig, maxLimit = 10, onRefresh = null,refreshDisabled = false,
}) {
  const { theme, color } = useThemeColor();
  const { apiBaseUrl } = useSubdomin();
  const { token } = useAuth();
  const { lang } = useParams();
  const showDate = enabledFilters.includes("date");
  const showRestaurant = enabledFilters.includes("restaurant");
  const showArea = enabledFilters.includes("area");
  const showBranch = enabledFilters.includes("branch");
  const showLimit = enabledFilters.includes("limit");
  const allLimitOptions = [
    { value: 10, label: "10" },
    { value: 25, label: "25" },
    { value: 50, label: "50" },
    { value: 100, label: "100" },
  ];
  const limitOptions = allLimitOptions
  const visibleFiltersCount = [
    showDate,
    showRestaurant,
    showArea,
    showBranch,
    showLimit,
  ].filter(Boolean).length;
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
    data: Branches,
    isLoading: isLoadingBranches,
    error: branchesError,
    refetch,
  } = useSections(token, apiBaseUrl, "branches", filters.restaurantId, "");

  const branchOptions = Branches?.map((b) => ({
    value: b.id,
    label: b.name_en || b.name_ar || b.name || `Branch #${b.id}`,
  }));
  const selectedBranchData = useMemo(() => {
    return (
      (Branches || []).find(
        (b) => String(b.id) === String(filters.branchId)
      ) || null
    );
  }, [Branches, filters.branchId]);
  const displayedAreaOptions = useMemo(() => {
    if (filters.branchId) {
      if (selectedBranchData?.areas?.length) {
        return selectedBranchData.areas.map((a) => ({
          value: a.id,
          label: a.name_en || a.name_ar || a.area_name_en || a.area_name_ar || a.name || `Area #${a.id}`,
        }));
      }
      return [];
    }

    return areaOptions;
  }, [selectedBranchData, areaOptions, filters.branchId]);
  const selectedRestaurant = useMemo(() => {
    return (
      restaurantOptions.find((o) => String(o.value) === String(filters.restaurantId)) || null
    );
  }, [restaurantOptions, filters.restaurantId]);

  const selectedArea = useMemo(() => {
    return (
      displayedAreaOptions.find((o) => String(o.value) === String(filters.areaId)) || null
    );
  }, [displayedAreaOptions, filters.areaId]);

  const selectedBranch = useMemo(() => {
    return (
      (branchOptions || []).find(
        (o) => String(o.value) === String(filters.branchId)
      ) || null
    );
  }, [branchOptions, filters.branchId]);

  const selectedLimit = useMemo(() => {
    return (
      limitOptions.find((o) => String(o.value) === String(filters.limit)) || null
    );
  }, [limitOptions, filters.limit]);

  const handleLimitChange = (opt) => {
    const limit = opt?.value ? String(opt.value) : String(maxLimit || 10);

    setFilters((prev) => {
      const next = {
        ...prev,
        limit,
      };

      onApply?.(next);
      return next;
    });
  };

  const handleRestaurantChange = (opt) => {
    const restaurantId = opt?.value ? String(opt.value) : "";

    setFilters((prev) => ({
      ...prev,
      restaurantId,
      areaId: "",
      branchId: "",
    }));
  };

  const handleAreaChange = (opt) => {
    const areaId = opt?.value ? String(opt.value) : "";

    setFilters((prev) => ({
      ...prev,
      areaId,
    }));
  };

  const handleBranchChange = (opt) => {
    const branchId = opt?.value ? String(opt.value) : "";

    setFilters((prev) => ({
      ...prev,
      branchId,
      areaId: "",
    }));
  };

  const handleReset = () => {
    const defaultFilters = getDefaultReportFilters(maxLimit);

    setFilters((prev) => ({
      ...prev,
      ...defaultFilters,
    }));

    onReset?.(defaultFilters);
  };
  const handleRefresh = (filtersToRefresh = draftFilters) => {
    const next = normalizeFilters(filtersToRefresh);
  
    setAppliedFilters(next);
    setRefetchKey((k) => k + 1);
    setCurrentPage(0);
  };
  return (
    <Card className="mb-4 p-2">
      <div
        className="grid grid-cols-1 gap-3 md:[grid-template-columns:repeat(var(--filters-cols),minmax(0,1fr))]"
        style={{ "--filters-cols": visibleFiltersCount }}
      >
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

        {showRestaurant && (
          <div>
            <Select
              options={restaurantOptions}
              value={selectedRestaurant}
              isLoading={isLoadingRestaurants}
              isClearable
              placeholder="All Restaurants"
              onChange={handleRestaurantChange}
              styles={selectStyles(theme, color)}
            />
          </div>
        )}
        {showBranch && (
          <div>
            <Select
              // options={branchOptions}
              options={isLoadingBranches ? [] : branchOptions}
              value={selectedBranch}
              isLoading={isLoadingBranches}
              // isDisabled={!filters.restaurantId}
              isClearable
              placeholder="All Branches"
              onChange={handleBranchChange}
              styles={selectStyles(theme, color)}
              className='z-100'
            />
          </div>
        )}
        <div>
          <Select
            options={displayedAreaOptions}
            value={selectedArea}
            isLoading={isLoadingAreas}
            isClearable
            placeholder="All Areas"
            onChange={handleAreaChange}
            styles={selectStyles(theme, color)}
            noOptionsMessage={() =>
              filters.branchId
                ? (lang === 'ar' ? "لا توجد مناطق في هذا الفرع" : "No areas in this branch")
                : (lang === 'ar' ? "لا توجد نتائج" : "No results found")
            }
          />

        </div>



        {showLimit && (
          <div>
            <Select
              options={limitOptions}
              value={selectedLimit}
              isClearable
              placeholder="Limit"
              onChange={handleLimitChange}
              styles={selectStyles(theme, color)}
            />
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-3">
        {exportConfig ? (
          <ReportsExport
            rows={exportConfig.rows}
            fileName={exportConfig.fileName || "report"}
            headers={exportConfig.headers}
            mapRow={exportConfig.mapRow}
          />
        ) : (
          <div />
        )}

        {/* <div className="text-xs">
            {hasLookupError ? "Error looking up data" : ""}
          </div> */}

        <div className="flex gap-2">
        {typeof onRefresh === "function" && (
    <Button
      type="button"
      variant="outline"
      onClick={() => onRefresh(filters)}
      disabled={refreshDisabled}
    >
      <RefreshCcw className="w-4 h-4" />
    </Button>
  )}
          <Button color="destructive" variant="outline" onClick={handleReset} disabled={resetDisabled}>
            Reset
          </Button>

          {typeof onApply === "function" && (
            <Button
              type="button"
              disabled={applyDisabled}
              onClick={() => onApply(filters)}
            >
              Apply
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}

export default FilterRepots
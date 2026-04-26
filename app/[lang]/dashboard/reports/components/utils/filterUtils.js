export function normalizeFilters(f) {
  return {
    dateFrom: f?.dateFrom ? String(f.dateFrom) : "",
    dateTo: f?.dateTo ? String(f.dateTo) : "",
    restaurantId: f?.restaurantId ? String(f.restaurantId) : "",
    areaId: f?.areaId ? String(f.areaId) : "",
    branchId: f?.branchId ? String(f.branchId) : "",
    limit: f?.limit ? String(f.limit) : "",
  };
}

export function areFiltersEqual(a, b) {
  const A = normalizeFilters(a);
  const B = normalizeFilters(b);
  return (
    A.dateFrom === B.dateFrom &&
    A.dateTo === B.dateTo &&
    A.restaurantId === B.restaurantId &&
    A.areaId === B.areaId &&
    A.branchId === B.branchId &&
    A.limit === B.limit
  );
}

export function buildReportQuery(params = {}) {
  const q = new URLSearchParams();

  const add = (key, value) => {
    if (value === undefined || value === null) return;
    const v = String(value).trim();
    if (!v) return;
    q.set(key, v);
  };

  // filters
  add("restaurant_id", params.restaurantId);
  add("area_id", params.areaId);
  add("branch_id", params.branchId);

  // dates (سميتهم زي ما السيرفر عايز)
  add("start_date", params.startDate);
  add("end_date", params.endDate);

  // pagination
  add("limit", params.limit);
  add("offset", params.offset);
add("page", params.page);
add("page_size", params.page_size);
  return q.toString();  
}

export function mapUiFiltersToApi(filters) {
  return {
    restaurantId: filters?.restaurantId || "",
    areaId: filters?.areaId || "",
    branchId: filters?.branchId || "",
    startDate: filters?.dateFrom || "",
    endDate: filters?.dateTo || "",
  };
}
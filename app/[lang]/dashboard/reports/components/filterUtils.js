export function normalizeFilters(f) {
  return {
    dateFrom: f?.dateFrom ? String(f.dateFrom) : "",
    dateTo: f?.dateTo ? String(f.dateTo) : "",
    restaurantId: f?.restaurantId ? String(f.restaurantId) : "",
    areaId: f?.areaId ? String(f.areaId) : "",
    branchId: f?.branchId ? String(f.branchId) : "",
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
    A.branchId === B.branchId
  );
}


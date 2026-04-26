import { apiClient } from "@/app/[lang]/dashboard/reports/components/apis/apiClient";
import { buildReportQuery, mapUiFiltersToApi } from "@/app/[lang]/dashboard/reports/components/utils/filterUtils";

export async function fetchReport({
  endpoint,
  filters,
  extraParams = {},
}) {
  const safeFilters = filters ?? {};
  const apiFilters = mapUiFiltersToApi(safeFilters);

  const query = buildReportQuery({
    ...apiFilters,
    ...extraParams,
  });

  const cleanEndpoint = endpoint.replace(/^\//, "");
  const url = query ? `/${cleanEndpoint}?${query}` : `/${cleanEndpoint}`;

  const res = await apiClient.get(url);

  console.log("[CLIENT][RES]", {
    status: res.status,
    keys: res.data && typeof res.data === "object" ? Object.keys(res.data) : null,
  });
console.log("fetchReport before query", {
  safeFilters,
  apiFilters,
  extraParams,
  merged: {
    ...apiFilters,
    ...extraParams,
  },
});
  return res.data;
}


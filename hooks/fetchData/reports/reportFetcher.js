import { apiClient } from "@/app/[lang]/dashboard/reports/components/apiClient";
import { buildReportQuery, mapUiFiltersToApi } from "@/app/[lang]/dashboard/reports/components/filterUtils";

export async function fetchReport({
    endpoint,        // مثال: "/item-sales/ranking"
    filters,
    limit = 100,
    offset = 0,
    extraParams = {},
}) {
    const safeFilters = filters ?? {};
    const apiFilters = mapUiFiltersToApi(safeFilters);

    const query = buildReportQuery({
        ...apiFilters,
        limit,
        offset,
        ...extraParams,
    });

    // ✅ endpoint: "/item-sales/ranking" => "item-sales/ranking"
    const cleanEndpoint = endpoint.replace(/^\//, "");

    const url = query ? `/${cleanEndpoint}?${query}` : `/${cleanEndpoint}`;

    console.log("[CLIENT][REQ]", url);

    const res = await apiClient.get(url);

    console.log("[CLIENT][RES]", {
        status: res.status,
        keys: res.data && typeof res.data === "object" ? Object.keys(res.data) : null,
    });

    return res.data;
}
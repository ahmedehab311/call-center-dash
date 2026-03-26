export const fetchAllBranches = async (
  token,
  apiBaseUrl,
  restaurantId,
  areaId,
  systemName
) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");

    const params = new URLSearchParams({
      apiBaseUrl: cleanApiBaseUrl,
      token: token || "",
      systemName: systemName || "",
    });

    if (restaurantId) {
      params.append("restaurantId", restaurantId);
    }

    if (areaId) {
      params.append("areaId", areaId);
    }

    const response = await fetch(`/api/branches?${params.toString()}`, {
      cache: "no-store",
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    });

    const data = await response.json();

    console.log("branches proxy response", data);

    return data?.response?.data || [];
  } catch (error) {
    console.error("Error fetching branches:", error);
    throw error;
  }
};
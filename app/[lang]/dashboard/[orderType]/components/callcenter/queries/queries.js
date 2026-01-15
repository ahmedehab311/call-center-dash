// queries.js
import { qk } from "./queryKeys";

// Restaurants
export const restaurantsQuery = ({ token, apiBaseUrl }) => ({
  queryKey: qk.restaurants(apiBaseUrl),
  queryFn: () => fetchRestaurantsList(token, apiBaseUrl),
  enabled: !!token,
});

// Branches
export const branchesQuery = ({ selectedRestaurantId, selectedArea, token, apiBaseUrl }) => ({
  queryKey: qk.branches(selectedRestaurantId, selectedArea, apiBaseUrl),
  queryFn: () => fetchBranches(selectedRestaurantId, selectedArea, token, apiBaseUrl),
  enabled: !!selectedRestaurantId && !!token,
});

// Areas
export const areasQuery = ({ apiBaseUrl }) => ({
  queryKey: qk.areas(apiBaseUrl),
  queryFn: () => fetchAreas(apiBaseUrl),
});

// Tax
export const taxQuery = ({ apiBaseUrl }) => ({
  queryKey: qk.tax(apiBaseUrl),
  queryFn: () => fetchTax(apiBaseUrl),
});

// Order Sources
export const orderSourcesQuery = ({ selectedRestaurantId, token, apiBaseUrl }) => ({
  queryKey: qk.orderSources(selectedRestaurantId),
  queryFn: () => fetchorderSource(selectedRestaurantId, token, apiBaseUrl),
  enabled: !!token && !!selectedRestaurantId,
});

// Menu + mapping بـ select
export const menuQuery = ({ selectedRestaurantId, priceListId, token, apiBaseUrl, BASE_URL, subdomain }) => ({
  queryKey: qk.menu(selectedRestaurantId, priceListId, apiBaseUrl),
  queryFn: () => fetchMenu(selectedRestaurantId, priceListId, token, apiBaseUrl),
  enabled: !!selectedRestaurantId && !!priceListId && !!token,
  staleTime: 1000 * 60 * 5,
  gcTime: 1000 * 60 * 10,

  // v5: بدل keepPreviousData
  placeholderData: (prev) => prev,

  select: (menu) => {
    const sections = menu?.sections?.length
      ? [{ id: "all", name_en: "All", name_ar: "الكل" }, ...menu.sections]
      : [];

    const items =
      menu?.sections?.flatMap((section) =>
        (section.items_and_offer || []).map((item) => ({
          id: item.id,
          name_en: item.name_en,
          name_ar: item.name_ar,
          price: item.sizes?.[0]?.prices?.[0]?.price,
          section: section.id,
          image: item.image?.startsWith("http")
            ? item.image
            : `${BASE_URL()}/${subdomain}/${item.image}`,
        }))
      ) || [];

    return { raw: menu, sections, items };
  },
});

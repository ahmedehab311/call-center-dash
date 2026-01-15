export const qk = {
    restaurants: (apiBaseUrl) => ["restaurants", apiBaseUrl],
    areas: (apiBaseUrl) => ["areas", apiBaseUrl],
    tax: (apiBaseUrl) => ["tax", apiBaseUrl],
    orderSources: (restaurantId) => ["orderSources", restaurantId],
    branches: (restaurantId, area, apiBaseUrl) => ["branches", restaurantId, area, apiBaseUrl],
    menu: (restaurantId, priceListId, apiBaseUrl) => ["menu", restaurantId, priceListId, apiBaseUrl],
    userByPhone: (phone, apiBaseUrl) => ["userByPhone", phone, apiBaseUrl],
};

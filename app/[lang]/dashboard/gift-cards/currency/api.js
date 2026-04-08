import Cookies from "js-cookie"

const systemName = Cookies.get("system_name") || ""
export const updateGiftCardCurrencyRate = async (apiBaseUrl, token, id, rate) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");

    const res = await fetch(
      `/api/gift-card-currency?api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, rate }),
      }
    );

    const data = await res.json();

    if (!res.ok || !data.responseStatus) {
      throw new Error(data?.messages?.[0] || "Error updating currency rate");
    }

    return {
      success: data.responseStatus,
      message: data?.messages?.[0] || "Currency rate updated successfully.",
      data,
    };
  } catch (error) {
    console.error("Error updating currency rate:", error);
    throw error;
  }
};
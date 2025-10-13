
export const setAsDefaultMenu = async (token, apiBaseUrl, id, name) => {
  try {
    const cleanApiBaseUrl = apiBaseUrl.replace(/\/demo/g, "");
    const res = await fetch(
      `/api/set-Defalut?name=${name}&id=${id}&api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}`,
      {
        method: "PATCH",
      }
    );

    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error fetching menu:", error);
    throw error;
  }
};

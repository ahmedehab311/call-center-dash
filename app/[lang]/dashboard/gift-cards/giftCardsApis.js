export const fetchGiftCards = async (token, apiBaseUrl, id) => {
  try {
    const baseType = apiBaseUrl === "http://staging.myres.me/api" ? "admin" : "call-center";
    let url = id
      ? `${apiBaseUrl}/v1.1.0/${baseType}/${id}?api_token=${token}`
      : `${apiBaseUrl}/v1.1.0/${baseType}/?api_token=${token}`;


    const response = await axios.get(url);
    const message = response?.data?.message;
    if (
      typeof message === "string" &&
      message.toLowerCase().includes("invalid token")
    ) {
      throw new Error("Invalid token");
    }
    // console.log("response", response);
    return response.data.response.data;
  } catch (error) {
    console.error("Error fetching menu:", error);
    throw error;
  }
};
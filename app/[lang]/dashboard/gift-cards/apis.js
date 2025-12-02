import axios from "axios";
import Cookies from "js-cookie"

const systemName = Cookies.get("system_name") || ""

export const addCard = async (token, apiBaseUrl, body) => {
    try {
        const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
        const res = await axios.post(
            `/api/add-gift-card?api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}`,
            body
        );

        return res;
    } catch (error) {
        console.error("Error fetching Cards:", error);
        throw error;
    }
};
export const addCardsBatch = async (token, apiBaseUrl, body) => {
    try {
        const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
        const res = await axios.post(
            `/api/add-gift-cards-Batch?api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}`,
            body
        );

        return res;
    } catch (error) {
        console.error("Error fetching Cards:", error);
        throw error;
    }
};


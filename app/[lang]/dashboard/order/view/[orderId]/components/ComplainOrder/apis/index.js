import axios from "axios";
import Cookies from "js-cookie"

const systemName = Cookies.get("system_name") || ""

export const createComplain = async (token, apiBaseUrl, body) => {
    try {
        const cleanApiBaseUrl = apiBaseUrl.replace(/\/[^/]+(?=\/api)/, "");
        const res = await axios.post(
            `/api/create-complain?api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}`,
            body
        );

        return res;
    } catch (error) {
        console.error("Error fetching menu:", error);
        throw error;
    }
};

export const updateComplain = async (token, apiBaseUrl, complainId, orderId, reply) => {
    try {
        console.log("apiBaseUrl:", apiBaseUrl);

        const cleanApiBaseUrl = apiBaseUrl?.replace(/\/[^/]+(?=\/api)/, "");
        const res = await axios.patch(
            `/api/update-complain?api_token=${token}&apiBaseUrl=${cleanApiBaseUrl}&systemName=${systemName}&complainId=${complainId}&orderId=${orderId}&reply=${reply}`,
        );

        return res;
    } catch (error) {
        console.error("Error fetching menu:", error);
        throw error;
    }
};


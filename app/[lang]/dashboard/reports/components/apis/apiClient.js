import axios from "axios";
import Cookies from "js-cookie";

export const apiClient = axios.create({
  baseURL: "/api/reports",
  timeout: 20000,
});

apiClient.interceptors.request.use(
  (config) => {
    const systemName = Cookies.get("system_name") || "";
    const token = Cookies.get("token") || "";

    config.headers = config.headers || {};

    if (systemName) {
      config.headers["system-name"] = systemName;
    }

    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);
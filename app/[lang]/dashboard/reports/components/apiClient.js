// import axios from "axios";

// export const apiClient = axios.create({
//   baseURL: "/api/reports",
//   timeout: 20000,
// });
import axios from "axios";
import Cookies from "js-cookie";

export const apiClient = axios.create({
  baseURL: "/api/reports",
  timeout: 20000,
});

apiClient.interceptors.request.use(
  (config) => {
    const systemName = Cookies.get("system_name") || "";

    config.headers = config.headers || {};

    if (systemName) {
      config.headers["system-name"] = systemName;
    }

    return config;
  },
  (error) => Promise.reject(error)
);
import axios from "axios";
import Cookies from "js-cookie";
export const getApiInstance = (token, apiBaseUrl) => {
  const systemName = Cookies.get("system_name");
  const VERSION = process.env.NEXT_PUBLIC_VERSION;
  const env = process.env.NEXT_PUBLIC_ENV;
  const instance = axios.create({
    baseURL: `${apiBaseUrl}/${VERSION}`,
    headers: {
      "System-Name": env === "test" ? "demo" : systemName,
      ...(token && { Authorization: `Bearer ${token}` }),
    },
  });
  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      console.error("Axios Error:", error);
      return Promise.reject(error);
    }
  );

  return instance;
};

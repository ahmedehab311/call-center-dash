import axios from "axios";

export const apiClient = axios.create({
  baseURL: "/api/reports",
  timeout: 20000,
});
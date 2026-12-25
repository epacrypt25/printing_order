import axios from "axios";

const apiClient = axios.create({
  baseURL: "/api/v1",
  headers: {
    Accept: "application/json",
  },
  timeout: 15_000,
  withCredentials: true,
});

export default apiClient;

import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
});

// ✅ Interceptor to add token dynamically before each request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth-token");
  if (token) {
    config.headers["x-auth-token"] = token;
  }
  return config;
});

export default api;

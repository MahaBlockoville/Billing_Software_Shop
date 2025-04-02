import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  headers: { "x-auth-token": localStorage.getItem("auth-token") }, // Fetch token from storage
});

export default api;
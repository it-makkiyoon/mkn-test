import axios from "axios";
import { API_BASE_URL } from "./endpoints";

function normalizeBaseUrl(url) {
  return url.endsWith("/") ? url.slice(0, -1) : url;
}

const baseURL = normalizeBaseUrl(API_BASE_URL);

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(error);
  }
);

export async function getCsrfCookie() {
  const csrfUrl = baseURL.replace(/\/api\/v1$/, "") + "/sanctum/csrf-cookie";
  await axios.get(csrfUrl, {
    withCredentials: true,
    headers: {
      Accept: "application/json",
      "X-Requested-With": "XMLHttpRequest",
    },
  });
  return true;
}
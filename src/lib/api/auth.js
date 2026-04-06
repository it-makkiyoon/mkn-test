import { apiClient, getCsrfCookie } from "./client";
import { API_ENDPOINTS } from "./endpoints";

export async function requestOtp(payload) {
  await getCsrfCookie();

  return apiClient.post(API_ENDPOINTS.auth.requestOtp, payload);
}

export async function verifyOtp(payload) {
  await getCsrfCookie();

  return apiClient.post(API_ENDPOINTS.auth.verifyOtp, payload);
}

export async function logout() {
  await getCsrfCookie();

  return apiClient.post(API_ENDPOINTS.auth.logout);
}

export async function fetchMe() {
  return apiClient.get(API_ENDPOINTS.auth.me);
}

export async function fetchAbilities() {
  return apiClient.get(API_ENDPOINTS.auth.abilities);
}
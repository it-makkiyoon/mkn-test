import { apiClient } from "./client";
import { API_ENDPOINTS } from "./endpoints";

export async function fetchUsers(params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      searchParams.append(key, String(value));
    }
  });

  const query = searchParams.toString();
  const url = query
    ? `${API_ENDPOINTS.users.index}?${query}`
    : API_ENDPOINTS.users.index;

  return apiClient.get(url);
}

export async function fetchUser(id) {
  return apiClient.get(API_ENDPOINTS.users.show(id));
}
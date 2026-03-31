import { apiClient } from "./client";
import { API_ENDPOINTS } from "./endpoints";

export async function fetchUsers(params = {}) {
  return apiClient.get(API_ENDPOINTS.users.index, {
    params,
  });
}

export async function fetchUser(id) {
  return apiClient.get(API_ENDPOINTS.users.show(id));
}

export async function createUser(payload) {
  return apiClient.post(API_ENDPOINTS.users.store, payload);
}

export async function updateUserRequest(id, payload) {
  return apiClient.put(API_ENDPOINTS.users.update(id), payload);
}

export async function deleteUserRequest(id) {
  return apiClient.delete(API_ENDPOINTS.users.delete(id));
}

export async function bulkDeleteUsersRequest(ids) {
  return apiClient.post(API_ENDPOINTS.users.bulkDelete, {
    ids,
  });
}

export async function bulkUpdateUsersStatusRequest(ids, status) {
  return apiClient.post(API_ENDPOINTS.users.bulkStatus, {
    ids,
    status,
  });
}
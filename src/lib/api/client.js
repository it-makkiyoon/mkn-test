import { API_BASE_URL } from "./endpoints";

function buildUrl(path) {
  return `${API_BASE_URL}${path}`;
}

async function parseResponse(response) {
  const contentType = response.headers.get("content-type") || "";

  let data = null;

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const error = new Error(
      data?.message || "API request failed."
    );

    error.status = response.status;
    error.payload = data;

    throw error;
  }

  return data;
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(buildUrl(path), {
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  return parseResponse(response);
}

export async function getCsrfCookie() {
  const response = await fetch(buildUrl("/sanctum/csrf-cookie"), {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to initialize CSRF cookie.");
  }

  return true;
}

export const apiClient = {
  get: (path, options = {}) =>
    apiRequest(path, {
      method: "GET",
      ...options,
    }),

  post: (path, body, options = {}) =>
    apiRequest(path, {
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    }),

  put: (path, body, options = {}) =>
    apiRequest(path, {
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    }),

  patch: (path, body, options = {}) =>
    apiRequest(path, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    }),

  delete: (path, options = {}) =>
    apiRequest(path, {
      method: "DELETE",
      ...options,
    }),
};
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

export const API_ENDPOINTS = {
  csrf: "/sanctum/csrf-cookie",

  auth: {
    requestOtp: "/api/v1/auth/request-otp",
    verifyOtp: "/api/v1/auth/verify-otp",
    logout: "/api/v1/auth/logout",
    me: "/api/v1/auth/me",
    abilities: "/api/v1/auth/abilities",
  },

  users: {
    index: "/api/v1/users",
    show: (id) => `/api/v1/users/${id}`,
    store: "/api/v1/users",
    update: (id) => `/api/v1/users/${id}`,
    destroy: (id) => `/api/v1/users/${id}`,
    bulk: "/api/v1/users/bulk-action",
  },
};
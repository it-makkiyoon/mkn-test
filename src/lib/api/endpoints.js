export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://mkn.makkiyoon.com/api/v1";

export const API_ENDPOINTS = {
  csrf: "/sanctum/csrf-cookie",

  auth: {
    requestOtp: "/auth/request-otp",
    verifyOtp: "/auth/verify-otp",
    logout: "/auth/logout",
    me: "/auth/me",
    abilities: "/auth/abilities",
  },

  users: {
    index: "/users",
    store: "/users",
    show: (id) => `/users/${id}`,
    update: (id) => `/users/${id}`,
    delete: (id) => `/users/${id}`,
    bulkDelete: "/users/bulk/delete",
    bulkStatus: "/users/bulk/status",
  },

  knowledge: {
    categories: {
      index: "/knowledge/categories",
      store: "/knowledge/categories",
      show: (id) => `/knowledge/categories/${id}`,
      update: (id) => `/knowledge/categories/${id}`,
      delete: (id) => `/knowledge/categories/${id}`,
      toggleStatus: (id) => `/knowledge/categories/${id}/toggle-status`,
    },

    documents: {
      index: "/knowledge/documents",
      store: "/knowledge/documents",
      show: (id) => `/knowledge/documents/${id}`,
      update: (id) => `/knowledge/documents/${id}`,
      delete: (id) => `/knowledge/documents/${id}`,
      resync: (id) => `/knowledge/documents/${id}/resync`,
      processingStatus: (id) =>
        `/knowledge/documents/${id}/processing-status`,
      bulkDelete: "/knowledge/documents/bulk/delete",
    },

    sources: {
      index: "/knowledge/sources",
      store: "/knowledge/sources",
      show: (id) => `/knowledge/sources/${id}`,
      update: (id) => `/knowledge/sources/${id}`,
      delete: (id) => `/knowledge/sources/${id}`,
      updateStatus: (id) => `/knowledge/sources/${id}/status`,
    },

    syncLogs: {
      index: "/knowledge/sync-logs",
      show: (id) => `/knowledge/sync-logs/${id}`,
    },
  },

  conversations: {
    index: "/conversations",
    store: "/conversations",
    show: (id) => `/conversations/${id}`,
    update: (id) => `/conversations/${id}`,
    messages: {
      store: (id) => `/conversations/${id}/messages`,
    },
  },
};
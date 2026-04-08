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
    store: "/api/v1/users",
    show: (id) => `/api/v1/users/${id}`,
    update: (id) => `/api/v1/users/${id}`,
    delete: (id) => `/api/v1/users/${id}`,
    bulkDelete: "/api/v1/users/bulk/delete",
    bulkStatus: "/api/v1/users/bulk/status",
  },

  knowledge: {
    categories: {
      index: "/api/v1/knowledge/categories",
      store: "/api/v1/knowledge/categories",
      show: (id) => `/api/v1/knowledge/categories/${id}`,
      update: (id) => `/api/v1/knowledge/categories/${id}`,
      delete: (id) => `/api/v1/knowledge/categories/${id}`,
      toggleStatus: (id) => `/api/v1/knowledge/categories/${id}/toggle-status`,
    },

    documents: {
      index: "/api/v1/knowledge/documents",
      store: "/api/v1/knowledge/documents",
      show: (id) => `/api/v1/knowledge/documents/${id}`,
      update: (id) => `/api/v1/knowledge/documents/${id}`,
      delete: (id) => `/api/v1/knowledge/documents/${id}`,
      resync: (id) => `/api/v1/knowledge/documents/${id}/resync`,
      processingStatus: (id) =>
        `/api/v1/knowledge/documents/${id}/processing-status`,
      bulkDelete: "/api/v1/knowledge/documents/bulk/delete",
    },

sources: {
  index: "/api/v1/knowledge/sources",
  store: "/api/v1/knowledge/sources",
  show: (id) => `/api/v1/knowledge/sources/${id}`,
  update: (id) => `/api/v1/knowledge/sources/${id}`,
  delete: (id) => `/api/v1/knowledge/sources/${id}`,
  updateStatus: (id) => `/api/v1/knowledge/sources/${id}/status`,
},

    syncLogs: {
      index: "/api/v1/knowledge/sync-logs",
      show: (id) => `/api/v1/knowledge/sync-logs/${id}`,
    },
  },

  conversations: {
    index: "/api/v1/conversations",
    store: "/api/v1/conversations",
    show: (id) => `/api/v1/conversations/${id}`,
    update: (id) => `/api/v1/conversations/${id}`,
    messages: {
      store: (id) => `/api/v1/conversations/${id}/messages`,
    },
  },
};

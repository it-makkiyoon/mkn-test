"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  bulkDeleteUsersRequest,
  bulkUpdateUsersStatusRequest,
  createUser,
  deleteUserRequest,
  fetchUsers,
  updateUserRequest,
} from "@/lib/api/users";

const UsersContext = createContext(null);

const ARABIC_ROLE_MAP = {
  admin: "مشرف",
  employee: "موظف",
};

const ARABIC_STATUS_MAP = {
  active: "نشط",
  suspended: "معلق",
  inactive: "غير نشط",
};

const ROLE_TO_API_MAP = {
  مشرف: "admin",
  موظف: "employee",
};

const STATUS_TO_API_MAP = {
  نشط: "active",
  معلق: "suspended",
  "غير نشط": "inactive",
};

function getErrorMessage(err, fallback) {
  return (
    err?.response?.data?.message ||
    err?.payload?.message ||
    err?.message ||
    fallback
  );
}

function getErrorErrors(err) {
  return err?.response?.data?.errors || err?.payload?.errors || null;
}

function normalizeRole(role) {
  if (!role) return "موظف";
  return ARABIC_ROLE_MAP[role] || role;
}

function normalizeStatus(status) {
  if (!status) return "غير نشط";
  return ARABIC_STATUS_MAP[status] || status;
}

function formatLastActive(value) {
  if (!value) return "—";

  try {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("ar-SA", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);
  } catch {
    return "—";
  }
}

function normalizeUser(user) {
  return {
    id: user.id,
    name: user.full_name || user.name || "—",
    email: user.email || "—",
    role: normalizeRole(user.role),
    status: normalizeStatus(user.status),
    lastActive: formatLastActive(user.last_login_at || user.updated_at),
    isAdmin: Boolean(user.is_admin),
    raw: user,
  };
}

function extractUsersPayload(response) {
  const payload = response?.data ?? response;
  const rootData = payload?.data;

  const usersArray = Array.isArray(rootData)
    ? rootData
    : Array.isArray(rootData?.data)
      ? rootData.data
      : Array.isArray(rootData?.items)
        ? rootData.items
        : [];

  const pagination =
    payload?.meta?.pagination ||
    rootData?.pagination ||
    rootData?.meta?.pagination ||
    (rootData &&
    typeof rootData === "object" &&
    "current_page" in rootData &&
    "per_page" in rootData
      ? {
          current_page: rootData.current_page,
          per_page: rootData.per_page,
          total: rootData.total ?? usersArray.length,
          last_page: rootData.last_page ?? 1,
        }
      : null) ||
    payload?.pagination ||
    null;

  return {
    success: payload?.success ?? true,
    message: payload?.message ?? "",
    data: usersArray,
    pagination,
  };
}

export const UsersProvider = ({ children }) => {
  const hasBootstrappedRef = useRef(false);
  const queryRef = useRef({
    page: 1,
    perPage: 25,
    search: "",
    role: undefined,
    status: undefined,
    isAdmin: undefined,
    departmentId: undefined,
    scope: "all",
  });

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 25,
    total: 0,
    last_page: 1,
  });

  const [query, setQuery] = useState({
    page: 1,
    perPage: 25,
    search: "",
    role: undefined,
    status: undefined,
    isAdmin: undefined,
    departmentId: undefined,
    scope: "all",
  });

  useEffect(() => {
    queryRef.current = query;
  }, [query]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const loadUsers = useCallback(async (params = {}) => {
    setIsLoading(true);
    setError(null);

    const currentQuery = queryRef.current;

    const mergedQuery = {
      page: params.page ?? currentQuery.page,
      perPage: params.perPage ?? currentQuery.perPage,
      search: params.search ?? currentQuery.search,
      role: params.role ?? currentQuery.role,
      status: params.status ?? currentQuery.status,
      isAdmin: params.isAdmin ?? currentQuery.isAdmin,
      departmentId: params.departmentId ?? currentQuery.departmentId,
      scope: params.scope ?? currentQuery.scope,
    };

    const effectiveRole =
      mergedQuery.scope === "admins"
        ? "admin"
        : mergedQuery.scope === "employees"
          ? "employee"
          : mergedQuery.role;

    try {
      const response = await fetchUsers({
        page: mergedQuery.page,
        per_page: mergedQuery.perPage,
        search: mergedQuery.search || undefined,
        role: effectiveRole || undefined,
        status: mergedQuery.status || undefined,
        is_admin:
          typeof mergedQuery.isAdmin === "boolean"
            ? mergedQuery.isAdmin
            : undefined,
        department_id: mergedQuery.departmentId || undefined,
      });

      const result = extractUsersPayload(response);

      const normalizedUsers = Array.isArray(result.data)
        ? result.data.map(normalizeUser)
        : [];

      setUsers(normalizedUsers);

      if (result.pagination) {
        setPagination({
          current_page: result.pagination.current_page ?? 1,
          per_page: result.pagination.per_page ?? mergedQuery.perPage ?? 25,
          total: result.pagination.total ?? normalizedUsers.length,
          last_page: result.pagination.last_page ?? 1,
        });
      } else {
        setPagination({
          current_page: 1,
          per_page: normalizedUsers.length || mergedQuery.perPage || 25,
          total: normalizedUsers.length,
          last_page: 1,
        });
      }

      setQuery((prev) => {
        const next = mergedQuery;

        const isSame =
          prev.page === next.page &&
          prev.perPage === next.perPage &&
          prev.search === next.search &&
          prev.role === next.role &&
          prev.status === next.status &&
          prev.isAdmin === next.isAdmin &&
          prev.departmentId === next.departmentId &&
          prev.scope === next.scope;

        return isSame ? prev : next;
      });

      return result;
    } catch (err) {
      const message = getErrorMessage(err, "تعذر تحميل المستخدمين من الخادم.");

      setError(message);
      setUsers([]);
      setPagination({
        current_page: 1,
        per_page: mergedQuery.perPage || 25,
        total: 0,
        last_page: 1,
      });

      setQuery((prev) => {
        const next = mergedQuery;

        const isSame =
          prev.page === next.page &&
          prev.perPage === next.perPage &&
          prev.search === next.search &&
          prev.role === next.role &&
          prev.status === next.status &&
          prev.isAdmin === next.isAdmin &&
          prev.departmentId === next.departmentId &&
          prev.scope === next.scope;

        return isSame ? prev : next;
      });

      return {
        success: false,
        message,
        data: [],
        pagination: null,
      };
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasBootstrappedRef.current) return;

    hasBootstrappedRef.current = true;
    loadUsers();
  }, [loadUsers]);

  const refreshUsers = useCallback(async () => {
    return loadUsers();
  }, [loadUsers]);

  const setSearch = useCallback(
    async (search) => {
      return loadUsers({
        page: 1,
        search,
      });
    },
    [loadUsers],
  );

  const setScope = useCallback(
    async (scope) => {
      return loadUsers({
        page: 1,
        scope,
      });
    },
    [loadUsers],
  );

  const setPage = useCallback(
    async (page) => {
      return loadUsers({
        page,
      });
    },
    [loadUsers],
  );

  const setPerPage = useCallback(
    async (perPage) => {
      return loadUsers({
        page: 1,
        perPage,
      });
    },
    [loadUsers],
  );

  const addUser = useCallback(
    async (newUser) => {
      setIsSubmitting(true);
      setError(null);

      try {
        const payload = {
          full_name: newUser.full_name || newUser.name,
          email: newUser.email,
          role: ROLE_TO_API_MAP[newUser.role] || "employee",
          status: STATUS_TO_API_MAP[newUser.status] || "active",
          is_admin: Boolean(newUser.is_admin ?? newUser.isAdmin ?? false),
        };

        const response = await createUser(payload);

        await loadUsers({
          page: 1,
        });

        return {
          success: true,
          message: response?.data?.message || "تم إنشاء المستخدم بنجاح.",
        };
      } catch (err) {
        const message = getErrorMessage(err, "تعذر إنشاء المستخدم.");

        setError(message);

        return {
          success: false,
          message,
          errors: getErrorErrors(err),
        };
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadUsers],
  );

  const updateUser = useCallback(
    async (updatedUser) => {
      if (!updatedUser?.id) {
        return {
          success: false,
          message: "معرّف المستخدم غير موجود.",
        };
      }

      setIsSubmitting(true);
      setError(null);

      try {
        const payload = {
          full_name: updatedUser.full_name || updatedUser.name,
          email: updatedUser.email,
          role: ROLE_TO_API_MAP[updatedUser.role] || "employee",
          status: STATUS_TO_API_MAP[updatedUser.status] || "active",
          is_admin: Boolean(
            updatedUser.is_admin ?? updatedUser.isAdmin ?? false,
          ),
        };

        const response = await updateUserRequest(updatedUser.id, payload);

        await loadUsers();

        return {
          success: true,
          message: response?.data?.message || "تم تحديث المستخدم بنجاح.",
        };
      } catch (err) {
        const message = getErrorMessage(err, "تعذر تحديث المستخدم.");

        setError(message);

        return {
          success: false,
          message,
          errors: getErrorErrors(err),
        };
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadUsers],
  );

  const deleteUser = useCallback(
    async (userId) => {
      setIsSubmitting(true);
      setError(null);

      try {
        await deleteUserRequest(userId);
        await loadUsers();

        return {
          success: true,
          message: "تم حذف المستخدم بنجاح.",
        };
      } catch (err) {
        const message = getErrorMessage(err, "تعذر حذف المستخدم.");

        setError(message);

        return {
          success: false,
          message,
        };
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadUsers],
  );

  const deleteUsers = useCallback(
    async (userIds) => {
      if (!Array.isArray(userIds) || userIds.length === 0) {
        return {
          success: false,
          message: "لا توجد عناصر محددة للحذف.",
        };
      }

      setIsSubmitting(true);
      setError(null);

      try {
        await bulkDeleteUsersRequest(userIds);
        await loadUsers();

        return {
          success: true,
          message: "تم حذف المستخدمين المحددين بنجاح.",
        };
      } catch (err) {
        const message = getErrorMessage(err, "تعذر حذف المستخدمين المحددين.");

        setError(message);

        return {
          success: false,
          message,
        };
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadUsers],
  );

  const updateUsersStatus = useCallback(
    async (userIds, status) => {
      if (!Array.isArray(userIds) || userIds.length === 0) {
        return {
          success: false,
          message: "لا توجد عناصر محددة للتحديث.",
        };
      }

      const apiStatus =
        STATUS_TO_API_MAP[status] ||
        (["active", "inactive", "suspended"].includes(status)
          ? status
          : "inactive");

      setIsSubmitting(true);
      setError(null);

      try {
        await bulkUpdateUsersStatusRequest(userIds, apiStatus);
        await loadUsers();

        return {
          success: true,
          message: "تم تحديث حالة المستخدمين المحددين بنجاح.",
        };
      } catch (err) {
        const message = getErrorMessage(err, "تعذر تحديث حالة المستخدمين.");

        setError(message);

        return {
          success: false,
          message,
        };
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadUsers],
  );

  const stats = useMemo(() => {
    const totalUsers = pagination.total || users.length;
    const adminsCount = users.filter((user) => user.role === "مشرف").length;
    const activeUsers = users.filter((user) => user.status === "نشط").length;
    const inactiveUsers = users.filter((user) => user.status !== "نشط").length;

    return {
      totalUsers,
      adminsCount,
      activeUsers,
      inactiveUsers,
    };
  }, [pagination.total, users]);

  const value = useMemo(
    () => ({
      users,
      pagination,
      query,
      stats,
      isLoading,
      isSubmitting,
      error,
      loadUsers,
      refreshUsers,
      setSearch,
      setScope,
      setPage,
      setPerPage,
      addUser,
      updateUser,
      deleteUser,
      deleteUsers,
      updateUsersStatus,
    }),
    [
      users,
      pagination,
      query,
      stats,
      isLoading,
      isSubmitting,
      error,
      loadUsers,
      refreshUsers,
      setSearch,
      setScope,
      setPage,
      setPerPage,
      addUser,
      updateUser,
      deleteUser,
      deleteUsers,
      updateUsersStatus,
    ],
  );

  return (
    <UsersContext.Provider value={value}>{children}</UsersContext.Provider>
  );
};

export const useUsers = () => {
  const context = useContext(UsersContext);

  if (!context) {
    throw new Error("useUsers must be used within UsersProvider");
  }

  return context;
};

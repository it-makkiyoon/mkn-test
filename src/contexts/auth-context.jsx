"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  fetchAbilities,
  fetchMe,
  logout as apiLogout,
  requestOtp as apiRequestOtp,
  verifyOtp as apiVerifyOtp,
} from "@/lib/api/auth";

const EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY =
  "makkiyoon_employee_active_conversation_id";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [abilities, setAbilities] = useState({});
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const bootstrapAuth = useCallback(async () => {
    try {
      const meResponse = await fetchMe();
      const mePayload = meResponse?.data ?? null;
      const userData = mePayload?.data ?? mePayload?.user ?? null;

      if (!userData) {
        throw new Error("Unauthenticated");
      }

      setUser(userData);
      setIsAuthenticated(true);

      try {
        const abilitiesResponse = await fetchAbilities();
        const abilitiesPayload = abilitiesResponse?.data ?? null;
        const resolvedAbilities =
          abilitiesPayload?.data ??
          abilitiesPayload?.abilities ??
          abilitiesPayload ??
          {};

        setAbilities(resolvedAbilities);
      } catch {
        setAbilities({});
      }
    } catch {
      setUser(null);
      setAbilities({});
      setIsAuthenticated(false);
    } finally {
      setIsBootstrapping(false);
    }
  }, []);

  useEffect(() => {
    bootstrapAuth();
  }, [bootstrapAuth]);

  const requestOtp = useCallback(async (payload) => {
    setIsLoading(true);
    try {
      return await apiRequestOtp(payload);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verifyOtp = useCallback(
    async (payload) => {
      setIsLoading(true);
      try {
        const response = await apiVerifyOtp(payload);

        await bootstrapAuth();

        return response;
      } finally {
        setIsLoading(false);
      }
    },
    [bootstrapAuth],
  );

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await apiLogout();
    } catch {
      // تجاهل الخطأ هنا لأننا سنفرغ الحالة محليًا على أي حال
    } finally {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(
          EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY,
        );
      }
      setUser(null);
      setAbilities({});
      setIsAuthenticated(false);
      setIsLoading(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      abilities,
      isAuthenticated,
      isBootstrapping,
      isLoading,
      requestOtp,
      verifyOtp,
      logout,
      refreshAuth: bootstrapAuth,
    }),
    [
      user,
      abilities,
      isAuthenticated,
      isBootstrapping,
      isLoading,
      requestOtp,
      verifyOtp,
      logout,
      bootstrapAuth,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}

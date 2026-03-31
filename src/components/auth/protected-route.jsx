"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const { isAuthenticated, isBootstrapping, abilities } = useAuth();
  const hasDashboardAccess = abilities?.dashboard_access === true;

  useEffect(() => {
    if (!isBootstrapping && !isAuthenticated) {
      router.replace("/");
      return;
    }

    if (!isBootstrapping && isAuthenticated && !hasDashboardAccess) {
      router.replace("/");
    }
  }, [isAuthenticated, isBootstrapping, hasDashboardAccess, router]);

  if (isBootstrapping) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-sm text-muted-foreground">
          جاري التحقق من الجلسة...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || !hasDashboardAccess) {
    return null;
  }

  return children;
}

"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  MessageSquareText,
  FileText,
} from "lucide-react";

import { fetchUsers } from "@/lib/api/users";
import { getConversations } from "@/lib/api/conversations";
import { fetchKnowledgeDocuments } from "@/lib/api/knowledge";
import DashboardStatCard from "./dashboard-stat-card";

function formatNumber(value) {
  const numericValue = Number(value ?? 0);

  if (!Number.isFinite(numericValue)) {
    return "0";
  }

  return new Intl.NumberFormat("en-US").format(numericValue);
}

const DashboardStats = () => {
  const [statsData, setStatsData] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalConversations: 0,
    totalDocuments: 0,
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadStats() {
      setIsLoading(true);

      try {
        const [usersResponse, conversationsResponse, documentsResponse] =
          await Promise.allSettled([
            fetchUsers({ per_page: 1000 }),
            getConversations({ per_page: 1000 }),
            fetchKnowledgeDocuments({ per_page: 1000 }),
          ]);

        if (!isMounted) {
          return;
        }

        const users =
          usersResponse.status === "fulfilled"
            ? usersResponse.value?.items ?? []
            : [];

        const conversations =
          conversationsResponse.status === "fulfilled"
            ? conversationsResponse.value?.items ?? []
            : [];

        const documents =
          documentsResponse.status === "fulfilled"
            ? documentsResponse.value?.items ?? []
            : [];

        const activeUsers = users.filter((user) => {
          const status = String(user?.status ?? "").toLowerCase();
          return (
            status === "active" ||
            user?.isActive === true ||
            user?.is_active === true
          );
        }).length;

        setStatsData({
          totalUsers: users.length,
          activeUsers,
          totalConversations: conversations.length,
          totalDocuments: documents.length,
        });
      } catch (error) {
        if (!isMounted) {
          return;
        }

        setStatsData({
          totalUsers: 0,
          activeUsers: 0,
          totalConversations: 0,
          totalDocuments: 0,
        });
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadStats();

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = useMemo(
    () => [
      {
        title: "إجمالي المستخدمين",
        value: isLoading ? "..." : formatNumber(statsData.totalUsers),
        subtitle: isLoading
          ? "جارٍ تحميل بيانات المستخدمين..."
          : "إجمالي المستخدمين المسجلين في النظام",
        icon: Users,
        iconClassName: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      },
      {
        title: "المستخدمون النشطون",
        value: isLoading ? "..." : formatNumber(statsData.activeUsers),
        subtitle: isLoading
          ? "جارٍ تحميل المستخدمين النشطين..."
          : "المستخدمون بحالة نشطة حاليًا",
        icon: UserCheck,
        iconClassName: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      },
      {
        title: "إجمالي المحادثات",
        value: isLoading ? "..." : formatNumber(statsData.totalConversations),
        subtitle: isLoading
          ? "جارٍ تحميل المحادثات..."
          : "إجمالي المحادثات الموجودة في النظام",
        icon: MessageSquareText,
        iconClassName: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
      },
      {
        title: "المستندات المرفوعة",
        value: isLoading ? "..." : formatNumber(statsData.totalDocuments),
        subtitle: isLoading
          ? "جارٍ تحميل المستندات..."
          : "إجمالي مستندات قاعدة المعرفة",
        icon: FileText,
        iconClassName: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      },
    ],
    [isLoading, statsData],
  );

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <DashboardStatCard
          key={stat.title}
          title={stat.title}
          value={stat.value}
          subtitle={stat.subtitle}
          icon={stat.icon}
          iconClassName={stat.iconClassName}
        />
      ))}
    </section>
  );
};

export default DashboardStats;
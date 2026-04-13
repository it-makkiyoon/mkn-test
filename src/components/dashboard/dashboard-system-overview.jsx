"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ServerCog,
  CheckCircle2,
  AlertTriangle,
  Database,
} from "lucide-react";

import { fetchUsers } from "@/lib/api/users";
import { getConversations } from "@/lib/api/conversations";
import { fetchKnowledgeDocuments } from "@/lib/api/knowledge";

function formatNumber(value) {
  const numericValue = Number(value ?? 0);

  if (!Number.isFinite(numericValue)) {
    return "0";
  }

  return new Intl.NumberFormat("en-US").format(numericValue);
}

const DashboardSystemOverview = () => {
  const [overview, setOverview] = useState({
    totalEntities: 0,
    syncedDocuments: 0,
    pendingDocuments: 0,
    systemHealth: "جيد",
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadOverview() {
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

        const syncedDocuments = documents.filter(
          (document) =>
            String(document?.status ?? "").toLowerCase() === "synced" ||
            document?.isChatReady === true,
        ).length;

        const pendingDocuments = Math.max(documents.length - syncedDocuments, 0);

        const hasFailures =
          usersResponse.status === "rejected" ||
          conversationsResponse.status === "rejected" ||
          documentsResponse.status === "rejected";

        setOverview({
          totalEntities: users.length + conversations.length + documents.length,
          syncedDocuments,
          pendingDocuments,
          systemHealth: hasFailures ? "جزئي" : "جيد",
        });
      } catch {
        if (!isMounted) {
          return;
        }

        setOverview({
          totalEntities: 0,
          syncedDocuments: 0,
          pendingDocuments: 0,
          systemHealth: "غير متاح",
        });
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadOverview();

    return () => {
      isMounted = false;
    };
  }, []);

  const cards = useMemo(
    () => [
      {
        title: "إجمالي الكيانات",
        value: isLoading ? "..." : formatNumber(overview.totalEntities),
        description: "مجموع المستخدمين والمحادثات والمستندات",
        icon: Database,
        iconClassName: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
      },
      {
        title: "المستندات المتزامنة",
        value: isLoading ? "..." : formatNumber(overview.syncedDocuments),
        description: "جاهزة للاستخدام داخل النظام الذكي",
        icon: CheckCircle2,
        iconClassName: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      },
      {
        title: "مستندات قيد المعالجة",
        value: isLoading ? "..." : formatNumber(overview.pendingDocuments),
        description: "تحتاج مزامنة أو فهرسة أو مراجعة",
        icon: AlertTriangle,
        iconClassName: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      },
      {
        title: "حالة النظام",
        value: isLoading ? "..." : overview.systemHealth,
        description: "مؤشر مبسط لحالة تكامل مصادر البيانات",
        icon: ServerCog,
        iconClassName: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
      },
    ],
    [isLoading, overview],
  );

  return (
    <section className="p-5 border shadow-sm rounded-2xl bg-card">
      <div className="mb-4">
        <h2 className="text-lg font-semibold">نظرة عامة على النظام</h2>
        <p className="text-sm text-muted-foreground">
          ملخص تشغيلي سريع لحالة البيانات والتكاملات الحالية
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="p-4 border rounded-2xl bg-background/50"
            >
              <div className="flex items-center justify-between mb-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconClassName}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <p className="text-sm text-muted-foreground">{card.title}</p>
              <p className="mt-1 text-2xl font-semibold">{card.value}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default DashboardSystemOverview;
"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, FileText, MessageSquareText, Users } from "lucide-react";

import { fetchUsers } from "@/lib/api/users";
import { getConversations } from "@/lib/api/conversations";
import { fetchKnowledgeDocuments } from "@/lib/api/knowledge";

function formatDate(value) {
  if (!value) {
    return "غير متوفر";
  }

  try {
    return new Intl.DateTimeFormat("ar-SA", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return "غير متوفر";
  }
}

function getUserDate(user) {
  return user?.updatedAt ?? user?.updated_at ?? user?.createdAt ?? user?.created_at ?? null;
}

function getConversationDate(item) {
  return item?.updatedAt ?? item?.updated_at ?? item?.createdAt ?? item?.created_at ?? null;
}

function getDocumentDate(item) {
  return item?.updatedAt ?? item?.updated_at ?? item?.uploadedAt ?? item?.createdAt ?? item?.created_at ?? null;
}

const DashboardRecentActivity = () => {
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadRecentActivity() {
      setIsLoading(true);

      try {
        const [usersResponse, conversationsResponse, documentsResponse] =
          await Promise.allSettled([
            fetchUsers({ per_page: 5 }),
            getConversations({ per_page: 5 }),
            fetchKnowledgeDocuments({ per_page: 5 }),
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

        const normalizedActivities = [
          ...users.slice(0, 3).map((user) => ({
            id: `user-${user.id}`,
            title: `تم تحديث المستخدم: ${user?.fullName ?? user?.name ?? "مستخدم"}`,
            subtitle: "نشاط من قسم المستخدمين",
            date: getUserDate(user),
            icon: Users,
            iconClassName: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
          })),
          ...conversations.slice(0, 3).map((conversation) => ({
            id: `conversation-${conversation.id}`,
            title: `محادثة جديدة: ${conversation?.title ?? "بدون عنوان"}`,
            subtitle: "نشاط من قسم المحادثات",
            date: getConversationDate(conversation),
            icon: MessageSquareText,
            iconClassName: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
          })),
          ...documents.slice(0, 3).map((document) => ({
            id: `document-${document.id}`,
            title: `مستند معرفة: ${document?.title ?? document?.fileName ?? "بدون عنوان"}`,
            subtitle: "نشاط من قاعدة المعرفة",
            date: getDocumentDate(document),
            icon: FileText,
            iconClassName: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
          })),
        ]
          .filter((item) => item.id)
          .sort((a, b) => {
            const aTime = a.date ? new Date(a.date).getTime() : 0;
            const bTime = b.date ? new Date(b.date).getTime() : 0;
            return bTime - aTime;
          })
          .slice(0, 6);

        setActivities(normalizedActivities);
      } catch {
        if (!isMounted) {
          return;
        }

        setActivities([]);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadRecentActivity();

    return () => {
      isMounted = false;
    };
  }, []);

  const content = useMemo(() => {
    if (isLoading) {
      return (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-3 border rounded-xl animate-pulse"
            >
              <div className="w-10 h-10 rounded-xl bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="w-2/3 h-4 rounded bg-muted" />
                <div className="w-1/3 h-3 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (activities.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-10 text-center border rounded-2xl bg-muted/20">
          <div className="flex items-center justify-center w-12 h-12 mb-3 rounded-2xl bg-primary/10 text-primary">
            <Activity className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold">لا توجد نشاطات حديثة</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            ستظهر هنا آخر التحديثات من المستخدمين والمحادثات والمعرفة
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {activities.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.id}
              className="flex items-center gap-3 p-3 transition-colors border rounded-xl hover:bg-muted/30"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.iconClassName}`}
              >
                <Icon className="w-5 h-5" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.subtitle}</p>
              </div>

              <div className="text-xs text-muted-foreground whitespace-nowrap">
                {formatDate(item.date)}
              </div>
            </div>
          );
        })}
      </div>
    );
  }, [activities, isLoading]);

  return (
    <section className="p-5 border shadow-sm rounded-2xl bg-card">
      <div className="mb-4">
        <h2 className="text-lg font-semibold">النشاطات الأخيرة</h2>
        <p className="text-sm text-muted-foreground">
          آخر التحديثات الحقيقية من أقسام النظام
        </p>
      </div>

      {content}
    </section>
  );
};

export default DashboardRecentActivity;
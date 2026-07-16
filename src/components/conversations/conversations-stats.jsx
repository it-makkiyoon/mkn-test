"use client";

import { MessageSquare, Archive, Activity, Users } from "lucide-react";

export default function ConversationsStats({ conversations, statistics }) {
  const fallbackStats = {
    users: new Set(
      conversations.map((item) => item.userId).filter((userId) => userId != null),
    ).size,
    total: conversations.length,
    active: conversations.filter((item) => item.status === "active").length,
    archived: conversations.filter((item) => item.status === "archived").length,
  };
  const stats = statistics ?? fallbackStats;

  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">عدد المستخدمين</span>
          <Users className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-3xl font-semibold">{stats.users}</p>
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">إجمالي المحادثات</span>
          <MessageSquare className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-3xl font-semibold">{stats.total}</p>
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">الجلسات النشطة</span>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-3xl font-semibold">{stats.active}</p>
      </div>

      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">المؤرشفة</span>
          <Archive className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-3xl font-semibold">{stats.archived}</p>
      </div>

    </section>
  );
}

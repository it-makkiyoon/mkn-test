"use client";

import { MessageSquare, AlertTriangle, Archive, Activity } from "lucide-react";

export default function ConversationsStats({ conversations }) {
  const stats = {
    total: conversations.length,
    active: conversations.filter((item) => item.status === "active").length,
    archived: conversations.filter((item) => item.status === "archived").length,
    flagged: conversations.filter((item) => item.status === "flagged").length,
  };

  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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

      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">المعلّمة للمراجعة</span>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        </div>
        <p className="text-3xl font-semibold">{stats.flagged}</p>
      </div>
    </section>
  );
}
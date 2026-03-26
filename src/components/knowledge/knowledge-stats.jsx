"use client";

import { BookOpenText, FolderTree, Link2, RefreshCcw } from "lucide-react";
import { useKnowledge } from "@/components/knowledge/knowledge-provider";

export default function KnowledgeStats() {
  const { stats } = useKnowledge();

  const cards = [
    {
      title: "إجمالي المستندات",
      value: stats.totalDocuments,
      description: "عدد المستندات الحالية داخل قاعدة المعرفة",
      icon: BookOpenText,
    },
    {
      title: "التصنيفات النشطة",
      value: stats.activeCategories,
      description: "عدد التصنيفات المفعلة المستخدمة لتنظيم المعرفة",
      icon: FolderTree,
    },
    {
      title: "مصادر البيانات المتصلة",
      value: stats.connectedSources,
      description: "عدد مصادر البيانات الجاهزة للإدخال إلى النظام",
      icon: Link2,
    },
    {
      title: "عمليات بحاجة للمراجعة",
      value: stats.failedDocuments,
      description: "مستندات فشلت في المعالجة أو تحتاج إعادة مزامنة",
      icon: RefreshCcw,
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="rounded-2xl border bg-card p-5 shadow-sm"
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {card.title}
              </span>

              <div className="flex h-10 w-10 items-center justify-center rounded-2xl border bg-muted/40">
                <Icon className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-3xl font-semibold tracking-tight">
                {card.value}
              </div>

              <p className="text-xs leading-6 text-muted-foreground">
                {card.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
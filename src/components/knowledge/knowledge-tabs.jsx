"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const tabs = [
  {
    label: "المستندات",
    href: "/knowledge",
    match: ["/knowledge", "/knowledge/documents"],
  },
  {
    label: "التصنيفات",
    href: "/knowledge/categories",
    match: ["/knowledge/categories"],
  },
  {
    label: "مصادر البيانات",
    href: "/knowledge/data-sources",
    match: ["/knowledge/data-sources"],
  },
  {
    label: "حالة المزامنة",
    href: "/knowledge/sync-status",
    match: ["/knowledge/sync-status"],
  },
];

export default function KnowledgeTabs() {
  const pathname = usePathname();

  return (
    <div className="rounded-2xl border bg-card p-2 shadow-sm">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const isActive = tab.match.includes(pathname);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "inline-flex items-center rounded-xl px-4 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
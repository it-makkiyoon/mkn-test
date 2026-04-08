"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

const tabs = [
  {
    label: "جميع المحادثات",
    href: "/conversations",
    filter: "all",
  },
  {
    label: "الجلسات النشطة",
    href: "/conversations/active",
    filter: "active",
  },
  {
    label: "المؤرشفة",
    href: "/conversations/archived",
    filter: "archived",
  },
  {
    label: "المعلّمة",
    href: "/conversations/flagged",
    filter: "flagged",
  },
  {
    label: "المغلقة",
    href: "/conversations/closed",
    filter: "closed",
  },
];

export default function ConversationsTabs({ activeFilter }) {
  return (
    <section className="p-3 border shadow-sm rounded-2xl bg-card">
      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const isActive = tab.filter === activeFilter;

          return (
            <Button
              key={tab.href}
              asChild
              variant={isActive ? "default" : "outline"}
              className="rounded-xl"
            >
              <Link href={tab.href}>{tab.label}</Link>
            </Button>
          );
        })}
      </div>
    </section>
  );
}
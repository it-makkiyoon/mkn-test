"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { title: "جميع المستخدمين", href: "/users" },
  { title: "المشرفون", href: "/users/admins" },
  { title: "الموظفون", href: "/users/employees" },
  { title: "الأدوار والصلاحيات", href: "/users/roles" },
];

const UsersTabs = () => {
  const pathname = usePathname();

  return (
    <div className="overflow-x-auto rounded-2xl border bg-card p-2 shadow-sm">
      <div className="flex min-w-max items-center gap-2">
        {tabs.map((tab) => {
          const isActive = pathname === tab.href;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {tab.title}
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default UsersTabs;
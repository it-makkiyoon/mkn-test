"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  MessagesSquare,
  BookOpen,
  ClipboardList,
  BarChart3,
  Bell,
  History,
  Settings,
  ChevronDown,
} from "lucide-react";

const menuSections = [
  {
    title: "لوحة التحكم",
    href: "/dashboard",
    icon: LayoutDashboard,
    items: [
      { title: "نظرة عامة", href: "/dashboard/overview" },
      { title: "التحليلات", href: "/dashboard/analytics" },
      { title: "حالة النظام المباشرة", href: "/dashboard/live-status" },
    ],
  },
  {
    title: "إدارة المستخدمين",
    href: "/users",
    icon: Users,
    items: [
      { title: "جميع المستخدمين", href: "/users" },
      { title: "المشرفون", href: "/users/admins" },
      { title: "الموظفون", href: "/users/employees" },
      { title: "الأدوار والصلاحيات", href: "/users/roles" },
    ],
  },
  {
    title: "المحادثات",
    href: "/conversations",
    icon: MessagesSquare,
    items: [
      { title: "جميع المحادثات", href: "/conversations" },
      { title: "الجلسات النشطة", href: "/conversations/active" },
      { title: "الجلسات المؤرشفة", href: "/conversations/archived" },
      { title: "المحادثات المعلّمة", href: "/conversations/flagged" },
    ],
  },
  {
    title: "قاعدة المعرفة",
    href: "/knowledge",
    icon: BookOpen,
    items: [
      { title: "المستندات", href: "/knowledge/documents" },
      { title: "التصنيفات", href: "/knowledge/categories" },
      { title: "مصادر البيانات", href: "/knowledge/data-sources" },
      { title: "حالة المزامنة", href: "/knowledge/sync-status" },
    ],
  },
  {
    title: "الطلبات",
    href: "/orders",
    icon: ClipboardList,
    items: [
      { title: "جميع الطلبات", href: "/orders" },
      { title: "الطلبات المفتوحة", href: "/orders/open" },
      { title: "قيد المعالجة", href: "/orders/in-progress" },
      { title: "الطلبات المنجزة", href: "/orders/completed" },
    ],
  },
  {
    title: "التقارير",
    href: "/reports",
    icon: BarChart3,
    items: [
      { title: "تقارير الاستخدام", href: "/reports/usage" },
      { title: "إحصائيات المحادثات", href: "/reports/conversations" },
      { title: "أداء النظام", href: "/reports/system-performance" },
      { title: "تصدير التقارير", href: "/reports/export" },
    ],
  },
  {
    title: "الإشعارات",
    href: "/notifications",
    icon: Bell,
    items: [
      { title: "جميع الإشعارات", href: "/notifications" },
      { title: "الإعلانات", href: "/notifications/announcements" },
      { title: "تنبيهات النظام", href: "/notifications/system-alerts" },
    ],
  },
  {
    title: "سجل النشاط",
    href: "/activity-log",
    icon: History,
    items: [
      { title: "عمليات المشرفين", href: "/activity-log/admin-actions" },
      { title: "سجل تسجيل الدخول", href: "/activity-log/logins" },
      { title: "سجلات الأمان", href: "/activity-log/security" },
    ],
  },
  {
    title: "الإعدادات",
    href: "/settings",
    icon: Settings,
    items: [
      { title: "الإعدادات العامة", href: "/settings/general" },
      { title: "إعدادات الذكاء الاصطناعي", href: "/settings/ai" },
      { title: "التكاملات", href: "/settings/integrations" },
      { title: "الأمان", href: "/settings/security" },
      { title: "النسخ الاحتياطي", href: "/settings/backup" },
    ],
  },
];

const ENABLED_ROUTES = new Set([
  "/dashboard",
  "/users",
  "/users/admins",
  "/users/employees",
  "/conversations",
  "/conversations/active",
  "/conversations/archived",
  "/conversations/flagged",
  "/conversations/closed",
  "/knowledge",
  "/knowledge/documents",
  "/knowledge/categories",
]);

export default function SidebarContent() {
  const pathname = usePathname();
  const router = useRouter();
  const [openSection, setOpenSection] = useState(null);

  useEffect(() => {
    const activeSection = menuSections.find(
      (section) =>
        pathname === section.href || pathname.startsWith(`${section.href}/`),
    );

    if (activeSection) {
      setOpenSection(activeSection.href);
    }
  }, [pathname]);

  const toggleSection = (id) => {
    setOpenSection((prev) => (prev === id ? null : id));
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center h-16 px-6 border-b">
        <span className="text-lg font-bold">Admin Panel</span>
      </div>

      <div className="flex-1 p-4 overflow-y-auto">
        <nav className="space-y-4">
          {menuSections.map((section) => {
            const Icon = section.icon;
            const isOpen = openSection === section.href;
            const isSectionActive =
              pathname === section.href ||
              pathname.startsWith(`${section.href}/`);

            return (
              <div key={section.href} className="space-y-2">
                <div
                  className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                    isSectionActive
                      ? "bg-primary/10 text-primary"
                      : "text-foreground hover:bg-muted"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(section.href)}
                    className="flex items-center justify-center w-8 h-8 rounded-md hover:bg-background/70"
                    aria-label={`تبديل قائمة ${section.title}`}
                  >
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => router.push(section.href)}
                    className="flex items-center flex-1 gap-3 text-start"
                  >
                    <Icon className="w-6 h-6" strokeWidth={1.0} />
                    <span className="flex-1 text-start">{section.title}</span>
                  </button>
                </div>

                {isOpen && (
                  <div className="space-y-1">
                    {section.items.map((item) => {
                      const isEnabled = ENABLED_ROUTES.has(item.href);
                      const isItemActive = pathname === item.href;

                      return isEnabled ? (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={`flex items-center gap-2 rounded-md px-3 py-1.5 pr-10 text-sm font-medium transition-colors ${
                            isItemActive
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isItemActive
                                ? "bg-primary-foreground"
                                : "bg-muted-foreground/70"
                            }`}
                          />
                          <span>{item.title}</span>
                        </Link>
                      ) : (
                        <button
                          key={item.href}
                          type="button"
                          disabled
                          className="flex w-full cursor-not-allowed items-center gap-2 rounded-md px-3 py-1.5 pr-10 text-sm font-medium text-muted-foreground/50"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40" />
                          <span>{item.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

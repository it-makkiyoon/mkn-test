import {
  Users,
  UserCheck,
  MessageSquareText,
  FileText,
} from "lucide-react";

import DashboardStatCard from "./dashboard-stat-card";

const stats = [
  {
    title: "إجمالي المستخدمين",
    value: "1,248",
    subtitle: "ارتفاع +12% مقارنة بالشهر الماضي",
    icon: Users,
    iconClassName: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  {
    title: "المستخدمون النشطون",
    value: "864",
    subtitle: "نشطون خلال آخر 7 أيام",
    icon: UserCheck,
    iconClassName: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "إجمالي المحادثات",
    value: "3,942",
    subtitle: "تمت معالجتها عبر النظام الذكي",
    icon: MessageSquareText,
    iconClassName: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  {
    title: "المستندات المرفوعة",
    value: "216",
    subtitle: "ضمن قاعدة المعرفة الحالية",
    icon: FileText,
    iconClassName: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
];

const DashboardStats = () => {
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
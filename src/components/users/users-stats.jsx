"use client";

import { ShieldCheck, Users2, UserCheck, UserX } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useUsers } from "./users-provider";

const UsersStats = () => {
  const { stats, isLoading } = useUsers();

  const cards = [
    {
      title: "إجمالي المستخدمين",
      value: stats.totalUsers,
      icon: Users2,
      iconClassName: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      title: "المشرفون",
      value: stats.adminsCount,
      icon: ShieldCheck,
      iconClassName: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },
    {
      title: "الحسابات النشطة",
      value: stats.activeUsers,
      icon: UserCheck,
      iconClassName: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      title: "الحسابات غير النشطة",
      value: stats.inactiveUsers,
      icon: UserX,
      iconClassName: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((stat) => {
        const Icon = stat.icon;

        return (
          <Card key={stat.title} className="border shadow-sm rounded-2xl">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>
                  <h3 className="text-2xl font-semibold tracking-tight">
                    {isLoading ? (
  <span className="inline-block w-5 h-5 border-2 rounded-full animate-spin border-primary border-t-transparent" />
) : (
  stat.value
)}
                  </h3>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconClassName}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
};

export default UsersStats;
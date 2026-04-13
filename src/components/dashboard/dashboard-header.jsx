"use client";

import { LayoutDashboard } from "lucide-react";

const DashboardHeader = () => {
  return (
    <div className="flex flex-col gap-4 p-5 border shadow-sm rounded-2xl bg-card md:flex-row md:items-center md:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary">
            <LayoutDashboard className="w-5 h-5" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              لوحة التحكم
            </h1>
            <p className="text-sm text-muted-foreground">
              نظرة عامة سريعة على أداء النظام والمستخدمين والنشاطات الأخيرة
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">نظرة تشغيلية فقط</span>
      </div>
    </div>
  );
};

export default DashboardHeader;

"use client";

import { Button } from "@/components/ui/button";
import { Plus, LayoutDashboard } from "lucide-react";

const DashboardHeader = () => {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm md:flex-row md:items-center md:justify-between">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <LayoutDashboard className="h-5 w-5" />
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
        <Button className="gap-2 rounded-xl">
          <Plus className="h-4 w-4" />
          إضافة مستخدم
        </Button>
      </div>
    </div>
  );
};

export default DashboardHeader;
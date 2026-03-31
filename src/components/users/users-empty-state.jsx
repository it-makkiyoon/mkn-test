"use client";

import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const UsersEmptyState = ({
  title = "لا يوجد مستخدمون",
  description = "لم يتم العثور على أي مستخدمين مطابقين للفلاتر الحالية.",
  actionLabel = "إضافة مستخدم جديد",
  onAction,
  showAction = true,
}) => {
  return (
    <div className="p-8 text-center border border-dashed shadow-sm rounded-2xl bg-card">
      <div className="flex items-center justify-center mx-auto h-14 w-14 rounded-2xl bg-muted">
        <Users className="h-7 w-7 text-muted-foreground" />
      </div>

      <div className="mt-4 space-y-2">
        <h3 className="text-lg font-semibold text-foreground">{title}</h3>
        <p className="max-w-md mx-auto text-sm text-muted-foreground">
          {description}
        </p>
      </div>

      {showAction && typeof onAction === "function" ? (
        <div className="mt-6">
          <Button onClick={onAction}>{actionLabel}</Button>
        </div>
      ) : null}
    </div>
  );
};

export default UsersEmptyState;
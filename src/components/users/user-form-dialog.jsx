"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const ROLE_OPTIONS = [
  { value: "employee", label: "موظف" },
  { value: "admin", label: "مشرف" },
  { value: "super_admin", label: "مدير أعلى" },
];

const STATUS_OPTIONS = [
  { value: "active", label: "نشط" },
  { value: "inactive", label: "غير نشط" },
  { value: "suspended", label: "معلّق" },
];

const buildInitialState = (data = null) => ({
  name: data?.name || data?.full_name || "",
  full_name: data?.full_name || data?.name || "",
  email: data?.email || "",
  role: data?.role || "employee",
  status: data?.status || "active",
  is_admin: Boolean(data?.is_admin ?? false),
});

const UserFormDialog = ({
  open,
  onOpenChange,
  mode = "create",
  initialData = null,
  onSubmit,
}) => {
  const [formData, setFormData] = useState(buildInitialState());

  useEffect(() => {
    if (!open) return;

    if (mode === "edit" && initialData) {
      setFormData(buildInitialState(initialData));
      return;
    }

    setFormData(buildInitialState());
  }, [mode, initialData, open]);

  const handleChange = (field, value) => {
    setFormData((prev) => {
      const next = {
        ...prev,
        [field]: value,
      };

      if (field === "role") {
        next.is_admin = value === "admin" || value === "super_admin";
      }

      if (field === "is_admin" && value === false) {
        next.role = "employee";
      }

      return next;
    });
  };

  const handleSubmit = async () => {
    if (!formData.full_name || !formData.email) return;

    const payload = {
      name: formData.name || formData.full_name,
      full_name: formData.full_name,
      email: formData.email,
      role: formData.role,
      status: formData.status,
      is_admin: formData.is_admin,
    };

    const result = await onSubmit(payload);

    if (result?.success) {
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {mode === "edit" ? "تعديل المستخدم" : "إضافة مستخدم جديد"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">الاسم الكامل</label>
            <Input
              value={formData.full_name}
              onChange={(e) => handleChange("full_name", e.target.value)}
              placeholder="أدخل الاسم الكامل"
              className="rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">الاسم المختصر (اختياري)</label>
            <Input
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="أدخل الاسم المختصر"
              className="rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">البريد الإلكتروني</label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="أدخل البريد الإلكتروني"
              className="rounded-xl"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">الدور</label>
              <select
                value={formData.role}
                onChange={(e) => handleChange("role", e.target.value)}
                className="flex w-full h-10 px-3 text-sm border rounded-xl bg-background"
              >
                {ROLE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">الحالة</label>
              <select
                value={formData.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className="flex w-full h-10 px-3 text-sm border rounded-xl bg-background"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={formData.is_admin}
              onChange={(e) => handleChange("is_admin", e.target.checked)}
            />
            صلاحية دخول لوحة التحكم
          </label>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => onOpenChange(false)}
            >
              إلغاء
            </Button>
            <Button className="rounded-xl" onClick={handleSubmit}>
              {mode === "edit" ? "حفظ التعديلات" : "إضافة المستخدم"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UserFormDialog;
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

const UserFormDialog = ({
  open,
  onOpenChange,
  mode = "create",
  initialData = null,
  onSubmit,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "موظف",
    status: "نشط",
  });

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setFormData({
        name: initialData.name || "",
        email: initialData.email || "",
        role: initialData.role || "موظف",
        status: initialData.status || "نشط",
      });
    } else {
      setFormData({
        name: "",
        email: "",
        role: "موظف",
        status: "نشط",
      });
    }
  }, [mode, initialData, open]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = () => {
    if (!formData.name || !formData.email) return;

    onSubmit(formData);
    onOpenChange(false);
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
            <label className="text-sm font-medium">الاسم</label>
            <Input
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              placeholder="أدخل اسم المستخدم"
              className="rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">البريد الإلكتروني</label>
            <Input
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
                className="flex h-10 w-full rounded-xl border bg-background px-3 text-sm"
              >
                <option value="مشرف">مشرف</option>
                <option value="موظف">موظف</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">الحالة</label>
              <select
                value={formData.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className="flex h-10 w-full rounded-xl border bg-background px-3 text-sm"
              >
                <option value="نشط">نشط</option>
                <option value="معلق">معلق</option>
                <option value="غير نشط">غير نشط</option>
              </select>
            </div>
          </div>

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
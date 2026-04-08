"use client";

import { useEffect, useMemo, useState } from "react";
import { useKnowledge } from "@/components/knowledge/knowledge-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SOURCE_TYPES = [
  { value: "manual_upload", label: "Manual Upload" },
  { value: "google_drive", label: "Google Drive" },
  { value: "api", label: "API" },
];

const SOURCE_STATUSES = [
  { value: "connected", label: "متصل" },
  { value: "disconnected", label: "غير متصل" },
  { value: "error", label: "خطأ" },
];

export default function KnowledgeSourceDialog({
  open,
  onOpenChange,
  mode = "create", // create | edit
  initialData = null,
}) {
  const { createDataSource, updateDataSource } = useKnowledge();

  const isEditMode = mode === "edit";
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    sourceType: "manual_upload",
    status: "connected",
  });

  useEffect(() => {
    if (!open) return;

    setForm({
      name: initialData?.name || "",
      sourceType: initialData?.sourceType?.toLowerCase?.() || "manual_upload",
      status: initialData?.status || "connected",
    });

    setError("");
  }, [open, initialData]);

  const dialogTitle = useMemo(() => {
    return isEditMode ? "تعديل مصدر البيانات" : "إضافة مصدر بيانات جديد";
  }, [isEditMode]);

  const submitLabel = useMemo(() => {
    return isEditMode ? "حفظ التعديلات" : "إضافة المصدر";
  }, [isEditMode]);

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      setError("");

      if (!form.name.trim()) {
        setError("اسم مصدر البيانات مطلوب.");
        return;
      }

      const payload = {
        name: form.name.trim(),
        sourceType: form.sourceType,
        status: form.status,
      };

      const result = isEditMode
        ? await updateDataSource(initialData?.id, payload)
        : await createDataSource(payload);

      if (!result?.success) {
        setError(result.message || "حدث خطأ غير متوقع.");
        return;
      }

      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[560px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
        </DialogHeader>

        <div className="py-2 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="source-name">اسم المصدر</Label>
            <Input
              id="source-name"
              dir="rtl"
              value={form.name}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  name: event.target.value,
                }))
              }
              placeholder="مثال: Google Drive"
            />
          </div>

          <div className="space-y-2">
            <Label>نوع المصدر</Label>
            <Select
              value={form.sourceType}
              onValueChange={(value) =>
                setForm((prev) => ({
                  ...prev,
                  sourceType: value,
                }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر نوع المصدر" />
              </SelectTrigger>
              <SelectContent>
                {SOURCE_TYPES.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isEditMode ? (
            <div className="space-y-2">
              <Label>الحالة</Label>
              <Select
                value={form.status}
                onValueChange={(value) =>
                  setForm((prev) => ({
                    ...prev,
                    status: value,
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="اختر الحالة" />
                </SelectTrigger>
                <SelectContent>
                  {SOURCE_STATUSES.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          {error ? (
            <div className="px-4 py-3 text-sm text-red-700 border border-red-200 rounded-2xl bg-red-50 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
              {error}
            </div>
          ) : null}
        </div>

        <DialogFooter className="gap-2 sm:justify-start">
          <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "جارٍ الحفظ..." : submitLabel}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            إلغاء
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

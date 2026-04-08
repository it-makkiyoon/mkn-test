"use client";

import { useEffect, useMemo, useState } from "react";
import { useKnowledge } from "@/components/knowledge/knowledge-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

function buildSlug(value = "") {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w\u0600-\u06FF-]/g, "");
}

export default function KnowledgeCategoryDialog({
  open,
  onOpenChange,
  mode = "create", // create | edit
  initialData = null,
}) {
  const { createCategory, updateCategory } = useKnowledge();

  const isEditMode = mode === "edit";
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    isActive: true,
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setForm({
      name: initialData?.name || "",
      slug: initialData?.slug || "",
      description: initialData?.description || "",
      isActive: initialData?.isActive ?? true,
    });

    setError("");
  }, [open, initialData]);

  const dialogTitle = useMemo(() => {
    return isEditMode ? "تعديل التصنيف" : "إضافة تصنيف جديد";
  }, [isEditMode]);

  const submitLabel = useMemo(() => {
    return isEditMode ? "حفظ التعديلات" : "إضافة التصنيف";
  }, [isEditMode]);

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      setError("");
      if (!form.name.trim()) {
        setError("اسم التصنيف مطلوب.");
        return;
      }

      const payload = {
        name: form.name,
        slug: form.slug || buildSlug(form.name),
        description: form.description,
        isActive: form.isActive,
      };

      const result = isEditMode
        ? await updateCategory(initialData?.id, payload)
        : await createCategory(payload);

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
            <Label htmlFor="category-name">اسم التصنيف</Label>
            <Input
              id="category-name"
              dir="rtl"
              value={form.name}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  name: event.target.value,
                  slug:
                    !isEditMode || !prev.slug
                      ? buildSlug(event.target.value)
                      : prev.slug,
                }))
              }
              placeholder="مثال: الموارد البشرية"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category-slug">المعرف (Slug)</Label>
            <Input
              id="category-slug"
              dir="ltr"
              value={form.slug}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  slug: buildSlug(event.target.value),
                }))
              }
              placeholder="human-resources"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category-description">الوصف</Label>
            <Input
              id="category-description"
              dir="rtl"
              value={form.description}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
              placeholder="وصف مختصر للتصنيف"
            />
          </div>

          <div className="flex items-center justify-between px-4 py-3 border rounded-2xl bg-muted/30">
            <div className="space-y-1">
              <p className="text-sm font-medium">تفعيل التصنيف</p>
              <p className="text-xs text-muted-foreground">
                التصنيفات غير النشطة لا تُستخدم كخيار افتراضي للمستندات الجديدة.
              </p>
            </div>

            <Switch
              checked={form.isActive}
              onCheckedChange={(checked) =>
                setForm((prev) => ({
                  ...prev,
                  isActive: checked,
                }))
              }
            />
          </div>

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
          >
            إلغاء
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

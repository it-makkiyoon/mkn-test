"use client";

import { useEffect, useMemo, useState } from "react";
import { useKnowledge } from "@/components/knowledge/knowledge-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const DOCUMENT_STATUSES = [
  { value: "draft", label: "مسودة" },
  { value: "pending", label: "قيد الانتظار" },
  { value: "processing", label: "قيد المعالجة" },
  { value: "synced", label: "تمت المزامنة" },
  { value: "failed", label: "فشل" },
];

const FILE_TYPES = [
  { value: "docx", label: "DOCX" },
  { value: "txt", label: "TXT" },
];

export default function KnowledgeDocumentDialog({
  open,
  onOpenChange,
  mode = "create", // create | edit
  initialData = null,
}) {
  const { createDocument, updateDocument, categoriesWithCounts } =
    useKnowledge();

  const isEditMode = mode === "edit";

  const activeCategories = useMemo(
    () => categoriesWithCounts.filter((item) => item.isActive),
    [categoriesWithCounts],
  );

  const fallbackCategoryId =
    initialData?.categoryId ||
    activeCategories[0]?.id ||
    categoriesWithCounts[0]?.id ||
    "";

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);

  const [form, setForm] = useState({
    title: "",
    fileName: "",
    fileType: "docx",
    categoryId: "",
    status: "draft",
    chunksCount: 0,
    fileSize: 0,
    errorMessage: "",
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;

    setForm({
      title: initialData?.title || "",
      fileName: initialData?.fileName || "",
      fileType: initialData?.fileType || "docx",
      categoryId: initialData?.categoryId || fallbackCategoryId,
      status: initialData?.status || "draft",
      chunksCount: initialData?.chunksCount ?? 0,
      fileSize: initialData?.fileSize ?? 0,
      errorMessage: initialData?.errorMessage || "",
    });

    setError("");
    setSelectedFile(null);
  }, [open, initialData, fallbackCategoryId]);

  const dialogTitle = useMemo(() => {
    return isEditMode ? "تعديل المستند" : "إضافة مستند جديد";
  }, [isEditMode]);

  const submitLabel = useMemo(() => {
    return isEditMode ? "حفظ التعديلات" : "إضافة المستند";
  }, [isEditMode]);

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);
      setError("");

      if (!form.title.trim()) {
        setError("عنوان المستند مطلوب.");
        return;
      }

      if (!form.categoryId) {
        setError("يرجى اختيار تصنيف للمستند.");
        return;
      }

      if (!isEditMode && !selectedFile) {
        setError("يرجى اختيار ملف فعلي للرفع.");
        return;
      }

      const payload = {
        title: form.title.trim(),
        categoryId: form.categoryId,
        status: form.status,
      };

      if (!isEditMode && selectedFile) {
        payload.file = selectedFile;
      }

      const result = isEditMode
        ? await updateDocument(initialData?.id, payload)
        : await createDocument(payload);

      if (!result.success) {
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
      <DialogContent className="sm:max-w-[620px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-5 py-2 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="document-title">عنوان المستند</Label>
            <Input
              id="document-title"
              dir="rtl"
              value={form.title}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  title: event.target.value,
                }))
              }
              placeholder="مثال: سياسة الموارد البشرية"
            />
          </div>

          {isEditMode ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="document-file-name">اسم الملف</Label>
                <Input
                  id="document-file-name"
                  dir="ltr"
                  value={form.fileName}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      fileName: event.target.value,
                    }))
                  }
                  placeholder="hr-policy.docx"
                />
              </div>

              <div className="space-y-2">
                <Label>نوع الملف</Label>
                <Select
                  value={form.fileType}
                  onValueChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      fileType: value,
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر نوع الملف" />
                  </SelectTrigger>
                  <SelectContent>
                    {FILE_TYPES.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          ) : (
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="document-file-upload">رفع الملف</Label>
              <Input
                id="document-file-upload"
                type="file"
                accept=".txt,.docx"
                onChange={(event) => {
                  const file = event.target.files?.[0] || null;

                  setSelectedFile(file);

                  setForm((prev) => ({
                    ...prev,
                    fileName: file?.name || "",
                    fileType: file?.name?.toLowerCase().endsWith(".txt")
                      ? "txt"
                      : "docx",
                    fileSize: file?.size || 0,
                  }));
                }}
              />
              {form.fileName ? (
                <p className="text-xs text-muted-foreground">
                  الملف المختار: {form.fileName}
                </p>
              ) : null}
            </div>
          )}

          <div className="space-y-2">
            <Label>التصنيف</Label>
            <Select
              value={form.categoryId}
              onValueChange={(value) =>
                setForm((prev) => ({
                  ...prev,
                  categoryId: value,
                }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر التصنيف" />
              </SelectTrigger>
              <SelectContent>
                {categoriesWithCounts.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.name}
                    {!item.isActive ? " (مخفي)" : ""}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>الحالة الحالية</Label>
            <Select
              value={form.status}
              onValueChange={(value) =>
                setForm((prev) => ({
                  ...prev,
                  status: value,
                  chunksCount:
                    value === "synced" && !prev.chunksCount
                      ? 12
                      : prev.chunksCount,
                  errorMessage: value !== "failed" ? "" : prev.errorMessage,
                }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر الحالة" />
              </SelectTrigger>
              <SelectContent>
                {DOCUMENT_STATUSES.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="document-file-size">حجم الملف (Byte)</Label>
            <Input
              id="document-file-size"
              type="number"
              dir="ltr"
              value={form.fileSize}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  fileSize: event.target.value,
                }))
              }
              placeholder="248000"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="document-chunks">عدد الـ Chunks</Label>
            <Input
              id="document-chunks"
              type="number"
              dir="ltr"
              value={form.chunksCount}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  chunksCount: event.target.value,
                }))
              }
              placeholder="42"
              disabled={form.status !== "synced"}
            />
          </div>

          {form.status === "failed" ? (
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="document-error-message">رسالة الخطأ</Label>
              <Input
                id="document-error-message"
                dir="rtl"
                value={form.errorMessage}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    errorMessage: event.target.value,
                  }))
                }
                placeholder="مثال: فشل استخراج النص من الملف"
              />
            </div>
          ) : null}

          {error ? (
            <div className="px-4 py-3 text-sm text-red-700 border border-red-200 md:col-span-2 rounded-2xl bg-red-50 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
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

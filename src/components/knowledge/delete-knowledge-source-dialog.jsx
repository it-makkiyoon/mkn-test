"use client";

import { useEffect, useState } from "react";
import { useKnowledge } from "@/components/knowledge/knowledge-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function DeleteKnowledgeSourceDialog({
  open,
  onOpenChange,
  source = null,
}) {
  const { deleteDataSource } = useKnowledge();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setError("");
    }
  }, [open]);

  const handleDelete = async () => {
    if (!source) return;

    try {
      setIsSubmitting(true);
      setError("");

      const result = await deleteDataSource(source.id);

      if (!result?.success) {
        setError(result.message || "تعذر حذف مصدر البيانات.");
        return;
      }

      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>حذف مصدر البيانات</DialogTitle>
        </DialogHeader>

        <div className="py-2 space-y-4">
          <p className="text-sm leading-7 text-muted-foreground">
            هل أنت متأكد من حذف مصدر البيانات{" "}
            <span className="font-medium text-foreground">
              {source?.name || "—"}
            </span>
            ؟
          </p>

          <div className="px-4 py-3 text-sm border rounded-2xl bg-muted/30 text-muted-foreground">
            إذا كان المصدر مرتبطًا بمستندات حالية، فقد يتم رفض الحذف من الخادم
            حتى يتم فك الارتباط أو حذف المستندات المرتبطة أولًا.
          </div>

          {error ? (
            <div className="px-4 py-3 text-sm text-red-700 border border-red-200 rounded-2xl bg-red-50 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
              {error}
            </div>
          ) : null}
        </div>

        <DialogFooter className="gap-2 sm:justify-start">
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isSubmitting}
          >
            {isSubmitting ? "جارٍ الحذف..." : "حذف المصدر"}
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

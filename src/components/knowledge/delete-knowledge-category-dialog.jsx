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

export default function DeleteKnowledgeCategoryDialog({
  open,
  onOpenChange,
  category = null,
}) {
  const { deleteCategory } = useKnowledge();
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setError("");
    }
  }, [open]);

  const handleDelete = () => {
    if (!category) return;

    const result = deleteCategory(category.id);

    if (!result.success) {
      setError(result.message || "تعذر حذف التصنيف.");
      return;
    }

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>حذف التصنيف</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <p className="text-sm leading-7 text-muted-foreground">
            هل أنت متأكد من حذف التصنيف{" "}
            <span className="font-medium text-foreground">
              {category?.name || "—"}
            </span>
            ؟
          </p>

          <div className="rounded-2xl border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
            إذا كان التصنيف مرتبطًا بمستندات حالية، فسيتم منع الحذف حتى يتم نقل
            المستندات أو حذفها أولًا.
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
              {error}
            </div>
          ) : null}
        </div>

        <DialogFooter className="gap-2 sm:justify-start">
          <Button type="button" variant="destructive" onClick={handleDelete}>
            حذف التصنيف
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
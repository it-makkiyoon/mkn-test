"use client";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export default function DeleteKnowledgeItemsDialog({
  open,
  onOpenChange,
  count = 1,
  onConfirm,
}) {
  const isBulk = count > 1;

  const handleConfirm = () => {
    onConfirm?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader className="space-y-2 text-right">
          <DialogTitle className="text-lg font-semibold">
            {isBulk ? "تأكيد حذف العناصر المحددة" : "تأكيد حذف العنصر"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <p className="text-sm leading-7 text-muted-foreground">
            {isBulk
              ? `هل أنت متأكد من حذف ${count} عناصر من قاعدة المعرفة؟ لا يمكن التراجع عن هذه العملية بعد التنفيذ.`
              : "هل أنت متأكد من حذف هذا العنصر من قاعدة المعرفة؟ لا يمكن التراجع عن هذه العملية بعد التنفيذ."}
          </p>

          <div className="rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive">
            هذا الإجراء سيؤدي إلى إزالة البيانات من العرض الحالي مباشرة.
          </div>
        </div>

        <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-start">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl"
          >
            إلغاء
          </Button>

          <Button
            variant="destructive"
            onClick={handleConfirm}
            className="rounded-xl"
          >
            {isBulk ? "حذف العناصر المحددة" : "حذف العنصر"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
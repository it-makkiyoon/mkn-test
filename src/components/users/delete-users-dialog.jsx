"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const DeleteUsersDialog = ({
  open,
  onOpenChange,
  selectedCount = 0,
  onConfirm,
}) => {
  const handleConfirm = () => {
    onConfirm?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>تأكيد حذف المستخدمين المحددين</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            هل أنت متأكد من حذف{" "}
            <span className="font-semibold text-foreground">
              {selectedCount}
            </span>{" "}
            مستخدم؟
            <br />
            لا يمكن التراجع عن هذا الإجراء.
          </p>

          <div className="flex items-center justify-end gap-2">
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => onOpenChange(false)}
            >
              إلغاء
            </Button>

            <Button
              variant="destructive"
              className="rounded-xl"
              onClick={handleConfirm}
            >
              تأكيد الحذف
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteUsersDialog;
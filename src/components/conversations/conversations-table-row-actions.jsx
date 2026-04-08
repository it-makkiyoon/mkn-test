"use client";

import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function ConversationsTableRowActions({
  conversation,
  onViewDetails,
  onArchive,
  onUnarchive,
  onFlag,
  onUnflag,
  onClose,
  onTogglePin,
}) {
  const isPinned = conversation.pinned ?? conversation.is_pinned ?? false;
  const isFlagged = conversation.isFlagged ?? conversation.is_flagged ?? false;
  const isArchived = conversation.status === "archived";
  const isClosed = conversation.status === "closed";

  return (
    <div className="flex justify-end">
      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 px-3 h-9 rounded-xl"
          >
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-56 rounded-xl">
          <DropdownMenuItem onClick={() => onViewDetails(conversation)}>
            عرض التفاصيل
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => onTogglePin?.(conversation.id)}>
            {isPinned ? "إلغاء التثبيت" : "تثبيت"}
          </DropdownMenuItem>

          {isArchived ? (
            <DropdownMenuItem onClick={() => onUnarchive(conversation.id)}>
              إلغاء الأرشفة
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={() => onArchive(conversation.id)}>
              أرشفة
            </DropdownMenuItem>
          )}

          {isFlagged ? (
            <DropdownMenuItem onClick={() => onUnflag(conversation.id)}>
              إزالة العلامة
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={() => onFlag(conversation.id)}>
              تعليم للمراجعة
            </DropdownMenuItem>
          )}

          {!isClosed && (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onClose(conversation.id)}
            >
              إغلاق
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
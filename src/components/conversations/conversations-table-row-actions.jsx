"use client";

import { Button } from "@/components/ui/button";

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
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        className="rounded-lg"
        onClick={() => onViewDetails(conversation)}
      >
        عرض التفاصيل
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="rounded-lg"
        onClick={() => onTogglePin?.(conversation.id)}
      >
        {(conversation.pinned ?? conversation.is_pinned)
          ? "إلغاء التثبيت"
          : "تثبيت"}
      </Button>

      {conversation.status !== "archived" ? (
        <Button
          variant="outline"
          size="sm"
          className="rounded-lg"
          onClick={() => onArchive(conversation.id)}
        >
          أرشفة
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="rounded-lg"
          onClick={() => onUnarchive(conversation.id)}
        >
          إلغاء الأرشفة
        </Button>
      )}

      {!conversation.isFlagged ? (
        <Button
          variant="outline"
          size="sm"
          className="rounded-lg"
          onClick={() => onFlag(conversation.id)}
        >
          تعليم للمراجعة
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="rounded-lg"
          onClick={() => onUnflag(conversation.id)}
        >
          إزالة العلامة
        </Button>
      )}

      {conversation.status !== "closed" && (
        <Button
          variant="ghost"
          size="sm"
          className="rounded-lg"
          onClick={() => onClose(conversation.id)}
        >
          إغلاق
        </Button>
      )}
    </div>
  );
}

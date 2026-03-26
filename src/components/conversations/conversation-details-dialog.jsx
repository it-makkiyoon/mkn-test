"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const statusLabels = {
  active: "نشطة",
  archived: "مؤرشفة",
  flagged: "معلّمة",
  closed: "مغلقة",
};

const statusBadgeVariants = {
  active: "default",
  archived: "secondary",
  flagged: "destructive",
  closed: "outline",
};

const priorityLabels = {
  low: "منخفضة",
  medium: "متوسطة",
  high: "مرتفعة",
};

const priorityBadgeVariants = {
  low: "secondary",
  medium: "outline",
  high: "destructive",
};

function formatDateTime(value) {
  return new Date(value).toLocaleString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ConversationDetailsDialog({
  conversation,
  open,
  onOpenChange,
  onArchive,
  onUnarchive,
  onFlag,
  onUnflag,
  onClose,
}) {
  if (!conversation) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-hidden rounded-2xl p-0 sm:max-w-5xl">
        <div className="flex h-full flex-col">
          <DialogHeader className="border-b px-6 py-5 text-right">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <DialogTitle className="text-xl font-semibold">
                  {conversation.title}
                </DialogTitle>

                <Badge variant={statusBadgeVariants[conversation.status] || "outline"}>
                  {statusLabels[conversation.status] || conversation.status}
                </Badge>

                <Badge
                  variant={
                    priorityBadgeVariants[conversation.priority] || "outline"
                  }
                >
                  أولوية {priorityLabels[conversation.priority] || conversation.priority}
                </Badge>
              </div>

              <DialogDescription className="text-right text-sm">
                {conversation.conversationNumber} • {conversation.userName} •{" "}
                {conversation.department}
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="grid max-h-[calc(90vh-96px)] gap-6 overflow-y-auto px-6 py-5 lg:grid-cols-[320px_1fr]">
            {/* Side Info */}
            <div className="space-y-4">
              <div className="rounded-2xl border bg-muted/30 p-4">
                <h3 className="mb-3 font-semibold">معلومات المحادثة</h3>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">رقم المحادثة</span>
                    <span className="font-medium">{conversation.conversationNumber}</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">المستخدم</span>
                    <span className="font-medium">{conversation.userName}</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">القسم</span>
                    <span className="font-medium">{conversation.department}</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">النوع</span>
                    <span className="font-medium">{conversation.type}</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">عدد الرسائل</span>
                    <span className="font-medium">{conversation.messages.length}</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">بداية الجلسة</span>
                    <span className="text-xs font-medium">
                      {formatDateTime(conversation.startedAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">آخر تحديث</span>
                    <span className="text-xs font-medium">
                      {formatDateTime(conversation.lastMessageAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border bg-card p-4">
                <h3 className="mb-2 font-semibold">ملخص المحادثة</h3>
                <p className="text-sm leading-7 text-muted-foreground">
                  {conversation.summary}
                </p>
              </div>

              <div className="rounded-2xl border bg-card p-4">
                <h3 className="mb-3 font-semibold">إجراءات سريعة</h3>

                <div className="flex flex-wrap gap-2">
                  {conversation.status !== "archived" ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onArchive(conversation.id)}
                    >
                      أرشفة
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onUnarchive(conversation.id)}
                    >
                      إلغاء الأرشفة
                    </Button>
                  )}

                  {!conversation.isFlagged ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onFlag(conversation.id)}
                    >
                      تعليم للمراجعة
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onUnflag(conversation.id)}
                    >
                      إزالة العلامة
                    </Button>
                  )}

                  {conversation.status !== "closed" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onClose(conversation.id)}
                    >
                      إغلاق
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="space-y-4">
              <div className="rounded-2xl border bg-card p-4 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold">سجل الرسائل</h3>
                  <span className="text-sm text-muted-foreground">
                    {conversation.messages.length} رسائل
                  </span>
                </div>

                <div className="space-y-3">
                  {conversation.messages.map((message) => {
                    const isUser = message.role === "user";

                    return (
                      <div
                        key={message.id}
                        className={`flex ${isUser ? "justify-start" : "justify-end"}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl border px-4 py-3 shadow-sm ${
                            isUser
                              ? "bg-muted/40"
                              : "bg-primary/10 text-foreground"
                          }`}
                        >
                          <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{isUser ? "المستخدم" : "المساعد الذكي"}</span>
                            <span>•</span>
                            <span>{formatDateTime(message.createdAt)}</span>
                          </div>

                          <p className="text-sm leading-7">{message.content}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
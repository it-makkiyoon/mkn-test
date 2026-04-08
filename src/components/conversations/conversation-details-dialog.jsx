"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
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

function formatDateTime(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function normalizeMessages(conversation) {
  if (Array.isArray(conversation?.messages)) {
    return conversation.messages;
  }

  if (Array.isArray(conversation?.message_history)) {
    return conversation.message_history;
  }

  if (Array.isArray(conversation?.chat_messages)) {
    return conversation.chat_messages;
  }

  return [];
}

export default function ConversationDetailsDialog({
  conversation,
  open,
  onOpenChange,
  isLoading = false,
  onArchive,
  onUnarchive,
  onFlag,
  onUnflag,
  onClose,
}) {
  if (!conversation) return null;

  const messages = normalizeMessages(conversation);

  const isFlagged =
    conversation.isFlagged ??
    conversation.is_flagged ??
    conversation.status === "flagged" ??
    false;

  const summary =
    conversation.summary ||
    conversation.preview ||
    "لا يوجد ملخص متاح لهذه المحادثة حالياً.";

  const displayTitle = conversation.title || "بدون عنوان";

  const displayConversationNumber =
    conversation.conversationNumber ||
    conversation.conversation_number ||
    conversation.id ||
    "—";

  const displayUser =
    conversation.userName ||
    conversation.user_name ||
    conversation.user?.name ||
    conversation.customer_name ||
    "—";

  const displayDepartment =
    conversation.department ||
    conversation.department_name ||
    conversation.department?.name ||
    "—";

  const displayType =
    conversation.type || conversation.channel || conversation.source || "—";

  const createdAt =
    conversation.startedAt ||
    conversation.started_at ||
    conversation.createdAt ||
    conversation.created_at ||
    null;

  const updatedAt =
    conversation.lastMessageAt ||
    conversation.last_message_at ||
    conversation.updatedAt ||
    conversation.updated_at ||
    createdAt;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-hidden rounded-2xl p-0 sm:max-w-5xl">
        <div className="flex flex-col h-full">
          <DialogHeader className="px-6 py-5 text-right border-b">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="text-xl font-semibold">
                    {displayTitle}
                  </DialogTitle>

                  <Badge
                    variant={
                      statusBadgeVariants[conversation.status] || "outline"
                    }
                  >
                    {statusLabels[conversation.status] ||
                      conversation.status ||
                      "—"}
                  </Badge>

                  {isFlagged && <Badge variant="outline">للمراجعة</Badge>}

                  {(conversation.priority || conversation.priority_level) && (
                    <Badge variant="secondary">
                      {conversation.priority || conversation.priority_level}
                    </Badge>
                  )}
                </div>
              </div>

              <DialogDescription className="text-sm text-right">
                {displayConversationNumber} • {displayUser} •{" "}
                {displayDepartment}
              </DialogDescription>
            </div>
          </DialogHeader>

          <div className="grid max-h-[calc(90vh-96px)] gap-6 overflow-hidden px-6 py-5 lg:grid-cols-[320px_1fr]">
            {/* Side Info */}
            <div className="space-y-4">
              <div className="p-4 border rounded-2xl bg-muted/30">
                <h3 className="mb-3 font-semibold text-right">
                  معلومات المحادثة
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">رقم المحادثة</span>
                    <span className="font-medium">
                      {displayConversationNumber}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">المستخدم</span>
                    <span className="font-medium">{displayUser}</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">القسم</span>
                    <span className="font-medium">{displayDepartment}</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">النوع</span>
                    <span className="font-medium">{displayType}</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">عدد الرسائل</span>
                    <span className="font-medium">{messages.length}</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">بداية الجلسة</span>
                    <span className="text-xs font-medium">
                      {formatDateTime(createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">آخر تحديث</span>
                    <span className="text-xs font-medium">
                      {formatDateTime(updatedAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 border rounded-2xl bg-card">
                <h3 className="mb-2 font-semibold text-right">ملخص المحادثة</h3>
                <p className="text-sm leading-7 text-muted-foreground">
                  {summary}
                </p>
              </div>

              <div className="p-4 border rounded-2xl bg-card">
                <h3 className="mb-3 font-semibold text-right">إجراءات سريعة</h3>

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

                  {!isFlagged ? (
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
                      variant="destructive"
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
            <div className="min-h-0 space-y-4">
              <div className="flex flex-col h-full min-h-0 p-4 border shadow-sm rounded-2xl bg-card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">سجل الرسائل</h3>
                  <span className="text-sm text-muted-foreground">
                    {messages.length} رسائل
                  </span>
                </div>

                                <div className="flex-1 min-h-0 pr-1 overflow-y-auto">
                  {isLoading ? (
                    <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed bg-muted/20 p-6">
                      <div className="flex items-center gap-3 px-4 py-2 border rounded-full shadow-sm bg-background">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-sm font-medium">
                          جاري تحميل تفاصيل المحادثة...
                        </span>
                      </div>
                    </div>
                  ) : messages.length > 0 ? (
                    <div className="space-y-3">
                      {messages.map((message, index) => {
                        const senderType =
                          message.role ||
                          message.sender_type ||
                          message.sender ||
                          "user";

                        const isUser =
                          senderType === "user" || senderType === "customer";

                        const messageTime =
                          message.createdAt ||
                          message.created_at ||
                          message.timestamp ||
                          null;

                        const messageContent =
                          message.content ||
                          message.body ||
                          message.message ||
                          "—";

                        return (
                          <div
                            key={message.id || index}
                            className="flex justify-start"
                          >
                            <div
                              className={`max-w-[85%] rounded-2xl border px-4 py-3 shadow-sm ${
                                isUser
                                  ? "bg-primary/10 text-foreground"
                                  : "bg-muted/40"
                              }`}
                            >
                              <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                                <span>{isUser ? "المستخدم" : "المساعد الذكي"}</span>
                                <span>•</span>
                                <span>{formatDateTime(messageTime)}</span>
                              </div>

                              <p className="text-sm leading-7">{messageContent}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-6 text-sm text-center border border-dashed rounded-2xl text-muted-foreground">
                      لا توجد رسائل متاحة لعرضها في هذه المحادثة حالياً.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

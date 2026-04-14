"use client";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ClipboardPenLine,
  MessageSquare,
  MoreHorizontal,
  Pin,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export default function EmployeeSidebarContent({
  conversations = [],
  activeConversationId = null,
  onSelectConversation,
  onNewConversation,
  onTogglePinConversation,
  onDeleteConversation,
  isLoadingHistory = false,
  isBusy = false,
}) {
  const sortedConversations = useMemo(() => {
    return [...conversations].sort((a, b) => {
      const aTime = a?.updatedAt ? new Date(a.updatedAt).getTime() : 0;
      const bTime = b?.updatedAt ? new Date(b.updatedAt).getTime() : 0;
      return bTime - aTime;
    });
  }, [conversations]);

  const pinnedChats = sortedConversations.filter((chat) => chat?.pinned);
  const otherChats = sortedConversations.filter((chat) => !chat?.pinned);
  const totalChatsCount = sortedConversations.length;
  const hasConversationActions =
    typeof onTogglePinConversation === "function" ||
    typeof onDeleteConversation === "function";
  const [pendingDeleteChat, setPendingDeleteChat] = useState(null);
  const [otherChatsPage, setOtherChatsPage] = useState(1);

  const MAX_PINNED_CHATS = 10;
  const OTHER_CHATS_PER_PAGE = 10;

  const totalOtherChatsPages = Math.max(
    1,
    Math.ceil(otherChats.length / OTHER_CHATS_PER_PAGE),
  );

  const safeOtherChatsPage = Math.min(otherChatsPage, totalOtherChatsPages);

  const paginatedOtherChats = otherChats.slice(
    (safeOtherChatsPage - 1) * OTHER_CHATS_PER_PAGE,
    safeOtherChatsPage * OTHER_CHATS_PER_PAGE,
  );

  useEffect(() => {
    if (otherChatsPage > totalOtherChatsPages) {
      setOtherChatsPage(totalOtherChatsPages);
    }
  }, [otherChatsPage, totalOtherChatsPages]);

  const formatRelativeTime = (value) => {
    if (!value) return "";

    const date = new Date(value);
    const timestamp = date.getTime();

    if (Number.isNaN(timestamp)) return "";

    const diffMs = Date.now() - timestamp;
    const diffMinutes = Math.floor(diffMs / 60000);

    if (diffMinutes < 1) return "الآن";
    if (diffMinutes < 60) return `منذ ${diffMinutes} د`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `منذ ${diffHours} س`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `منذ ${diffDays} ي`;

    return date.toLocaleDateString("ar-SA");
  };

  const ChatActionsMenu = ({ chat }) => {
    const hasReachedPinnedLimit = pinnedChats.length >= MAX_PINNED_CHATS;
    const canTogglePin =
      typeof onTogglePinConversation === "function" &&
      !isBusy &&
      (chat?.pinned || !hasReachedPinnedLimit);

    const canDelete = typeof onDeleteConversation === "function" && !isBusy;

    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            disabled={isBusy}
            variant="ghost"
            size="icon"
            className={`h-8 w-8 cursor-pointer rounded-lg transition-opacity data-[state=open]:opacity-100 disabled:cursor-not-allowed disabled:opacity-40 ${
              chat?.id === activeConversationId
                ? "opacity-100"
                : "opacity-0 group-hover:opacity-100"
            }`}
          >
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" className="w-48 rounded-xl">
          <DropdownMenuItem
            className="rounded-lg cursor-pointer"
            disabled={!canTogglePin}
            onClick={() => onTogglePinConversation?.(chat)}
          >
            <Pin className="ml-2" />
            <span>
              {chat?.pinned
                ? "إلغاء التثبيت"
                : pinnedChats.length >= MAX_PINNED_CHATS
                  ? "الحد الأقصى للتثبيت 10"
                  : "تثبيت المحادثة"}
            </span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            className="rounded-lg cursor-pointer text-destructive focus:text-destructive"
            disabled={!canDelete}
            onClick={() => setPendingDeleteChat(chat)}
          >
            <Trash2 className="ml-2" />
            <span>حذف المحادثة</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  };

  const ChatRow = ({ chat, showPin = false }) => {
    const isActive = chat.id === activeConversationId;
    const chatTimeLabel = formatRelativeTime(chat.updatedAt || chat.createdAt);
    const chatPreview =
      typeof chat.preview === "string" ? chat.preview.trim() : "";

    return (
      <div
        className={`group flex items-center gap-2 rounded-xl px-2 py-1 transition-colors ${
          isActive
            ? "bg-primary/12 ring-1 ring-primary/15 shadow-sm dark:bg-primary/8"
            : "bg-primary/5 hover:bg-primary/8 dark:bg-transparent dark:hover:bg-muted/70"
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectConversation?.(chat)}
          className={`flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-right text-sm transition-colors active:scale-[0.99] ${
            isActive
              ? "font-light text-primary dark:font-semibold dark:text-foreground"
              : "font-light text-primary hover:text-primary dark:text-muted-foreground dark:hover:text-foreground"
          }`}
        >
          <MessageSquare
            className={`w-4 h-4 shrink-0 self-start mt-0.5 ${
              isActive
                ? "text-primary"
                : "text-primary dark:text-muted-foreground"
            }`}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex-1 line-clamp-1">
                {chat.title || "محادثة جديدة"}
              </span>

              {chatTimeLabel ? (
                <span
                  className={`shrink-0 text-[10px] ${
                    isActive
                      ? "text-primary/80"
                      : "text-primary/70 dark:text-muted-foreground"
                  }`}
                >
                  {chatTimeLabel}
                </span>
              ) : null}
            </div>

            {chatPreview ? (
              <p
                className={`mt-0.5 line-clamp-1 text-[11px] ${
                  isActive
                    ? "text-primary/70"
                    : "text-primary/65 dark:text-muted-foreground/90"
                }`}
              >
                {chatPreview}
              </p>
            ) : null}
          </div>

          {showPin && (
            <div className="flex items-center justify-center w-6 h-6 rounded-md shrink-0 bg-primary/10 text-primary">
              <Pin className="h-3.5 w-3.5 fill-current" />
            </div>
          )}
        </button>

        {hasConversationActions ? <ChatActionsMenu chat={chat} /> : null}
      </div>
    );
  };

  const SectionHeader = ({ title, icon = null }) => (
    <div className="flex items-center gap-2 px-3 mb-2">
      {icon && <div className="text-muted-foreground">{icon}</div>}
      <span className="text-xs font-semibold tracking-wide text-muted-foreground">
        {title}
      </span>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex items-center justify-center h-16 gap-3 px-4 border-b">
        <div className="flex items-center gap-3">
          <Image
            src="/images/logo_01.svg"
            alt="Makkiyoon AI Logo"
            width={60}
            height={60}
            className="shrink-0"
            priority
          />
          <p className="text-3xl font-semibold tracking-tight text-[#c7a954] dark:text-foreground pt-2">
            Makkiyoon AI
          </p>
        </div>
      </div>

      <div className="flex-1 px-3 py-4 overflow-y-auto">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onNewConversation?.()}
            disabled={isBusy}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-right text-sm font-medium bg-primary text-white transition-colors hover:bg-primary/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-transparent dark:text-foreground dark:hover:bg-muted"
          >
            <ClipboardPenLine
              className="text-white shadow w-7 h-7 shrink-0 dark:text-current"
              strokeWidth={1.0}
            />
            <span className="flex-1">
              {isBusy ? "يرجى الانتظار..." : "محادثة جديدة"}
            </span>
          </button>
        </div>

        <div className="mt-6">
          <SectionHeader
            title={
              totalChatsCount > 0
                ? `إجمالي المحادثات  (${totalChatsCount})`
                : "اجمالي المحادثات"
            }
          />

          {isLoadingHistory ? (
            <div className="px-2 py-2 space-y-3">
              <div className="h-16 border rounded-2xl bg-card animate-pulse" />
              <div className="h-16 border rounded-2xl bg-card animate-pulse" />
              <div className="h-16 border rounded-2xl bg-card animate-pulse" />
              <div className="h-16 border rounded-2xl bg-card animate-pulse" />
            </div>
          ) : sortedConversations.length === 0 ? (
            <div className="px-4 py-6 text-sm text-center border border-dashed rounded-2xl text-muted-foreground">
              لا توجد محادثات بعد
            </div>
          ) : (
            <>
              {pinnedChats.length > 0 && (
                <div className="mb-6">
                  <SectionHeader
                    title={`المحادثات المثبتة (${pinnedChats.length})`}
                    icon={<Pin className="h-3.5 w-3.5" />}
                  />

                  <div className="space-y-1">
                    {pinnedChats.map((chat) => (
                      <ChatRow key={chat.id} chat={chat} showPin />
                    ))}
                  </div>
                </div>
              )}

              {otherChats.length > 0 && (
                <div>
                  {pinnedChats.length > 0 && (
                    <SectionHeader
                      title={`بقية المحادثات (${otherChats.length})`}
                    />
                  )}

                  <div className="space-y-1">
                    {paginatedOtherChats.map((chat) => (
                      <ChatRow key={chat.id} chat={chat} />
                    ))}
                  </div>

                  {otherChats.length > OTHER_CHATS_PER_PAGE && (
                    <div className="flex items-center justify-between px-3 pt-3">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="rounded-lg text-primary border-primary/20 hover:text-primary"
                        disabled={safeOtherChatsPage >= totalOtherChatsPages}
                        onClick={() =>
                          setOtherChatsPage((prev) =>
                            Math.min(prev + 1, totalOtherChatsPages),
                          )
                        }
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>

                      <div className="flex items-center gap-1">
                        {Array.from(
                          { length: totalOtherChatsPages },
                          (_, index) => index + 1,
                        ).map((pageNumber) => {
                          const isActivePage =
                            pageNumber === safeOtherChatsPage;

                          return (
                            <Button
                              key={pageNumber}
                              type="button"
                              variant={isActivePage ? "default" : "outline"}
                              size="icon"
                              className={`cursor-pointer h-8 w-8 rounded-lg text-xs ${
                                isActivePage
                                  ? "bg-primary/8 text-primary   hover:bg-primary/12"
                                  : "text-primary border-0  hover:text-primary"
                              }`}
                              onClick={() => setOtherChatsPage(pageNumber)}
                            >
                              {pageNumber}
                            </Button>
                          );
                        })}
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="rounded-lg text-primary border-primary/20 hover:text-primary"
                        disabled={safeOtherChatsPage <= 1}
                        onClick={() =>
                          setOtherChatsPage((prev) => Math.max(prev - 1, 1))
                        }
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {pendingDeleteChat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/30">
          <div className="w-full max-w-sm p-5 border shadow-xl rounded-3xl bg-background">
            <h3 className="text-base font-semibold text-right">
              تأكيد حذف المحادثة
            </h3>
            <p className="mt-2 text-sm text-right text-muted-foreground">
              هل أنت متأكد من حذف هذه المحادثة؟
            </p>

            <div className="flex gap-2 mt-5">
              <Button
                variant="outline"
                className="flex-1 cursor-pointer rounded-xl"
                onClick={() => setPendingDeleteChat(null)}
              >
                إلغاء
              </Button>

              <Button
                variant="destructive"
                className="flex-1 cursor-pointer rounded-xl"
                onClick={() => {
                  onDeleteConversation?.(pendingDeleteChat);
                  setPendingDeleteChat(null);
                }}
              >
                حذف
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

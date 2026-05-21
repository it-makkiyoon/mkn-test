"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import {
  createConversation,
  getConversation,
  getConversations,
  sendConversationMessage,
  updateConversation,
} from "@/lib/api/conversations";
import EmployeeSidebar from "./employee-sidebar";
import EmployeeNavbar from "./employee-navbar";
import ChatWelcome from "../chat/chat-welcome";
import ChatMessages from "../chat/chat-messages";
import ChatInput from "../chat/chat-input";
const EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY =
  "makkiyoon_employee_active_conversation_id";
const SUPPORTED_WORKFLOW_ACTIONS = new Set([
  "compose_email",
  "improve_draft",
  "cancel_mail",
  "compose_mail",
]);

export default function EmployeeShell() {
  const { user, isAuthenticated, isBootstrapping } = useAuth();
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [conversationLoadError, setConversationLoadError] = useState("");

  const [
    hasAutoOpenedInitialConversation,
    setHasAutoOpenedInitialConversation,
  ] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadConversations = async () => {
      if (isBootstrapping) return;
      if (!isAuthenticated) {
        setIsLoadingHistory(false);
        setIsLoadingConversation(false);
        setConversations([]);
        setConversationId(null);
        setMessages([]);
        setConversationLoadError("");
        setHasAutoOpenedInitialConversation(true);

        if (typeof window !== "undefined") {
          window.localStorage.removeItem(
            EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY,
          );
        }

        return;
      }
      try {
        const response = await getConversations({ mine: 1 });
        const items = response?.items ?? [];

        if (!mounted) return;

        setConversations(items);

        setConversationId(null);
        setMessages([]);
        setConversationLoadError("");
        setHasAutoOpenedInitialConversation(true);
      } catch {
        if (!mounted) return;
        setConversations([]);
        window.localStorage.removeItem(
          EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY,
        );
        setConversationLoadError("");
        setHasAutoOpenedInitialConversation(true);
      } finally {
        if (mounted) {
          setIsLoadingHistory(false);
        }
      }
    };

    loadConversations();

    return () => {
      mounted = false;
    };
  }, [isAuthenticated, isBootstrapping]);

  const handleSelectConversation = async (conversation) => {
    if (
      !conversation?.id ||
      isLoadingConversation ||
      isSending ||
      conversation.id === conversationId
    ) {
      return;
    }

    setConversationLoadError("");
    setIsLoadingConversation(true);

    try {
      const response = await getConversation(conversation.id);
      const item = response?.item;

      if (!item) {
        throw new Error("Conversation not found");
      }

      setConversationId(item.id);
      window.localStorage.setItem(
        EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY,
        String(item.id),
      );
      setMessages(item.messages ?? []);

      setConversations((prev) => {
        const filtered = prev.filter((entry) => entry.id !== item.id);
        return [item, ...filtered];
      });
    } catch {
      setConversationLoadError("تعذر تحميل هذه المحادثة حاليًا.");
    } finally {
      setIsLoadingConversation(false);
    }
  };

  const handleNewConversation = () => {
    if (isSending || isLoadingConversation) return;
    setConversationLoadError("");
    setConversationId(null);
    window.localStorage.removeItem(EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY);
    setMessages([]);
    setHasAutoOpenedInitialConversation(true);
  };

  const handleTogglePinConversation = async (conversation) => {
    if (!conversation?.id || isSending || isLoadingConversation) return;

    const nextPinned = !conversation.pinned;

    setConversations((prev) =>
      prev.map((item) =>
        item.id === conversation.id ? { ...item, pinned: nextPinned } : item,
      ),
    );

    try {
      const response = await updateConversation(conversation.id, {
        is_pinned: nextPinned,
      });

      const updated = response?.item ?? null;

      if (updated) {
        setConversations((prev) =>
          prev.map((item) => (item.id === updated.id ? updated : item)),
        );
      }
    } catch {
      setConversations((prev) =>
        prev.map((item) =>
          item.id === conversation.id
            ? { ...item, pinned: conversation.pinned }
            : item,
        ),
      );
    }
  };

  const handleDeleteConversation = (conversation) => {
    if (!conversation?.id || isSending || isLoadingConversation) return;

    const isActive = conversation.id === conversationId;

    setConversations((prev) =>
      prev.filter((item) => item.id !== conversation.id),
    );

    if (isActive) {
      setConversationId(null);
      setMessages([]);
      window.localStorage.removeItem(EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY);
      setConversationLoadError("");
      setHasAutoOpenedInitialConversation(true);
    }
  };

  const handleSendMessage = async (messageText) => {
    if (isSending || isLoadingConversation) return;
    setConversationLoadError("");

    const optimisticUserMessage = {
      id: Date.now(),
      role: "user",
      content: messageText,
    };

    const pendingAssistantMessage = {
      id: Date.now() + 1,
      role: "assistant",
      content: "جاري التفكير...",
      isPending: true,
    };

    setMessages((prev) => [
      ...prev,
      optimisticUserMessage,
      pendingAssistantMessage,
    ]);
    setIsSending(true);

    try {
      let activeConversationId = conversationId;

      if (!activeConversationId) {
        const conversationResponse = await createConversation({
          title: messageText.slice(0, 60) || "محادثة جديدة",
        });

        const createdConversation = conversationResponse?.item ?? null;
        activeConversationId = createdConversation?.id ?? null;

        if (!activeConversationId) {
          throw new Error("Failed to create conversation");
        }

        setConversationId(activeConversationId);
        window.localStorage.setItem(
          EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY,
          String(activeConversationId),
        );
        setConversationLoadError("");

        if (createdConversation) {
          setConversations((prev) => {
            const exists = prev.some(
              (item) => item.id === createdConversation.id,
            );
            if (exists) return prev;
            return [createdConversation, ...prev];
          });
        }
      }

      const response = await sendConversationMessage(activeConversationId, {
        content: messageText,
      });

      const updatedConversation = response?.conversation ?? null;
      const realUserMessage = response?.userMessage;
      const assistantMessage = response?.assistantMessage;

      setMessages((prev) => {
        const withoutTemporary = prev.filter(
          (item) =>
            item.id !== optimisticUserMessage.id &&
            item.id !== pendingAssistantMessage.id,
        );

        const nextMessages = [...withoutTemporary];

        if (realUserMessage) {
          nextMessages.push(realUserMessage);
        } else {
          nextMessages.push(optimisticUserMessage);
        }

        if (assistantMessage) {
          nextMessages.push(assistantMessage);
        }

        return nextMessages;
      });

      if (updatedConversation) {
        setConversationId(updatedConversation.id);
        window.localStorage.setItem(
          EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY,
          String(updatedConversation.id),
        );
        setConversationLoadError("");

        setConversations((prev) => {
          const filtered = prev.filter(
            (item) => item.id !== updatedConversation.id,
          );
          return [updatedConversation, ...filtered];
        });
      }
    } catch {
      setMessages((prev) => {
        const withoutTemporary = prev.filter(
          (item) =>
            item.id !== optimisticUserMessage.id &&
            item.id !== pendingAssistantMessage.id,
        );

        return [
          ...withoutTemporary,
          {
            id: Date.now() + 2,
            role: "assistant",
            content:
              "تعذر إرسال الرسالة حاليًا. تأكد من تسجيل الدخول وأن الخادم الخلفي يعمل بشكل صحيح.",
          },
        ];
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleAssistantAction = async ({ action, href }) => {
    if (!action || isSending || isLoadingConversation) return;

    const actionName = String(action?.action || "");
    const isClientAction = action?.type === "client_action";

    if (isClientAction) {
      if (!href) return;

      if (actionName.includes("whatsapp")) {
        window.open(href, "_blank", "noopener,noreferrer");
        return;
      }

      window.location.href = href;
      return;
    }

    if (!SUPPORTED_WORKFLOW_ACTIONS.has(actionName)) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 5,
          role: "assistant",
          content: "هذا الإجراء غير مدعوم حاليًا داخل المحادثة.",
        },
      ]);
      return;
    }

    if (!conversationId) return;

    setConversationLoadError("");
    setIsActionLoading(true);

    const pendingAssistantMessage = {
      id: Date.now() + 3,
      role: "assistant",
      content: "جاري التنفيذ...",
      isPending: true,
    };

    setMessages((prev) => [...prev, pendingAssistantMessage]);

    try {
      const isLegacyMailChoice = action?.legacy_mail_choice === true;

      const response = await sendConversationMessage(conversationId, {
        mail_choice: isLegacyMailChoice ? actionName : null,
        message_type: isLegacyMailChoice ? null : "action",
        action: isLegacyMailChoice ? null : actionName,
        employee_id:
          action?.employee_id ?? action?.employeeId ?? action?.employee?.id ?? null,
      });

      const realUserMessage = response?.userMessage;
      const assistantMessage = response?.assistantMessage;
      const updatedConversation = response?.conversation ?? null;

      setMessages((prev) => {
        const withoutTemporary = prev.filter(
          (item) => item.id !== pendingAssistantMessage.id,
        );

        const nextMessages = [...withoutTemporary];

        if (realUserMessage) {
          nextMessages.push(realUserMessage);
        }

        if (assistantMessage) {
          nextMessages.push(assistantMessage);
        }

        return nextMessages;
      });

      if (updatedConversation) {
        setConversations((prev) => {
          const filtered = prev.filter(
            (item) => item.id !== updatedConversation.id,
          );
          return [updatedConversation, ...filtered];
        });
      }
    } catch {
      setMessages((prev) => {
        const withoutTemporary = prev.filter(
          (item) => item.id !== pendingAssistantMessage.id,
        );

        return [
          ...withoutTemporary,
          {
            id: Date.now() + 4,
            role: "assistant",
            content: "تعذر تنفيذ الإجراء حاليًا. حاول مرة أخرى.",
          },
        ];
      });
    } finally {
      setIsActionLoading(false);
    }
  };

  const showWelcome =
    hasAutoOpenedInitialConversation &&
    messages.length === 0 &&
    !isBootstrapping &&
    !isLoadingConversation &&
    !isLoadingHistory;

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <EmployeeSidebar
        onTogglePinConversation={handleTogglePinConversation}
        onDeleteConversation={handleDeleteConversation}
        conversations={conversations}
        activeConversationId={conversationId}
        onSelectConversation={handleSelectConversation}
        onNewConversation={handleNewConversation}
        isLoadingHistory={isLoadingHistory}
        isBusy={isSending}
      />

      <div className="flex flex-col flex-1 min-w-0">
        <EmployeeNavbar
          onTogglePinConversation={handleTogglePinConversation}
          onDeleteConversation={handleDeleteConversation}
          conversations={conversations}
          activeConversationId={conversationId}
          onSelectConversation={handleSelectConversation}
          onNewConversation={handleNewConversation}
          isLoadingHistory={isLoadingHistory}
          isBusy={isSending}
        />

        <div className="flex flex-col flex-1 min-h-0 bg-[radial-gradient(#c8ede0,#0ac5b200)] dark:bg-none dark:bg-background">
          <main className="flex flex-1 overflow-y-auto">
            <div className="flex flex-col min-h-full w-full">
              {conversationLoadError ? (
                <div className="px-6 pt-4">
                  <div className="px-4 py-3 text-sm border rounded-2xl border-destructive/20 bg-destructive/5 text-destructive">
                    {conversationLoadError}
                  </div>
                </div>
              ) : null}

              {isBootstrapping || isLoadingHistory || isLoadingConversation ? (
                <div className="w-full max-w-4xl px-6 py-6 mx-auto space-y-4">
                  <div className="h-8 rounded-2xl bg-muted animate-pulse w-44" />
                  <div className="p-5 space-y-3 border rounded-3xl bg-card">
                    <div className="w-3/4 h-4 rounded-xl bg-muted animate-pulse" />
                    <div className="w-full h-4 rounded-xl bg-muted animate-pulse" />
                    <div className="w-5/6 h-4 rounded-xl bg-muted animate-pulse" />
                  </div>
                  <div className="p-5 space-y-3 border rounded-3xl bg-card">
                    <div className="w-2/3 h-4 rounded-xl bg-muted animate-pulse" />
                    <div className="w-full h-4 rounded-xl bg-muted animate-pulse" />
                    <div className="w-4/6 h-4 rounded-xl bg-muted animate-pulse" />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="h-20 border rounded-2xl bg-card animate-pulse" />
                    <div className="h-20 border rounded-2xl bg-card animate-pulse" />
                    <div className="h-20 border rounded-2xl bg-card animate-pulse" />
                  </div>
                </div>
              ) : showWelcome ? (
                <div className="flex items-center justify-center min-h-full px-6 py-10">
                  <ChatWelcome />
                </div>
              ) : (
                <ChatMessages
                  messages={messages}
                  userName={user?.name || user?.full_name || "الموظف"}
                  onAssistantAction={handleAssistantAction}
                  isActionLoading={isActionLoading}
                />
              )}
            </div>
          </main>

          <ChatInput
            onSend={handleSendMessage}
            isSending={isSending}
            isLocked={!isAuthenticated || isLoadingConversation}
          />
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import {
  createConversation,
  getConversation,
  getConversations,
  sendConversationMessage,
} from "@/lib/api/conversations";
import EmployeeSidebar from "./employee-sidebar";
import EmployeeNavbar from "./employee-navbar";
import ChatWelcome from "../chat/chat-welcome";
import ChatMessages from "../chat/chat-messages";
import ChatInput from "../chat/chat-input";
const EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY =
  "makkiyoon_employee_active_conversation_id";

export default function EmployeeShell() {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [isSending, setIsSending] = useState(false);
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
      try {
        const response = await getConversations();
        const items = response?.items ?? [];

        if (!mounted) return;

        setConversations(items);
        const persistedConversationId =
          typeof window !== "undefined"
            ? window.localStorage.getItem(
                EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY,
              )
            : null;

        const preferredConversation =
          items.find(
            (item) => String(item.id) === String(persistedConversationId),
          ) ?? items[0];

        if (items.length > 0) {
          const latestConversation = preferredConversation;

          setIsLoadingConversation(true);

          try {
            const detailResponse = await getConversation(latestConversation.id);
            const detailItem = detailResponse?.item ?? null;

            if (!mounted) return;

            if (detailItem) {
              setConversationId(detailItem.id);
              window.localStorage.setItem(
                EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY,
                String(detailItem.id),
              );
              setMessages(detailItem.messages ?? []);
              setConversationLoadError("");

              setConversations((prev) => {
                const filtered = prev.filter(
                  (entry) => entry.id !== detailItem.id,
                );
                return [detailItem, ...filtered];
              });
            }
          } catch {
            if (mounted) {
              setConversationId(null);
              window.localStorage.removeItem(
                EMPLOYEE_ACTIVE_CONVERSATION_STORAGE_KEY,
              );
              setMessages([]);
              setConversationLoadError("تعذر تحميل آخر محادثة تلقائيًا.");
            }
          } finally {
            if (mounted) {
              setHasAutoOpenedInitialConversation(true);
              setIsLoadingConversation(false);
            }
          }
        } else {
          setHasAutoOpenedInitialConversation(true);
        }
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
  }, []);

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

  const handleSendMessage = async (messageText, selectedSource) => {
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
        selectedSource,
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

  const showWelcome =
    hasAutoOpenedInitialConversation &&
    messages.length === 0 &&
    !isLoadingConversation &&
    !isLoadingHistory;

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      <EmployeeSidebar
        conversations={conversations}
        activeConversationId={conversationId}
        onSelectConversation={handleSelectConversation}
        onNewConversation={handleNewConversation}
        isLoadingHistory={isLoadingHistory}
        isBusy={isSending || isLoadingConversation}
      />

      <div className="flex flex-col flex-1 min-w-0">
        <EmployeeNavbar />

        <div className="flex flex-col flex-1 min-h-0">
          <main className="flex-1 overflow-y-auto">
            <div className="flex flex-col min-h-full">
              {conversationLoadError ? (
                <div className="px-6 pt-4">
                  <div className="px-4 py-3 text-sm border rounded-2xl border-destructive/20 bg-destructive/5 text-destructive">
                    {conversationLoadError}
                  </div>
                </div>
              ) : null}

              {isLoadingConversation ? (
                <div className="flex items-center justify-center min-h-full px-6 py-10 text-sm text-muted-foreground">
                  جاري تحميل المحادثة...
                </div>
              ) : showWelcome ? (
                <div className="flex items-center justify-center min-h-full px-6 py-10">
                  <ChatWelcome />
                </div>
              ) : (
                <ChatMessages messages={messages} />
              )}
            </div>
          </main>

          <ChatInput
            onSend={handleSendMessage}
            isSending={isSending}
            isLocked={isLoadingConversation}
          />
        </div>
      </div>
    </div>
  );
}

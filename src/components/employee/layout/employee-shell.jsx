"use client";

import { useState } from "react";
import {
  createConversation,
  sendConversationMessage,
} from "@/lib/api/conversations";
import EmployeeSidebar from "./employee-sidebar";
import EmployeeNavbar from "./employee-navbar";
import ChatWelcome from "../chat/chat-welcome";
import ChatMessages from "../chat/chat-messages";
import ChatInput from "../chat/chat-input";

export default function EmployeeShell() {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [isSending, setIsSending] = useState(false);

  const handleSendMessage = async (messageText, selectedSource) => {
    if (isSending) return;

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

        activeConversationId = conversationResponse?.item?.id ?? null;

        if (!activeConversationId) {
          throw new Error("Failed to create conversation");
        }

        setConversationId(activeConversationId);
      }

      const response = await sendConversationMessage(activeConversationId, {
        content: messageText,
        selectedSource,
      });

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

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar - Desktop */}
      <EmployeeSidebar />

      {/* Main Area */}
      <div className="flex flex-col flex-1 min-w-0">
        <EmployeeNavbar />

        {/* Content + Input */}
        <div className="flex flex-col flex-1 min-h-0">
          <main className="flex-1 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center min-h-full px-6 py-10">
                <ChatWelcome />
              </div>
            ) : (
              <ChatMessages messages={messages} />
            )}
          </main>

          <ChatInput onSend={handleSendMessage} isSending={isSending} />
        </div>
      </div>
    </div>
  );
}
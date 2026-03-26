"use client";

import { useState } from "react";
import EmployeeSidebar from "./employee-sidebar";
import EmployeeNavbar from "./employee-navbar";
import ChatWelcome from "../chat/chat-welcome";
import ChatMessages from "../chat/chat-messages";
import ChatInput from "../chat/chat-input";

export default function EmployeeShell() {
  const [messages, setMessages] = useState([]);

  const handleSendMessage = (messageText, selectedSource) => {
    const userMessage = {
      id: Date.now(),
      role: "user",
      content: messageText,
    };

    const assistantMessage = {
      id: Date.now() + 1,
      role: "assistant",
      content: `تم استلام طلبك بنجاح.\n\nسؤالك كان: "${messageText}"\n\nمصدر المعرفة المختار: ${selectedSource}\n\nهذه حاليًا نسخة تجريبية من الواجهة، والخطوة القادمة سنربطها مع الرد الحقيقي من النظام أو الـ API.`,
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Sidebar - Desktop */}
      <EmployeeSidebar />

      {/* Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <EmployeeNavbar />

        {/* Content + Input */}
        <div className="flex min-h-0 flex-1 flex-col">
          <main className="flex-1 overflow-y-auto">
            {messages.length === 0 ? (
              <div className="flex min-h-full items-center justify-center px-6 py-10">
                <ChatWelcome />
              </div>
            ) : (
              <ChatMessages messages={messages} />
            )}
          </main>

          <ChatInput onSend={handleSendMessage} />
        </div>
      </div>
    </div>
  );
}
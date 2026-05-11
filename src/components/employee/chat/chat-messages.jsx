"use client";

import { useEffect, useRef } from "react";
import ChatMessage from "./chat-message";

export default function ChatMessages({
  messages,
  userName = "الموظف",
  onMailFlowChoice,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col w-full max-w-5xl gap-6 px-4 py-8 pb-24 ms-0 me-auto lg:px-6">
      {messages.map((message) => (
        <ChatMessage
          key={message.id}
          role={message.role}
          content={message.content}
          isPending={message.isPending}
          userName={userName}
          actions={message.metadata?.actions || []}
          onMailFlowChoice={onMailFlowChoice}
        />
      ))}

      <div ref={bottomRef} />
    </div>
  );
}

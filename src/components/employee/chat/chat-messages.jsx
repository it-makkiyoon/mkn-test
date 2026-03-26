"use client";

import { useEffect, useRef } from "react";
import ChatMessage from "./chat-message";

export default function ChatMessages({ messages }) {
      const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  return (
<div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 pb-24 lg:px-6">
  {messages.map((message) => (
    <ChatMessage
      key={message.id}
      role={message.role}
      content={message.content}
    />
  ))}

  <div ref={bottomRef} />
</div>
  );
}
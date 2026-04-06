"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { conversationsData } from "@/lib/mock/conversations-data";

const ConversationsContext = createContext(null);

export function ConversationsProvider({ children }) {
  const [conversations, setConversations] = useState(conversationsData);

  const archiveConversation = (conversationId) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === conversationId
          ? { ...conversation, status: "archived" }
          : conversation
      )
    );
  };

  const unarchiveConversation = (conversationId) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              status: conversation.isFlagged ? "flagged" : "active",
            }
          : conversation
      )
    );
  };

  const flagConversation = (conversationId) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              isFlagged: true,
              status: "flagged",
            }
          : conversation
      )
    );
  };

  const unflagConversation = (conversationId) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              isFlagged: false,
              status: "active",
            }
          : conversation
      )
    );
  };

  const closeConversation = (conversationId) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === conversationId
          ? { ...conversation, status: "closed" }
          : conversation
      )
    );
  };

    const togglePinConversation = (conversationId) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === conversationId
          ? {
              ...conversation,
              pinned: !(conversation.pinned ?? conversation.is_pinned ?? false),
              is_pinned: !(conversation.pinned ?? conversation.is_pinned ?? false),
            }
          : conversation
      )
    );
  };

  const value = useMemo(
    () => ({
      conversations,
      archiveConversation,
      unarchiveConversation,
      flagConversation,
      unflagConversation,
      closeConversation,
      togglePinConversation
    }),
    [conversations]
  );

  return (
    <ConversationsContext.Provider value={value}>
      {children}
    </ConversationsContext.Provider>
  );
}

export function useConversations() {
  const context = useContext(ConversationsContext);

  if (!context) {
    throw new Error(
      "useConversations must be used within a ConversationsProvider"
    );
  }

  return context;
}
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  getConversation,
  getConversations,
  updateConversation,
} from "@/lib/api/conversations";

const ConversationsContext = createContext(null);

export function ConversationsProvider({ children }) {
  const [conversations, setConversations] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBootstrapped, setIsBootstrapped] = useState(false);
  const [error, setError] = useState(null);

  const loadConversations = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getConversations();
      setConversations(Array.isArray(result?.items) ? result.items : []);
      setStatistics(result?.statistics ?? null);
    } catch (err) {
      console.error("Failed to load conversations", err);
      setError(err);
      setConversations([]);
      setStatistics(null);
    } finally {
      setIsLoading(false);
      setIsBootstrapped(true);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const patchConversationLocally = useCallback((conversationId, patch) => {
    setConversations((prev) =>
      prev.map((conversation) =>
        String(conversation.id) === String(conversationId)
          ? { ...conversation, ...patch }
          : conversation
      )
    );
  }, []);

  const mergeConversationLocally = useCallback((conversationId, nextConversation) => {
    if (!nextConversation) return;

    setConversations((prev) =>
      prev.map((conversation) =>
        String(conversation.id) === String(conversationId)
          ? { ...conversation, ...nextConversation }
          : conversation
      )
    );
  }, []);

  const reflectStatusChange = useCallback(
    (conversationId, nextStatus) => {
      const previousStatus = conversations.find(
        (conversation) => String(conversation.id) === String(conversationId),
      )?.status;

      if (!previousStatus || previousStatus === nextStatus) return;

      setStatistics((previous) => {
        if (!previous) return previous;

        return {
          ...previous,
          [previousStatus]: Math.max(0, (previous[previousStatus] ?? 0) - 1),
          [nextStatus]: (previous[nextStatus] ?? 0) + 1,
        };
      });
    },
    [conversations],
  );

  const fetchConversationDetails = useCallback(async (conversationId) => {
    try {
      const result = await getConversation(conversationId);
      const item = result?.item ?? null;

      if (item) {
        mergeConversationLocally(conversationId, item);
      }

      return item;
    } catch (err) {
      console.error("Failed to fetch conversation details", err);
      return null;
    }
  }, [mergeConversationLocally]);

  const archiveConversation = useCallback(
    async (conversationId) => {
      const previous = conversations;

      patchConversationLocally(conversationId, { status: "archived" });

      try {
        const result = await updateConversation(conversationId, { status: "archived" });
        if (result?.item) {
          mergeConversationLocally(conversationId, result.item);
        }
        reflectStatusChange(conversationId, "archived");
      } catch (err) {
        console.error("Failed to archive conversation", err);
        setConversations(previous);
      }
    },
    [conversations, patchConversationLocally, mergeConversationLocally, reflectStatusChange]
  );

  const unarchiveConversation = useCallback(
    async (conversationId) => {
      const previous = conversations;

      patchConversationLocally(conversationId, { status: "active" });

      try {
        const result = await updateConversation(conversationId, { status: "active" });
        if (result?.item) {
          mergeConversationLocally(conversationId, result.item);
        }
        reflectStatusChange(conversationId, "active");
      } catch (err) {
        console.error("Failed to unarchive conversation", err);
        setConversations(previous);
      }
    },
    [conversations, patchConversationLocally, mergeConversationLocally, reflectStatusChange]
  );

  const flagConversation = useCallback(
    async (conversationId) => {
      const previous = conversations;

      patchConversationLocally(conversationId, {
        isFlagged: true,
        is_flagged: true,
        status: "flagged",
      });

      try {
        const result = await updateConversation(conversationId, {
          is_flagged: true,
          status: "flagged",
        });

        if (result?.item) {
          mergeConversationLocally(conversationId, {
            ...result.item,
            isFlagged: true,
            is_flagged: true,
          });
        }
        reflectStatusChange(conversationId, "flagged");
      } catch (err) {
        console.error("Failed to flag conversation", err);
        setConversations(previous);
      }
    },
    [conversations, patchConversationLocally, mergeConversationLocally, reflectStatusChange]
  );

  const unflagConversation = useCallback(
    async (conversationId) => {
      const previous = conversations;

      patchConversationLocally(conversationId, {
        isFlagged: false,
        is_flagged: false,
        status: "active",
      });

      try {
        const result = await updateConversation(conversationId, {
          is_flagged: false,
          status: "active",
        });

        if (result?.item) {
          mergeConversationLocally(conversationId, {
            ...result.item,
            isFlagged: false,
            is_flagged: false,
          });
        }
        reflectStatusChange(conversationId, "active");
      } catch (err) {
        console.error("Failed to unflag conversation", err);
        setConversations(previous);
      }
    },
    [conversations, patchConversationLocally, mergeConversationLocally, reflectStatusChange]
  );

  const closeConversation = useCallback(
    async (conversationId) => {
      const previous = conversations;

      patchConversationLocally(conversationId, { status: "closed" });

      try {
        const result = await updateConversation(conversationId, { status: "closed" });
        if (result?.item) {
          mergeConversationLocally(conversationId, result.item);
        }
        reflectStatusChange(conversationId, "closed");
      } catch (err) {
        console.error("Failed to close conversation", err);
        setConversations(previous);
      }
    },
    [conversations, patchConversationLocally, mergeConversationLocally, reflectStatusChange]
  );

  const togglePinConversation = useCallback(
    async (conversationId) => {
      const target = conversations.find(
        (conversation) => String(conversation.id) === String(conversationId)
      );

      if (!target) {
        return;
      }

      const previous = conversations;
      const nextPinned = !(target.pinned ?? target.is_pinned ?? false);

      patchConversationLocally(conversationId, {
        pinned: nextPinned,
        is_pinned: nextPinned,
      });

      try {
        const result = await updateConversation(conversationId, {
          is_pinned: nextPinned,
        });

        if (result?.item) {
          mergeConversationLocally(conversationId, {
            ...result.item,
            pinned: nextPinned,
            is_pinned: nextPinned,
          });
        }
      } catch (err) {
        console.error("Failed to toggle pin conversation", err);
        setConversations(previous);
      }
    },
    [conversations, patchConversationLocally, mergeConversationLocally]
  );

  const value = useMemo(
    () => ({
      conversations,
      statistics,
      isLoading,
      isBootstrapped,
      error,
      reloadConversations: loadConversations,
      fetchConversationDetails,
      archiveConversation,
      unarchiveConversation,
      flagConversation,
      unflagConversation,
      closeConversation,
      togglePinConversation,
    }),
    [
      conversations,
      statistics,
      isLoading,
      isBootstrapped,
      error,
      loadConversations,
      fetchConversationDetails,
      archiveConversation,
      unarchiveConversation,
      flagConversation,
      unflagConversation,
      closeConversation,
      togglePinConversation,
    ]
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

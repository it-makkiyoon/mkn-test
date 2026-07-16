"use client";

import { useMemo, useState } from "react";
import { useConversations } from "@/components/conversations/conversations-provider";
import ConversationsPageHeader from "@/components/conversations/conversations-page-header";
import ConversationsTabs from "@/components/conversations/conversations-tabs";
import ConversationsStats from "@/components/conversations/conversations-stats";
import ConversationsFilters from "@/components/conversations/conversations-filters";
import ConversationsTable from "@/components/conversations/conversations-table";

export default function ConversationsPageShell({
  title,
  description,
  filter = "all",
  showStats = true,
}) {
  const {
    conversations,
    statistics,
    fetchConversationDetails,
    archiveConversation,
    unarchiveConversation,
    flagConversation,
    unflagConversation,
    closeConversation,
    togglePinConversation,
  } = useConversations();

  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const getConversationType = (conversation) =>
    conversation.type ||
    conversation.channel ||
    conversation.source ||
    conversation.category ||
    "غير محدد";

      const availableTypes = useMemo(() => {
    const uniqueTypes = new Set();

    conversations.forEach((conversation) => {
      const type = getConversationType(conversation);

      if (type) {
        uniqueTypes.add(type);
      }
    });

    return Array.from(uniqueTypes);
  }, [conversations]);
  
  const filteredConversations = useMemo(() => {
    return conversations.filter((conversation) => {
      const matchesRouteFilter =
        filter === "all" ? true : conversation.status === filter;

      const normalizedSearch = searchTerm.trim().toLowerCase();

      const matchesSearch =
        normalizedSearch.length === 0
          ? true
          : [
              conversation.conversationNumber,
              conversation.title,
              conversation.userName,
              conversation.department,
            ]
              .join(" ")
              .toLowerCase()
              .includes(normalizedSearch);

      const matchesType =
        typeFilter === "all"
          ? true
          : getConversationType(conversation) === typeFilter;

      return matchesRouteFilter && matchesSearch && matchesType;
    });
  }, [conversations, filter, searchTerm, typeFilter]);

  return (
    <div className="space-y-6">
      <ConversationsPageHeader title={title} description={description} />

      <ConversationsTabs activeFilter={filter} />

      {showStats && (
        <ConversationsStats conversations={conversations} statistics={statistics} />
      )}

      <ConversationsFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        typeFilter={typeFilter}
        onTypeFilterChange={setTypeFilter}
        typeOptions={availableTypes}
      />

      <ConversationsTable
        conversations={filteredConversations}
        onFetchDetails={fetchConversationDetails}
        onArchive={archiveConversation}
        onUnarchive={unarchiveConversation}
        onFlag={flagConversation}
        onUnflag={unflagConversation}
        onClose={closeConversation}
        onTogglePin={togglePinConversation}
      />
    </div>
  );
}

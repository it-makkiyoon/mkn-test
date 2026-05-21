"use client";

import { apiClient, getCsrfCookie } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

function extractPayload(response) {
  return response?.data?.data ?? response?.data ?? null;
}

function normalizeMessage(item = {}) {
  const resolvedRole =
    item.role ?? item.sender_type ?? item.senderType ?? "assistant";

  return {
    id: item.id ?? Date.now(),
    role: resolvedRole,
    content: item.content ?? "",
    metadata: item.metadata ?? null,
    createdAt: item.created_at ?? item.createdAt ?? null,
  };
}

function normalizeConversation(item = {}) {
  const rawMessages =
    item.messages ??
    item.chat_messages ??
    item.chatMessages ??
    item.data?.messages ??
    [];

  const normalizedMessages = Array.isArray(rawMessages)
    ? rawMessages.map(normalizeMessage)
    : [];

  const rawTitle = typeof item.title === "string" ? item.title.trim() : "";
  const fallbackFromFirstMessage =
    normalizedMessages.find((message) => message?.role === "user")?.content ??
    "";

  const latestMessageContent =
    normalizedMessages.length > 0
      ? (normalizedMessages[normalizedMessages.length - 1]?.content ?? "")
      : "";

  const resolvedTitle =
    rawTitle || fallbackFromFirstMessage.trim() || "محادثة جديدة";
  const resolvedPreview = latestMessageContent.trim();

  return {
    id: item.id ?? item.conversation_id ?? item.conversationId ?? null,
    title:
      resolvedTitle.length > 60
        ? `${resolvedTitle.slice(0, 60).trim()}...`
        : resolvedTitle,
    preview:
      resolvedPreview.length > 80
        ? `${resolvedPreview.slice(0, 80).trim()}...`
        : resolvedPreview,
    createdAt: item.created_at ?? item.createdAt ?? null,
    updatedAt: item.updated_at ?? item.updatedAt ?? null,
    pinned: Boolean(item.pinned ?? item.is_pinned ?? false),
    messages: normalizedMessages,
  };
}

export async function getConversations(params = {}) {
  const response = await apiClient.get(API_ENDPOINTS.conversations.index, {
    params,
  });

  const payload = extractPayload(response);

  const items = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : [];

  return {
    items: items.map(normalizeConversation),
    pagination: payload?.meta ?? null,
    raw: response.data,
  };
}

export async function getConversation(conversationId) {
  const response = await apiClient.get(
    API_ENDPOINTS.conversations.show(conversationId),
  );

  const payload = extractPayload(response);
  const conversation =
    payload?.item ?? payload?.conversation ?? payload ?? null;

  return {
    item: conversation ? normalizeConversation(conversation) : null,
    raw: response.data,
  };
}

export async function createConversation(payload = {}) {
  await getCsrfCookie();

  const response = await apiClient.post(API_ENDPOINTS.conversations.store, {
    title: payload.title ?? "محادثة جديدة",
  });

  const data = extractPayload(response);

  return {
    item: data ? normalizeConversation(data) : null,
    raw: response.data,
  };
}

export async function updateConversation(conversationId, payload = {}) {
  await getCsrfCookie();

  const response = await apiClient.put(
    API_ENDPOINTS.conversations.update(conversationId),
    payload,
  );

  const data = extractPayload(response);

  return {
    item: data ? normalizeConversation(data) : null,
    raw: response.data,
  };
}

export async function sendConversationMessage(conversationId, payload = {}) {
  await getCsrfCookie();

  const metadata =
    payload.metadata && typeof payload.metadata === "object"
      ? payload.metadata
      : null;

  const response = await apiClient.post(
    API_ENDPOINTS.conversations.messages.store(conversationId),
    {
      content: payload.content ?? null,
      mail_choice: payload.mail_choice ?? null,
      message_type: payload.message_type ?? null,
      action: payload.action ?? null,
      employee_id: payload.employee_id ?? null,
      metadata,
    },
  );

  const data = extractPayload(response);

  return {
    conversation: data?.conversation
      ? normalizeConversation(data.conversation)
      : null,
    userMessage: data?.user_message
      ? normalizeMessage(data.user_message)
      : null,
    assistantMessage: data?.assistant_message
      ? normalizeMessage(data.assistant_message)
      : null,
    raw: response.data,
  };
}

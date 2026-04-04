"use client";

import { apiClient, getCsrfCookie } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

function extractPayload(response) {
  return response?.data?.data ?? response?.data ?? null;
}

function normalizeMessage(item = {}) {
  return {
    id: item.id ?? Date.now(),
    role: item.role ?? "assistant",
    content: item.content ?? "",
    metadata: item.metadata ?? null,
    createdAt: item.created_at ?? item.createdAt ?? null,
  };
}

function normalizeConversation(item = {}) {
  return {
    id: item.id,
    title: item.title ?? "محادثة جديدة",
    createdAt: item.created_at ?? item.createdAt ?? null,
    updatedAt: item.updated_at ?? item.updatedAt ?? null,
    messages: Array.isArray(item.messages)
      ? item.messages.map(normalizeMessage)
      : [],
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

export async function sendConversationMessage(conversationId, payload) {
  await getCsrfCookie();

  const response = await apiClient.post(
    API_ENDPOINTS.conversations.messages.store(conversationId),
    {
      content: payload.content,
    }
  );

  const data = extractPayload(response);

  return {
    conversation: data?.conversation ? normalizeConversation(data.conversation) : null,
    userMessage: data?.user_message ? normalizeMessage(data.user_message) : null,
    assistantMessage: data?.assistant_message
      ? normalizeMessage(data.assistant_message)
      : null,
    raw: response.data,
  };
}


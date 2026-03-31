import { apiClient, getCsrfCookie } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";

function extractPayload(response) {
  return response?.data?.data ?? response?.data ?? null;
}

function extractPagination(response) {
  return response?.data?.meta ?? response?.data?.pagination ?? null;
}

function normalizeCategory(item = {}) {
  return {
    id: item.id,
    type: "category",
    name: item.name ?? "",
    slug: item.slug ?? "",
    description: item.description ?? "",
    isActive:
      item.status === "active" ||
      item.is_active === true ||
      item.isActive === true,
    status:
      item.status ??
      (item.is_active === true || item.isActive === true ? "active" : "hidden"),
    createdAt: item.created_at ?? item.createdAt ?? null,
    updatedAt: item.updated_at ?? item.updatedAt ?? null,
    documentsCount:
      item.documents_count ??
      item.documentsCount ??
      item.knowledge_documents_count ??
      0,
    syncedDocumentsCount:
      item.synced_documents_count ??
      item.syncedDocumentsCount ??
      0,
  };
}

function normalizeCategoryList(payload) {
  if (Array.isArray(payload)) {
    return payload.map(normalizeCategory);
  }

  if (Array.isArray(payload?.items)) {
    return payload.items.map(normalizeCategory);
  }

  if (Array.isArray(payload?.data)) {
    return payload.data.map(normalizeCategory);
  }

  return [];
}

export async function fetchKnowledgeCategories(params = {}) {
  const response = await apiClient.get(API_ENDPOINTS.knowledge.categories.index, {
    params,
  });

  const payload = extractPayload(response);

  return {
    items: normalizeCategoryList(payload),
    meta: extractPagination(response),
    raw: response.data,
  };
}

export async function createKnowledgeCategory(payload) {
  await getCsrfCookie();

  const response = await apiClient.post(
    API_ENDPOINTS.knowledge.categories.store,
    {
      name: payload.name,
      slug: payload.slug,
      description: payload.description,
      status: payload.isActive ? "active" : "hidden",
    }
  );

  const data = extractPayload(response);

  return {
    item: normalizeCategory(data),
    raw: response.data,
  };
}

export async function updateKnowledgeCategory(id, payload) {
  await getCsrfCookie();

  const response = await apiClient.put(
    API_ENDPOINTS.knowledge.categories.update(id),
    {
      name: payload.name,
      slug: payload.slug,
      description: payload.description,
      status: payload.isActive ? "active" : "hidden",
    }
  );

  const data = extractPayload(response);

  return {
    item: normalizeCategory(data),
    raw: response.data,
  };
}

export async function deleteKnowledgeCategory(id) {
  await getCsrfCookie();

  const response = await apiClient.delete(
    API_ENDPOINTS.knowledge.categories.delete(id)
  );

  return {
    success: true,
    raw: response.data,
  };
}

export async function toggleKnowledgeCategoryStatus(id) {
  await getCsrfCookie();

  const response = await apiClient.post(
    API_ENDPOINTS.knowledge.categories.toggleStatus(id)
  );

  const data = extractPayload(response);

  return {
    item: data ? normalizeCategory(data) : null,
    raw: response.data,
  };
}
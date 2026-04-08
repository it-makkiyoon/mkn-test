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
      item.synced_documents_count ?? item.syncedDocumentsCount ?? 0,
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

function normalizeDocument(item = {}) {
  const rawFileName = item.file_name ?? item.fileName ?? "";
  const rawFileType =
    item.file_type ?? item.fileType ?? item.mime_type ?? item.mimeType ?? "";

  const normalizedFileType = (() => {
    const lowerRawFileType = String(rawFileType).toLowerCase();
    const lowerFileName = String(rawFileName).toLowerCase();

    if (
      lowerRawFileType.includes(
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ) ||
      lowerFileName.endsWith(".docx")
    ) {
      return "docx";
    }

    if (lowerRawFileType === "text/plain" || lowerFileName.endsWith(".txt")) {
      return "txt";
    }

    if (
      lowerRawFileType === "application/pdf" ||
      lowerFileName.endsWith(".pdf")
    ) {
      return "pdf";
    }

    if (
      lowerRawFileType === "application/msword" ||
      lowerFileName.endsWith(".doc")
    ) {
      return "doc";
    }

    if (lowerRawFileType.includes("/") && !lowerRawFileType.includes(".")) {
      return lowerRawFileType.split("/").pop() || "file";
    }

    return lowerRawFileType || "file";
  })();

  const normalizedChunksCount =
    item.chunks_count ??
    item.chunksCount ??
    item.chunk_count ??
    item.chunkCount ??
    (item.status === "synced" ? null : 0);

  return {
    id: item.id,
    type: "document",
    title: item.title ?? item.name ?? "",
    fileName: rawFileName,
    fileType: normalizedFileType,
    categoryId: item.category_id ?? item.categoryId ?? "",
    sourceId: item.source_id ?? item.sourceId ?? "src_upload",
    sourceType: item.source_type ?? item.sourceType ?? "upload",
    status: item.status ?? "draft",
    chunksCount: normalizedChunksCount,
    openaiFileId: item.openai_file_id ?? item.openaiFileId ?? null,
    openaiVectorStoreId:
      item.openai_vector_store_id ?? item.openaiVectorStoreId ?? null,
    processingProvider:
      item.processing_provider ?? item.processingProvider ?? null,
    processingStatus: item.processing_status ?? item.processingStatus ?? null,
    processingError:
      item.processing_error ??
      item.processingError ??
      item.error_message ??
      null,
    lastIndexedAt: item.last_indexed_at ?? item.lastIndexedAt ?? null,
    isChatReady: item.is_chat_ready ?? item.isChatReady ?? false,
    fileSize: item.file_size ?? item.fileSize ?? 0,
    uploadedBy: item.uploaded_by_name ?? item.uploadedBy ?? "Admin",
    uploadedAt: item.created_at ?? item.uploadedAt ?? null,
    updatedAt: item.updated_at ?? item.updatedAt ?? null,
    lastSyncedAt:
      item.last_synced_at ??
      item.lastSyncedAt ??
      (item.status === "synced"
        ? (item.updated_at ?? item.updatedAt ?? null)
        : null),
    storagePath: item.storage_path ?? item.storagePath ?? null,
    errorMessage: item.error_message ?? item.errorMessage ?? null,
  };
}

function normalizeDocumentList(payload) {
  if (Array.isArray(payload)) {
    return payload.map(normalizeDocument);
  }

  if (Array.isArray(payload?.items)) {
    return payload.items.map(normalizeDocument);
  }

  if (Array.isArray(payload?.data)) {
    return payload.data.map(normalizeDocument);
  }

  return [];
}



export async function fetchKnowledgeDocuments(params = {}) {
  const response = await apiClient.get(
    API_ENDPOINTS.knowledge.documents.index,
    {
      params,
    },
  );

  const payload = extractPayload(response);

  return {
    items: normalizeDocumentList(payload),
    meta: extractPagination(response),
    raw: response.data,
  };
}

export async function createKnowledgeDocument(payload) {
  await getCsrfCookie();

const formData = new FormData();
formData.append("title", payload.title);

if (payload.categoryId !== undefined && payload.categoryId !== null && payload.categoryId !== "") {
  formData.append("category_id", payload.categoryId);
}

if (payload.file) {
  formData.append("file", payload.file);
}

  const response = await apiClient.post(
    API_ENDPOINTS.knowledge.documents.store,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  const data = extractPayload(response);

  return {
    item: normalizeDocument(data),
    raw: response.data,
  };
}

export async function updateKnowledgeDocument(id, payload) {
  await getCsrfCookie();

const requestPayload = {};

if (payload.title !== undefined) {
  requestPayload.title = payload.title;
}

if (payload.categoryId !== undefined && payload.categoryId !== null && payload.categoryId !== "") {
  requestPayload.category_id = payload.categoryId;
}

if (payload.status !== undefined && payload.status !== null && payload.status !== "") {
  requestPayload.status = payload.status;
}

const response = await apiClient.put(
  API_ENDPOINTS.knowledge.documents.update(id),
  requestPayload,
);

  const data = extractPayload(response);

  return {
    item: normalizeDocument(data),
    raw: response.data,
  };
}

export async function deleteKnowledgeDocument(id) {
  await getCsrfCookie();

  const response = await apiClient.delete(
    API_ENDPOINTS.knowledge.documents.delete(id),
  );

  return {
    success: true,
    raw: response.data,
  };
}

export async function bulkDeleteKnowledgeDocuments(ids = []) {
  await getCsrfCookie();

  const response = await apiClient.post(
    API_ENDPOINTS.knowledge.documents.bulkDelete,
    {
      ids,
    },
  );

  return {
    success: true,
    raw: response.data,
  };
}

export async function resyncKnowledgeDocument(id) {
  await getCsrfCookie();

  const response = await apiClient.post(
    API_ENDPOINTS.knowledge.documents.resync(id),
  );

  const data = extractPayload(response);

  return {
    item: data ? normalizeDocument(data) : null,
    raw: response.data,
  };
}


export async function fetchKnowledgeDocumentProcessingStatus(id) {
  const response = await apiClient.get(
    API_ENDPOINTS.knowledge.documents.processingStatus(id),
  );

  const data = extractPayload(response);

  return {
    item: data ? normalizeDocument(data) : null,
    raw: response.data,
  };
}

export async function fetchKnowledgeCategories(params = {}) {
  const response = await apiClient.get(
    API_ENDPOINTS.knowledge.categories.index,
    {
      params,
    },
  );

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
    },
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
    },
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
    API_ENDPOINTS.knowledge.categories.delete(id),
  );

  return {
    success: true,
    raw: response.data,
  };
}

export async function toggleKnowledgeCategoryStatus(id) {
  await getCsrfCookie();

  const response = await apiClient.post(
    API_ENDPOINTS.knowledge.categories.toggleStatus(id),
  );

  const data = extractPayload(response);

  return {
    item: data ? normalizeCategory(data) : null,
    raw: response.data,
  };
}

function normalizeSource(item = {}) {
  return {
    id: item.id,
    type: "source",
    name: item.name ?? item.title ?? "مصدر بدون اسم",
    sourceType: item.type ?? item.source_type ?? item.sourceType ?? "manual",
    status:
      item.status ??
      item.connection_status ??
      item.connectionStatus ??
      "connected",
    config: item.config ?? {},
    lastSyncAt:
      item.last_sync_at ?? item.lastSyncedAt ?? item.lastSyncAt ?? null,
    createdAt: item.created_at ?? item.createdAt ?? null,
    updatedAt: item.updated_at ?? item.updatedAt ?? null,
    documentsCount:
      item.documents_count ??
      item.documentsCount ??
      item.knowledge_documents_count ??
      0,
    syncedDocumentsCount:
      item.synced_documents_count ?? item.syncedDocumentsCount ?? 0,
  };
}

function normalizeSourceList(payload) {
  if (Array.isArray(payload)) return payload.map(normalizeSource);
  if (Array.isArray(payload?.items)) return payload.items.map(normalizeSource);
  if (Array.isArray(payload?.data)) return payload.data.map(normalizeSource);
  return [];
}

function normalizeSyncLog(item = {}) {
  return {
    id: item.id,
    documentId: item.document_id ?? item.documentId ?? null,
    categoryId: item.category_id ?? item.categoryId ?? null,
    sourceId: item.source_id ?? item.sourceId ?? null,
    status: item.status ?? "pending",
    operationType:
      item.operation_type ?? item.operationType ?? item.type ?? "sync",
    startedAt: item.started_at ?? item.startedAt ?? item.created_at ?? null,
    completedAt:
      item.completed_at ??
      item.completedAt ??
      (item.status === "success"
        ? (item.updated_at ?? item.updatedAt ?? null)
        : null),
    errorMessage: item.error_message ?? item.errorMessage ?? null,
  };
}

function normalizeSyncLogList(payload) {
  if (Array.isArray(payload)) return payload.map(normalizeSyncLog);
  if (Array.isArray(payload?.items)) return payload.items.map(normalizeSyncLog);
  if (Array.isArray(payload?.data)) return payload.data.map(normalizeSyncLog);
  return [];
}

export async function fetchKnowledgeSources(params = {}) {
  const response = await apiClient.get(API_ENDPOINTS.knowledge.sources.index, {
    params,
  });

  const payload = extractPayload(response);

  return {
    items: normalizeSourceList(payload),
    meta: extractPagination(response),
    raw: response.data,
  };
}

export async function createKnowledgeSource(payload) {
  await getCsrfCookie();

  const response = await apiClient.post(API_ENDPOINTS.knowledge.sources.store, {
    name: payload.name,
    type: payload.sourceType,
    status: payload.status,
    config: payload.config ?? {},
    last_sync_at: payload.lastSyncAt,
  });

  const data = extractPayload(response);

  return {
    item: normalizeSource(data),
    raw: response.data,
  };
}

export async function updateKnowledgeSource(id, payload) {
  await getCsrfCookie();

  const response = await apiClient.put(
    API_ENDPOINTS.knowledge.sources.update(id),
    {
      name: payload.name,
      type: payload.sourceType,
      status: payload.status,
      config: payload.config ?? {},
      last_sync_at: payload.lastSyncAt,
    },
  );

  const data = extractPayload(response);

  return {
    item: normalizeSource(data),
    raw: response.data,
  };
}

export async function deleteKnowledgeSource(id) {
  await getCsrfCookie();

  const response = await apiClient.delete(
    API_ENDPOINTS.knowledge.sources.delete(id),
  );

  return {
    success: true,
    raw: response.data,
  };
}

export async function updateKnowledgeSourceStatus(id, status) {
  await getCsrfCookie();

  const response = await apiClient.post(
    API_ENDPOINTS.knowledge.sources.updateStatus(id),
    {
      status,
    },
  );

  const data = extractPayload(response);

  return {
    item: data ? normalizeSource(data) : null,
    raw: response.data,
  };
}

export async function fetchKnowledgeSyncLogs(params = {}) {
  const response = await apiClient.get(API_ENDPOINTS.knowledge.syncLogs.index, {
    params,
  });

  const payload = extractPayload(response);

  return {
    items: normalizeSyncLogList(payload),
    meta: extractPagination(response),
    raw: response.data,
  };
}

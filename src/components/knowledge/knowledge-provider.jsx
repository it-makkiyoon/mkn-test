"use client";

import { createContext, useContext, useMemo, useState } from "react";
import {
  knowledgeItems as initialKnowledgeItems,
  knowledgeCategories as initialKnowledgeCategories,
  knowledgeDataSources as initialKnowledgeDataSources,
  knowledgeSyncLogs as initialKnowledgeSyncLogs,
} from "@/lib/mock/knowledge-base-data";

const KnowledgeContext = createContext(null);

function normalizeDocumentStatusTransition({
  previousDocument,
  nextDocument,
  createSyncLog,
  updateSyncLogStatus,
}) {
  if (!previousDocument || !nextDocument) return;

  const previousStatus = previousDocument.status;
  const nextStatus = nextDocument.status;

  if (previousStatus === nextStatus) return;

  if (nextStatus === "processing") {
    createSyncLog({
      documentId: nextDocument.id,
      operationType: "re_sync",
      status: "processing",
      chunksCreated: 0,
      startedAt: new Date().toISOString(),
      completedAt: null,
      errorMessage: null,
    });

    return;
  }

  const latestProcessingLog = mockSyncLogs
    .filter(
      (log) =>
        log.documentId === nextDocument.id &&
        log.status === "processing"
    )
    .sort((a, b) => new Date(b.startedAt) - new Date(a.startedAt))[0];

  if (nextStatus === "synced") {
    if (latestProcessingLog) {
      updateSyncLogStatus(latestProcessingLog.id, {
        status: "success",
        completedAt: new Date().toISOString(),
        chunksCreated: nextDocument.chunksCount || 0,
        errorMessage: null,
      });
    } else {
      createSyncLog({
        documentId: nextDocument.id,
        operationType: "re_sync",
        status: "success",
        chunksCreated: nextDocument.chunksCount || 0,
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        errorMessage: null,
      });
    }

    return;
  }

  if (nextStatus === "failed") {
    if (latestProcessingLog) {
      updateSyncLogStatus(latestProcessingLog.id, {
        status: "failed",
        completedAt: new Date().toISOString(),
        chunksCreated: 0,
        errorMessage: nextDocument.errorMessage || "فشل أثناء معالجة المستند.",
      });
    } else {
      createSyncLog({
        documentId: nextDocument.id,
        operationType: "re_sync",
        status: "failed",
        chunksCreated: 0,
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        errorMessage: nextDocument.errorMessage || "فشل أثناء معالجة المستند.",
      });
    }
  }
}

export function KnowledgeProvider({ children }) {
  const [knowledgeItems, setKnowledgeItems] = useState(initialKnowledgeItems);
  const [knowledgeCategories, setKnowledgeCategories] = useState(
    initialKnowledgeCategories
  );
  const [knowledgeDataSources, setKnowledgeDataSources] = useState(
    initialKnowledgeDataSources
  );
  const [knowledgeSyncLogs, setKnowledgeSyncLogs] = useState(
    initialKnowledgeSyncLogs
  );

  // =========================
  // Documents
  // =========================
  const createDocument = (payload) => {
    const category = knowledgeCategories.find(
      (item) => item.id === payload.categoryId
    );

    const now = new Date().toISOString();

    const newDocument = {
      id: `doc_${Date.now()}`,
      type: "document",
      title: payload.title?.trim() || "مستند جديد",
      fileName: payload.fileName?.trim() || "new-document.txt",
      fileType: payload.fileType || "txt",
      categoryId: payload.categoryId || knowledgeCategories[0]?.id || null,
      sourceId: "src_upload",
      sourceType: "upload",
      status: payload.status || "draft", // draft | pending | processing | synced | failed
      chunksCount: payload.chunksCount ?? 0,
      fileSize: payload.fileSize ?? 0,
      uploadedBy: payload.uploadedBy || "Admin",
      uploadedAt: now,
      updatedAt: now,
      lastSyncedAt:
        payload.status === "synced" ? now : payload.lastSyncedAt || null,
      storagePath:
        payload.storagePath ||
        `/uploads/knowledge/${payload.fileName || `document-${Date.now()}.txt`}`,
      errorMessage: payload.errorMessage || null,
    };

    setKnowledgeItems((prev) => [newDocument, ...prev]);

    if (newDocument.status === "processing") {
      const syncLog = {
        id: `sync_${Date.now()}`,
        type: "sync",
        documentId: newDocument.id,
        operationType: "initial_sync",
        status: "processing",
        startedAt: now,
        completedAt: null,
        chunksCreated: 0,
        errorMessage: null,
      };

      setKnowledgeSyncLogs((prev) => [syncLog, ...prev]);
    }

    if (newDocument.status === "synced") {
      const syncLog = {
        id: `sync_${Date.now()}`,
        type: "sync",
        documentId: newDocument.id,
        operationType: "initial_sync",
        status: "success",
        startedAt: now,
        completedAt: now,
        chunksCreated: newDocument.chunksCount,
        errorMessage: null,
      };

      setKnowledgeSyncLogs((prev) => [syncLog, ...prev]);
    }

    if (newDocument.status === "failed") {
      const syncLog = {
        id: `sync_${Date.now()}`,
        type: "sync",
        documentId: newDocument.id,
        operationType: "initial_sync",
        status: "failed",
        startedAt: now,
        completedAt: now,
        chunksCreated: 0,
        errorMessage:
          newDocument.errorMessage || "فشلت عملية إدخال المستند إلى قاعدة المعرفة.",
      };

      setKnowledgeSyncLogs((prev) => [syncLog, ...prev]);
    }

    return {
      success: true,
      document: newDocument,
      category,
    };
  };

  const updateDocument = (id, payload) => {
  const documentIndex = mockDocuments.findIndex((item) => item.id === id);

  if (documentIndex === -1) {
    return { success: false, message: "المستند غير موجود." };
  }

  const previousDocument = mockDocuments[documentIndex];

  const nextDocument = {
    ...previousDocument,
    ...payload,
    updatedAt: new Date().toISOString(),
    lastSyncedAt:
      payload.status === "synced"
        ? new Date().toISOString()
        : previousDocument.lastSyncedAt,
  };

  mockDocuments[documentIndex] = nextDocument;

  normalizeDocumentStatusTransition({
    previousDocument,
    nextDocument,
    createSyncLog,
    updateSyncLogStatus,
  });

  syncState();

  return { success: true, data: nextDocument };
};

  const deleteDocument = (documentId) => {
    setKnowledgeItems((prev) => prev.filter((item) => item.id !== documentId));

    setKnowledgeSyncLogs((prev) =>
      prev.filter((log) => log.documentId !== documentId)
    );

    return {
      success: true,
    };
  };

  const deleteDocuments = (documentIds) => {
    setKnowledgeItems((prev) =>
      prev.filter((item) => !documentIds.includes(item.id))
    );

    setKnowledgeSyncLogs((prev) =>
      prev.filter((log) => !documentIds.includes(log.documentId))
    );

    return {
      success: true,
    };
  };

  const resyncDocument = (documentId) => {
    const document = knowledgeItems.find((item) => item.id === documentId);

    if (!document) {
      return {
        success: false,
        message: "المستند غير موجود.",
      };
    }

    const now = new Date().toISOString();

    setKnowledgeItems((prev) =>
      prev.map((item) =>
        item.id === documentId
          ? {
              ...item,
              status: "processing",
              updatedAt: now,
              errorMessage: null,
            }
          : item
      )
    );

    const syncLog = {
      id: `sync_${Date.now()}`,
      type: "sync",
      documentId,
      operationType: "re_sync",
      status: "processing",
      startedAt: now,
      completedAt: null,
      chunksCreated: 0,
      errorMessage: null,
    };

    setKnowledgeSyncLogs((prev) => [syncLog, ...prev]);

    return {
      success: true,
      message: "تمت جدولة إعادة المزامنة بنجاح.",
    };
  };

  const completeSync = (documentId, chunksCount = 0) => {
    const now = new Date().toISOString();

    setKnowledgeItems((prev) =>
      prev.map((item) =>
        item.id === documentId
          ? {
              ...item,
              status: "synced",
              chunksCount,
              updatedAt: now,
              lastSyncedAt: now,
              errorMessage: null,
            }
          : item
      )
    );

    setKnowledgeSyncLogs((prev) =>
      prev.map((log) =>
        log.documentId === documentId && log.status === "processing"
          ? {
              ...log,
              status: "success",
              completedAt: now,
              chunksCreated: chunksCount,
              errorMessage: null,
            }
          : log
      )
    );

    return {
      success: true,
    };
  };

  const failSync = (documentId, errorMessage = "فشلت عملية المزامنة.") => {
    const now = new Date().toISOString();

    setKnowledgeItems((prev) =>
      prev.map((item) =>
        item.id === documentId
          ? {
              ...item,
              status: "failed",
              chunksCount: 0,
              updatedAt: now,
              errorMessage,
            }
          : item
      )
    );

    setKnowledgeSyncLogs((prev) =>
      prev.map((log) =>
        log.documentId === documentId && log.status === "processing"
          ? {
              ...log,
              status: "failed",
              completedAt: now,
              chunksCreated: 0,
              errorMessage,
            }
          : log
      )
    );

    return {
      success: true,
    };
  };

  // =========================
  // Categories
  // =========================
  const createCategory = (payload) => {
    const name = payload.name?.trim();

    if (!name) {
      return {
        success: false,
        message: "اسم التصنيف مطلوب.",
      };
    }

    const normalizedName = name.toLowerCase();

    const isDuplicate = knowledgeCategories.some(
      (item) => item.name.trim().toLowerCase() === normalizedName
    );

    if (isDuplicate) {
      return {
        success: false,
        message: "يوجد تصنيف بنفس الاسم بالفعل.",
      };
    }

    const now = new Date().toISOString();

    const newCategory = {
      id: `cat_${Date.now()}`,
      type: "category",
      name,
      slug:
        payload.slug?.trim() ||
        name
          .toLowerCase()
          .replace(/\s+/g, "-")
          .replace(/[^\w-]/g, ""),
      description: payload.description?.trim() || "",
      isActive: payload.isActive ?? true,
      createdAt: now,
    };

    setKnowledgeCategories((prev) => [newCategory, ...prev]);

    return {
      success: true,
      category: newCategory,
    };
  };

  const updateCategory = (categoryId, payload) => {
    const target = knowledgeCategories.find((item) => item.id === categoryId);

    if (!target) {
      return {
        success: false,
        message: "التصنيف غير موجود.",
      };
    }

    const nextName = payload.name?.trim() ?? target.name;

    const isDuplicate = knowledgeCategories.some(
      (item) =>
        item.id !== categoryId &&
        item.name.trim().toLowerCase() === nextName.trim().toLowerCase()
    );

    if (isDuplicate) {
      return {
        success: false,
        message: "يوجد تصنيف آخر بنفس الاسم.",
      };
    }

    setKnowledgeCategories((prev) =>
      prev.map((item) =>
        item.id === categoryId
          ? {
              ...item,
              name: nextName,
              slug:
                payload.slug?.trim() ||
                nextName
                  .toLowerCase()
                  .replace(/\s+/g, "-")
                  .replace(/[^\w-]/g, ""),
              description: payload.description?.trim() ?? item.description,
              isActive: payload.isActive ?? item.isActive,
            }
          : item
      )
    );

    return {
      success: true,
    };
  };

  const deleteCategory = (categoryId) => {
    const relatedDocuments = knowledgeItems.filter(
      (item) => item.categoryId === categoryId
    );

    if (relatedDocuments.length > 0) {
      return {
        success: false,
        message: "لا يمكن حذف التصنيف لأنه مرتبط بمستندات حالية.",
      };
    }

    setKnowledgeCategories((prev) =>
      prev.filter((item) => item.id !== categoryId)
    );

    return {
      success: true,
    };
  };

  const toggleCategoryStatus = (categoryId) => {
    setKnowledgeCategories((prev) =>
      prev.map((item) =>
        item.id === categoryId
          ? {
              ...item,
              isActive: !item.isActive,
            }
          : item
      )
    );

    return {
      success: true,
    };
  };

  // =========================
  // Data Sources
  // =========================
  const updateDataSourceStatus = (sourceId, status) => {
    setKnowledgeDataSources((prev) =>
      prev.map((item) =>
        item.id === sourceId
          ? {
              ...item,
              status,
              lastSyncAt: new Date().toISOString(),
            }
          : item
      )
    );

    return {
      success: true,
    };
  };

  // =========================
  // Derived helpers
  // =========================
  const documents = useMemo(
    () => knowledgeItems.filter((item) => item.type === "document"),
    [knowledgeItems]
  );

  const categoriesWithCounts = useMemo(() => {
    return knowledgeCategories.map((category) => {
      const documentsCount = documents.filter(
        (doc) => doc.categoryId === category.id
      ).length;

      const syncedDocumentsCount = documents.filter(
        (doc) => doc.categoryId === category.id && doc.status === "synced"
      ).length;

      return {
        ...category,
        documentsCount,
        syncedDocumentsCount,
      };
    });
  }, [knowledgeCategories, documents]);

  const dataSourcesWithCounts = useMemo(() => {
    return knowledgeDataSources.map((source) => {
      const documentsCount = documents.filter(
        (doc) => doc.sourceId === source.id
      ).length;

      const syncedDocumentsCount = documents.filter(
        (doc) => doc.sourceId === source.id && doc.status === "synced"
      ).length;

      return {
        ...source,
        documentsCount,
        syncedDocumentsCount,
      };
    });
  }, [knowledgeDataSources, documents]);

  const syncLogsWithContext = useMemo(() => {
    return knowledgeSyncLogs.map((log) => {
      const document = documents.find((doc) => doc.id === log.documentId);
      const category = knowledgeCategories.find(
        (cat) => cat.id === document?.categoryId
      );

      return {
        ...log,
        documentTitle: document?.title || "مستند غير معروف",
        fileType: document?.fileType || null,
        categoryName: category?.name || "غير مصنف",
      };
    });
  }, [knowledgeSyncLogs, documents, knowledgeCategories]);

  const stats = useMemo(() => {
    const totalDocuments = documents.length;
    const syncedDocuments = documents.filter(
      (item) => item.status === "synced"
    ).length;
    const processingDocuments = documents.filter(
      (item) => item.status === "processing"
    ).length;
    const pendingDocuments = documents.filter(
      (item) => item.status === "pending"
    ).length;
    const failedDocuments = documents.filter(
      (item) => item.status === "failed"
    ).length;
    const draftDocuments = documents.filter(
      (item) => item.status === "draft"
    ).length;
    const totalChunks = documents.reduce(
      (sum, item) => sum + (item.chunksCount || 0),
      0
    );

    return {
      totalDocuments,
      syncedDocuments,
      processingDocuments,
      pendingDocuments,
      failedDocuments,
      draftDocuments,
      totalChunks,
      totalCategories: knowledgeCategories.length,
      activeCategories: knowledgeCategories.filter((item) => item.isActive)
        .length,
      connectedSources: knowledgeDataSources.filter(
        (item) => item.status === "connected"
      ).length,
      totalSyncLogs: knowledgeSyncLogs.length,
    };
  }, [documents, knowledgeCategories, knowledgeDataSources, knowledgeSyncLogs]);

  const value = {
    // Raw state
    knowledgeItems,
    knowledgeCategories,
    knowledgeDataSources,
    knowledgeSyncLogs,

    // Derived
    documents,
    categoriesWithCounts,
    dataSourcesWithCounts,
    syncLogsWithContext,
    stats,

    // Documents actions
    createDocument,
    updateDocument,
    deleteDocument,
    deleteDocuments,
    resyncDocument,
    completeSync,
    failSync,

    // Categories actions
    createCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus,

    // Data sources actions
    updateDataSourceStatus,
  };

  return (
    <KnowledgeContext.Provider value={value}>
      {children}
    </KnowledgeContext.Provider>
  );
}

export function useKnowledge() {
  const context = useContext(KnowledgeContext);

  if (!context) {
    throw new Error("useKnowledge must be used within a KnowledgeProvider");
  }

  return context;
}
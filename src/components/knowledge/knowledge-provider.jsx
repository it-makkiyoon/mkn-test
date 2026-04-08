"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

// Runtime-first: no mock bootstrap imports

import {
  fetchKnowledgeCategories,
  createKnowledgeCategory,
  updateKnowledgeCategory,
  deleteKnowledgeCategory,
  toggleKnowledgeCategoryStatus,
  fetchKnowledgeDocuments,
  createKnowledgeDocument,
  updateKnowledgeDocument,
  deleteKnowledgeDocument,
  bulkDeleteKnowledgeDocuments,
  resyncKnowledgeDocument,
  fetchKnowledgeSources,
  createKnowledgeSource,
  updateKnowledgeSource,
  deleteKnowledgeSource,
  updateKnowledgeSourceStatus,
  fetchKnowledgeSyncLogs,
} from "@/lib/api/knowledge";

const KnowledgeContext = createContext(null);

function isKnowledgeDocument(item) {
  if (!item || typeof item !== "object") return false;

  if (item.type === "document") return true;
  if (item.kind === "document") return true;

  // Runtime-first fallback:
  // real documents usually have one or more of these fields
  if ("fileType" in item) return true;
  if ("file_type" in item) return true;
  if ("chunksCount" in item) return true;
  if ("chunks_count" in item) return true;
  if ("categoryId" in item) return true;
  if ("category_id" in item) return true;
  if ("sourceId" in item) return true;
  if ("source_id" in item) return true;

  return false;
}

function KnowledgeProvider({ children }) {
  const [knowledgeItems, setKnowledgeItems] = useState([]);
  const [knowledgeCategories, setKnowledgeCategories] = useState([]);
  const [knowledgeDataSources, setKnowledgeDataSources] = useState([]);
  const [knowledgeSyncLogs, setKnowledgeSyncLogs] = useState([]);

  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");

  const [documentsLoading, setDocumentsLoading] = useState(true);
  const [documentsError, setDocumentsError] = useState("");

  const [sourcesLoading, setSourcesLoading] = useState(true);
  const [sourcesError, setSourcesError] = useState("");

  const [syncLogsLoading, setSyncLogsLoading] = useState(true);
  const [syncLogsError, setSyncLogsError] = useState("");

  const loadCategories = useCallback(async () => {
    try {
      setCategoriesLoading(true);
      setCategoriesError("");

      const result = await fetchKnowledgeCategories();
      setKnowledgeCategories(result.items || []);
    } catch (error) {
      console.error("Failed to load knowledge categories:", error);
      setCategoriesError("تعذر تحميل تصنيفات قاعدة المعرفة.");
      setKnowledgeCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  const loadDocuments = useCallback(async () => {
    try {
      setDocumentsLoading(true);
      setDocumentsError("");

      const result = await fetchKnowledgeDocuments();
      setKnowledgeItems(result.items || []);
    } catch (error) {
      console.error("Failed to load knowledge documents:", error);
      setDocumentsError("تعذر تحميل مستندات قاعدة المعرفة.");
      setKnowledgeItems([]);
    } finally {
      setDocumentsLoading(false);
    }
  }, []);

  const loadSources = useCallback(async () => {
    try {
      setSourcesLoading(true);
      setSourcesError("");

      const result = await fetchKnowledgeSources();
      setKnowledgeDataSources(result.items || []);
    } catch (error) {
      console.error("Failed to load knowledge sources:", error);
      setSourcesError("تعذر تحميل مصادر البيانات.");
      setKnowledgeDataSources([]);
    } finally {
      setSourcesLoading(false);
    }
  }, []);

  const loadSyncLogs = useCallback(async () => {
    try {
      setSyncLogsLoading(true);
      setSyncLogsError("");

      const result = await fetchKnowledgeSyncLogs();
      setKnowledgeSyncLogs(result.items || []);
    } catch (error) {
      console.error("Failed to load knowledge sync logs:", error);
      setSyncLogsError("تعذر تحميل سجل المزامنة.");
      setKnowledgeSyncLogs([]);
    } finally {
      setSyncLogsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
    loadDocuments();
    loadSources();
    loadSyncLogs();
  }, [loadCategories, loadDocuments, loadSources, loadSyncLogs]);

  const createDocument = async (payload) => {
    try {
      setDocumentsError("");

      const result = await createKnowledgeDocument(payload);

      if (result?.item) {
        setKnowledgeItems((prev) => [result.item, ...prev]);
      }

      await loadDocuments();
      await loadSyncLogs();

      return {
        success: true,
        document: result?.item ?? null,
      };
    } catch (error) {
      const message = error?.response?.data?.message || "تعذر إنشاء المستند.";

      return {
        success: false,
        message,
      };
    }
  };

  const updateDocument = async (id, payload) => {
    try {
      setDocumentsError("");

      const result = await updateKnowledgeDocument(id, payload);

      if (result?.item) {
        setKnowledgeItems((prev) =>
          prev.map((item) => (item.id === id ? result.item : item)),
        );
      }

      await loadDocuments();
      await loadSyncLogs();

      return {
        success: true,
        document: result?.item ?? null,
      };
    } catch (error) {
      const message = error?.response?.data?.message || "تعذر تحديث المستند.";

      return {
        success: false,
        message,
      };
    }
  };

  const deleteDocument = async (documentId) => {
    try {
      setDocumentsError("");

      await deleteKnowledgeDocument(documentId);

      setKnowledgeItems((prev) =>
        prev.filter((item) => item.id !== documentId),
      );

      setKnowledgeSyncLogs((prev) =>
        prev.filter((log) => log.documentId !== documentId),
      );

      await loadDocuments();
      await loadSyncLogs();

      return { success: true };
    } catch (error) {
      const message = error?.response?.data?.message || "تعذر حذف المستند.";

      return {
        success: false,
        message,
      };
    }
  };

  const deleteDocuments = async (documentIds) => {
    try {
      setDocumentsError("");

      await bulkDeleteKnowledgeDocuments(documentIds);

      setKnowledgeItems((prev) =>
        prev.filter((item) => !documentIds.includes(item.id)),
      );

      setKnowledgeSyncLogs((prev) =>
        prev.filter((log) => !documentIds.includes(log.documentId)),
      );

      await loadDocuments();
      await loadSyncLogs();

      return { success: true };
    } catch (error) {
      const message =
        error?.response?.data?.message || "تعذر حذف المستندات المحددة.";

      return {
        success: false,
        message,
      };
    }
  };

  const resyncDocument = async (documentId) => {
    try {
      setDocumentsError("");

      const result = await resyncKnowledgeDocument(documentId);

      if (result?.item) {
        setKnowledgeItems((prev) =>
          prev.map((item) => (item.id === documentId ? result.item : item)),
        );
      }

      await loadDocuments();
      await loadSyncLogs();

      return {
        success: true,
        message: "تمت جدولة إعادة المزامنة بنجاح.",
      };
    } catch (error) {
      const message =
        error?.response?.data?.message || "تعذر إعادة مزامنة المستند.";

      return {
        success: false,
        message,
      };
    }
  };

  const completeSync = () => ({ success: true });
  const failSync = () => ({ success: true });

  const createCategory = async (payload) => {
    try {
      setCategoriesError("");

      const result = await createKnowledgeCategory(payload);

      if (result?.item) {
        setKnowledgeCategories((prev) => [result.item, ...prev]);
      }

      await loadCategories();

      return {
        success: true,
        category: result?.item ?? null,
      };
    } catch (error) {
      const message = error?.response?.data?.message || "تعذر إنشاء التصنيف.";

      return {
        success: false,
        message,
      };
    }
  };

  const updateCategory = async (categoryId, payload) => {
    try {
      setCategoriesError("");

      const result = await updateKnowledgeCategory(categoryId, payload);

      if (result?.item) {
        setKnowledgeCategories((prev) =>
          prev.map((item) => (item.id === categoryId ? result.item : item)),
        );
      }

      await loadCategories();

      return {
        success: true,
        category: result?.item ?? null,
      };
    } catch (error) {
      const message = error?.response?.data?.message || "تعذر تحديث التصنيف.";

      return {
        success: false,
        message,
      };
    }
  };

  const deleteCategory = async (categoryId) => {
    try {
      setCategoriesError("");

      await deleteKnowledgeCategory(categoryId);

      setKnowledgeCategories((prev) =>
        prev.filter((item) => item.id !== categoryId),
      );

      await loadCategories();
      await loadDocuments();

      return {
        success: true,
      };
    } catch (error) {
      const message = error?.response?.data?.message || "تعذر حذف التصنيف.";

      return {
        success: false,
        message,
      };
    }
  };

  const toggleCategoryStatus = async (categoryId) => {
    try {
      setCategoriesError("");

      const result = await toggleKnowledgeCategoryStatus(categoryId);

      if (result.item) {
        setKnowledgeCategories((prev) =>
          prev.map((item) => (item.id === categoryId ? result.item : item)),
        );
      } else {
        await loadCategories();
      }

      return {
        success: true,
      };
    } catch (error) {
      const message =
        error?.response?.data?.message || "تعذر تحديث حالة التصنيف.";

      return {
        success: false,
        message,
      };
    }
  };

  const createDataSource = async (payload) => {
    try {
      setSourcesError("");

      const result = await createKnowledgeSource(payload);

      if (result?.item) {
        setKnowledgeDataSources((prev) => [result.item, ...prev]);
      }

      await loadSources();

      return {
        success: true,
        source: result?.item ?? null,
      };
    } catch (error) {
      const message =
        error?.response?.data?.message || "تعذر إنشاء مصدر البيانات.";

      return {
        success: false,
        message,
      };
    }
  };

  const updateDataSource = async (sourceId, payload) => {
    try {
      setSourcesError("");

      const result = await updateKnowledgeSource(sourceId, payload);

      if (result?.item) {
        setKnowledgeDataSources((prev) =>
          prev.map((item) => (item.id === sourceId ? result.item : item)),
        );
      }

      await loadSources();

      return {
        success: true,
        source: result?.item ?? null,
      };
    } catch (error) {
      const message =
        error?.response?.data?.message || "تعذر تحديث مصدر البيانات.";

      return {
        success: false,
        message,
      };
    }
  };

  const deleteDataSource = async (sourceId) => {
    try {
      setSourcesError("");

      await deleteKnowledgeSource(sourceId);

      setKnowledgeDataSources((prev) =>
        prev.filter((item) => item.id !== sourceId),
      );

      await loadSources();
      await loadDocuments();

      return {
        success: true,
      };
    } catch (error) {
      const message =
        error?.response?.data?.message || "تعذر حذف مصدر البيانات.";

      return {
        success: false,
        message,
      };
    }
  };

  const updateDataSourceStatusAction = async (sourceId, status) => {
    try {
      setSourcesError("");

      const result = await updateKnowledgeSourceStatus(sourceId, status);

      if (result?.item) {
        setKnowledgeDataSources((prev) =>
          prev.map((item) => (item.id === sourceId ? result.item : item)),
        );
      }

      await loadSources();
      await loadDocuments();

      return { success: true };
    } catch (error) {
      const message =
        error?.response?.data?.message || "تعذر تحديث حالة مصدر البيانات.";

      return {
        success: false,
        message,
      };
    }
  };

  const documents = useMemo(
    () => knowledgeItems.filter((item) => isKnowledgeDocument(item)),
    [knowledgeItems],
  );

  const categoriesWithCounts = useMemo(() => {
    return knowledgeCategories.map((category) => {
      const categoryId = category.id;

      const fallbackDocumentsCount = documents.filter((doc) => {
        const docCategoryId = doc.categoryId ?? doc.category_id ?? null;
        return docCategoryId === categoryId;
      }).length;

      const fallbackSyncedDocumentsCount = documents.filter((doc) => {
        const docCategoryId = doc.categoryId ?? doc.category_id ?? null;
        return (
          docCategoryId === categoryId &&
          (doc.status === "synced" || doc.status === "completed")
        );
      }).length;

      return {
        ...category,
        documentsCount:
          category.documentsCount ??
          category.documents_count ??
          fallbackDocumentsCount,
        syncedDocumentsCount:
          category.syncedDocumentsCount ??
          category.synced_documents_count ??
          fallbackSyncedDocumentsCount,
      };
    });
  }, [knowledgeCategories, documents]);

  const dataSourcesWithCounts = useMemo(() => {
    return knowledgeDataSources.map((source) => {
      const sourceId = source.id;

      const documentsCount = documents.filter((doc) => {
        const docSourceId = doc.sourceId ?? doc.source_id ?? null;
        return docSourceId === sourceId;
      }).length;

      const syncedDocumentsCount = documents.filter((doc) => {
        const docSourceId = doc.sourceId ?? doc.source_id ?? null;
        return (
          docSourceId === sourceId &&
          (doc.status === "synced" || doc.status === "completed")
        );
      }).length;

      return {
        ...source,
        documentsCount:
          source.documentsCount ?? source.documents_count ?? documentsCount,
        syncedDocumentsCount:
          source.syncedDocumentsCount ??
          source.synced_documents_count ??
          syncedDocumentsCount,
      };
    });
  }, [knowledgeDataSources, documents]);

  const syncLogsWithContext = useMemo(() => {
    return knowledgeSyncLogs.map((log) => {
      const logDocumentId = log.documentId ?? log.document_id ?? null;

      const document = documents.find((doc) => doc.id === logDocumentId);

      const documentCategoryId =
        document?.categoryId ?? document?.category_id ?? null;

      const category = knowledgeCategories.find(
        (cat) => cat.id === documentCategoryId,
      );

      return {
        ...log,
        documentTitle:
          document?.title ||
          document?.name ||
          document?.filename ||
          "مستند غير معروف",
        fileType: document?.fileType ?? document?.file_type ?? null,
        categoryName: category?.name || "غير مصنف",
      };
    });
  }, [knowledgeSyncLogs, documents, knowledgeCategories]);

  const stats = useMemo(() => {
    const totalDocuments = documents.length;

    const syncedDocuments = documents.filter(
      (item) => item.status === "synced" || item.status === "completed",
    ).length;

    const processingDocuments = documents.filter(
      (item) =>
        item.status === "processing" ||
        item.status === "queued" ||
        item.status === "indexing",
    ).length;

    const pendingDocuments = documents.filter(
      (item) => item.status === "pending",
    ).length;

    const failedDocuments = documents.filter(
      (item) => item.status === "failed" || item.status === "error",
    ).length;

    const draftDocuments = documents.filter(
      (item) => item.status === "draft",
    ).length;

    const totalChunks = documents.reduce(
      (sum, item) => sum + (item.chunksCount ?? item.chunks_count ?? 0),
      0,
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
      activeCategories: knowledgeCategories.filter(
        (item) => item.isActive ?? item.is_active,
      ).length,
      connectedSources: knowledgeDataSources.filter(
        (item) => item.status === "connected" || item.status === "active",
      ).length,
      totalSyncLogs: knowledgeSyncLogs.length,
    };
  }, [documents, knowledgeCategories, knowledgeDataSources, knowledgeSyncLogs]);

  const reloadAll = useCallback(async () => {
    await Promise.all([
      loadCategories(),
      loadDocuments(),
      loadSources(),
      loadSyncLogs(),
    ]);
  }, [loadCategories, loadDocuments, loadSources, loadSyncLogs]);

  const value = {
    knowledgeItems,
    knowledgeCategories,
    knowledgeDataSources,
    knowledgeSyncLogs,

    categoriesLoading,
    categoriesError,
    refetchCategories: loadCategories,

    documentsLoading,
    documentsError,
    refetchDocuments: loadDocuments,

    sourcesLoading,
    sourcesError,
    refetchSources: loadSources,

    syncLogsLoading,
    syncLogsError,
    reloadAll,
    refetchSyncLogs: loadSyncLogs,

    documents,
    categoriesWithCounts,
    dataSourcesWithCounts,
    syncLogsWithContext,
    stats,

    createDocument,
    updateDocument,
    deleteDocument,
    deleteDocuments,
    resyncDocument,
    completeSync,
    failSync,

    createCategory,
    updateCategory,
    deleteCategory,
    toggleCategoryStatus,

    createDataSource,
    updateDataSource,
    deleteDataSource,
    updateDataSourceStatus: updateDataSourceStatusAction,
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

export default KnowledgeProvider;

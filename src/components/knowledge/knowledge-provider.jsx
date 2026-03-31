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
  knowledgeItems as initialKnowledgeItems,
  knowledgeDataSources as initialKnowledgeDataSources,
  knowledgeSyncLogs as initialKnowledgeSyncLogs,
} from "@/lib/mock/knowledge-base-data";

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

export function KnowledgeProvider({ children }) {
  const [knowledgeItems, setKnowledgeItems] = useState(initialKnowledgeItems);
  const [knowledgeCategories, setKnowledgeCategories] = useState([]);
  const [knowledgeDataSources, setKnowledgeDataSources] = useState(
    initialKnowledgeDataSources,
  );
  const [knowledgeSyncLogs, setKnowledgeSyncLogs] = useState(
    initialKnowledgeSyncLogs,
  );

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

  // =========================
  // Documents (API)
  // =========================
  const createDocument = async (payload) => {
    try {
      setDocumentsError("");

      const result = await createKnowledgeDocument(payload);

      setKnowledgeItems((prev) => [result.item, ...prev]);

      return {
        success: true,
        document: result.item,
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

      setKnowledgeItems((prev) =>
        prev.map((item) => (item.id === id ? result.item : item)),
      );

      return {
        success: true,
        document: result.item,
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

      if (result.item) {
        setKnowledgeItems((prev) =>
          prev.map((item) => (item.id === documentId ? result.item : item)),
        );
      } else {
        await loadDocuments();
      }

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

  // =========================
  // Categories (API)
  // =========================
  const createCategory = async (payload) => {
    try {
      setCategoriesError("");

      const result = await createKnowledgeCategory(payload);

      setKnowledgeCategories((prev) => [result.item, ...prev]);

      return {
        success: true,
        category: result.item,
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

      setKnowledgeCategories((prev) =>
        prev.map((item) => (item.id === categoryId ? result.item : item)),
      );

      return {
        success: true,
        category: result.item,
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

  // =========================
  // Data Sources (API)
  // =========================
  const createDataSource = async (payload) => {
    try {
      setSourcesError("");

      const result = await createKnowledgeSource(payload);

      setKnowledgeDataSources((prev) => [result.item, ...prev]);

      return {
        success: true,
        source: result.item,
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

      setKnowledgeDataSources((prev) =>
        prev.map((item) => (item.id === sourceId ? result.item : item)),
      );

      return {
        success: true,
        source: result.item,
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

      if (result.item) {
        setKnowledgeDataSources((prev) =>
          prev.map((item) => (item.id === sourceId ? result.item : item)),
        );
      } else {
        await loadSources();
      }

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

  // =========================
  // Derived helpers
  // =========================
  const documents = useMemo(
    () => knowledgeItems.filter((item) => item.type === "document"),
    [knowledgeItems],
  );

  const categoriesWithCounts = useMemo(() => {
    return knowledgeCategories.map((category) => {
      const fallbackDocumentsCount = documents.filter(
        (doc) => doc.categoryId === category.id,
      ).length;

      const fallbackSyncedDocumentsCount = documents.filter(
        (doc) => doc.categoryId === category.id && doc.status === "synced",
      ).length;

      return {
        ...category,
        documentsCount: category.documentsCount ?? fallbackDocumentsCount,
        syncedDocumentsCount:
          category.syncedDocumentsCount ?? fallbackSyncedDocumentsCount,
      };
    });
  }, [knowledgeCategories, documents]);

  const dataSourcesWithCounts = useMemo(() => {
    return knowledgeDataSources.map((source) => {
      const documentsCount = documents.filter(
        (doc) => doc.sourceId === source.id,
      ).length;

      const syncedDocumentsCount = documents.filter(
        (doc) => doc.sourceId === source.id && doc.status === "synced",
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
        (cat) => cat.id === document?.categoryId,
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
      (item) => item.status === "synced",
    ).length;
    const processingDocuments = documents.filter(
      (item) => item.status === "processing",
    ).length;
    const pendingDocuments = documents.filter(
      (item) => item.status === "pending",
    ).length;
    const failedDocuments = documents.filter(
      (item) => item.status === "failed",
    ).length;
    const draftDocuments = documents.filter(
      (item) => item.status === "draft",
    ).length;
    const totalChunks = documents.reduce(
      (sum, item) => sum + (item.chunksCount || 0),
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
      activeCategories: knowledgeCategories.filter((item) => item.isActive)
        .length,
      connectedSources: knowledgeDataSources.filter(
        (item) => item.status === "connected",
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

    // Loading / Error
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
    refetchSyncLogs: loadSyncLogs,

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

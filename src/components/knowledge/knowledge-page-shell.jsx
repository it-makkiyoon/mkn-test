"use client";

import { useMemo, useState } from "react";
import KnowledgePageHeader from "@/components/knowledge/knowledge-page-header";
import KnowledgeTabs from "@/components/knowledge/knowledge-tabs";
import KnowledgeStats from "@/components/knowledge/knowledge-stats";
import KnowledgeFilters from "@/components/knowledge/knowledge-filters";
import KnowledgeTable from "@/components/knowledge/knowledge-table";
import { useKnowledge } from "@/components/knowledge/knowledge-provider";

export default function KnowledgePageShell({
  title,
  description,
  filter = "documents",
  showStats = false,
}) {
  const {
    documents,
    categoriesWithCounts,
    dataSourcesWithCounts,
    syncLogsWithContext,
    categoriesLoading,
    categoriesError,
    refetchCategories,
    documentsLoading,
    documentsError,
    refetchDocuments,
    sourcesLoading,
    sourcesError,
    refetchSources,
    syncLogsLoading,
    syncLogsError,
    refetchSyncLogs,
  } = useKnowledge();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const filteredItems = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    const matches = (value) =>
      String(value || "")
        .toLowerCase()
        .includes(normalizedSearch);

    let items = [];

    if (filter === "documents") {
      items = documents.filter((item) => {
        const matchesSearch =
          !normalizedSearch ||
          matches(item.title) ||
          matches(item.fileName) ||
          matches(item.fileType) ||
          matches(item.status);

        const matchesStatus =
          statusFilter === "all" ? true : item.status === statusFilter;

        const matchesCategory =
          categoryFilter === "all" ? true : item.categoryId === categoryFilter;

        return matchesSearch && matchesStatus && matchesCategory;
      });
    }

    if (filter === "categories") {
      items = categoriesWithCounts.filter((item) => {
        if (!normalizedSearch) return true;

        return (
          matches(item.name) || matches(item.description) || matches(item.slug)
        );
      });
    }

    if (filter === "data-sources") {
      items = dataSourcesWithCounts.filter((item) => {
        if (!normalizedSearch) return true;

        return (
          matches(item.name) || matches(item.sourceType) || matches(item.status)
        );
      });
    }

    if (filter === "sync-status") {
      items = syncLogsWithContext.filter((item) => {
        if (!normalizedSearch) return true;

        return (
          matches(item.documentTitle) ||
          matches(item.operationType) ||
          matches(item.status) ||
          matches(item.categoryName)
        );
      });
    }

    return items;
  }, [
    searchTerm,
    filter,
    documents,
    categoriesWithCounts,
    dataSourcesWithCounts,
    syncLogsWithContext,
    statusFilter,
    categoryFilter,
  ]);

  if (filter === "categories" && categoriesLoading) {
    return (
      <div className="space-y-6">
        <KnowledgePageHeader
          title={title}
          description={description}
          filter={filter}
        />

        <KnowledgeTabs />

        {showStats ? <KnowledgeStats /> : null}

        <div className="p-6 text-sm border shadow-sm rounded-2xl bg-card text-muted-foreground">
          جارٍ تحميل تصنيفات قاعدة المعرفة...
        </div>
      </div>
    );
  }

  if (filter === "categories" && categoriesError) {
    return (
      <div className="space-y-6">
        <KnowledgePageHeader
          title={title}
          description={description}
          filter={filter}
        />

        <KnowledgeTabs />

        {showStats ? <KnowledgeStats /> : null}

        <div className="p-6 text-sm text-red-700 border border-red-200 shadow-sm rounded-2xl bg-red-50 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          <div className="space-y-3">
            <p>{categoriesError}</p>

            <button
              type="button"
              onClick={refetchCategories}
              className="inline-flex items-center px-3 py-2 text-sm font-medium border rounded-xl"
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (filter === "documents" && documentsLoading) {
    return (
      <div className="space-y-6">
        <KnowledgePageHeader
          title={title}
          description={description}
          filter={filter}
        />

        <KnowledgeTabs />

        {showStats ? <KnowledgeStats /> : null}

        <div className="p-6 text-sm border shadow-sm rounded-2xl bg-card text-muted-foreground">
          جارٍ تحميل مستندات قاعدة المعرفة...
        </div>
      </div>
    );
  }

  if (filter === "documents" && documentsError) {
    return (
      <div className="space-y-6">
        <KnowledgePageHeader
          title={title}
          description={description}
          filter={filter}
        />

        <KnowledgeTabs />

        {showStats ? <KnowledgeStats /> : null}

        <div className="p-6 text-sm text-red-700 border border-red-200 shadow-sm rounded-2xl bg-red-50 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          <div className="space-y-3">
            <p>{documentsError}</p>

            <button
              type="button"
              onClick={refetchDocuments}
              className="inline-flex items-center px-3 py-2 text-sm font-medium border rounded-xl"
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (filter === "data-sources" && sourcesLoading) {
    return (
      <div className="space-y-6">
        <KnowledgePageHeader
          title={title}
          description={description}
          filter={filter}
        />

        <KnowledgeTabs />

        {showStats ? <KnowledgeStats /> : null}

        <div className="p-6 text-sm border shadow-sm rounded-2xl bg-card text-muted-foreground">
          جارٍ تحميل مصادر البيانات...
        </div>
      </div>
    );
  }

  if (filter === "data-sources" && sourcesError) {
    return (
      <div className="space-y-6">
        <KnowledgePageHeader
          title={title}
          description={description}
          filter={filter}
        />

        <KnowledgeTabs />

        {showStats ? <KnowledgeStats /> : null}

        <div className="p-6 text-sm text-red-700 border border-red-200 shadow-sm rounded-2xl bg-red-50 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          <div className="space-y-3">
            <p>{sourcesError}</p>

            <button
              type="button"
              onClick={refetchSources}
              className="inline-flex items-center px-3 py-2 text-sm font-medium border rounded-xl"
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (filter === "sync-status" && syncLogsLoading) {
    return (
      <div className="space-y-6">
        <KnowledgePageHeader
          title={title}
          description={description}
          filter={filter}
        />

        <KnowledgeTabs />

        {showStats ? <KnowledgeStats /> : null}

        <div className="p-6 text-sm border shadow-sm rounded-2xl bg-card text-muted-foreground">
          جارٍ تحميل سجل المزامنة...
        </div>
      </div>
    );
  }

  if (filter === "sync-status" && syncLogsError) {
    return (
      <div className="space-y-6">
        <KnowledgePageHeader
          title={title}
          description={description}
          filter={filter}
        />

        <KnowledgeTabs />

        {showStats ? <KnowledgeStats /> : null}

        <div className="p-6 text-sm text-red-700 border border-red-200 shadow-sm rounded-2xl bg-red-50 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300">
          <div className="space-y-3">
            <p>{syncLogsError}</p>

            <button
              type="button"
              onClick={refetchSyncLogs}
              className="inline-flex items-center px-3 py-2 text-sm font-medium border rounded-xl"
            >
              إعادة المحاولة
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <KnowledgePageHeader
        title={title}
        description={description}
        filter={filter}
      />

      <KnowledgeTabs />

      {showStats ? <KnowledgeStats /> : null}

      <KnowledgeFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        view={filter}
        resultsCount={filteredItems.length}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        categories={categoriesWithCounts}
      />

      <KnowledgeTable items={filteredItems} view={filter} />
    </div>
  );
}

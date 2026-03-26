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
  } = useKnowledge();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const filteredItems = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    const matches = (value) =>
      String(value || "").toLowerCase().includes(normalizedSearch);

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

        return matches(item.name) || matches(item.description) || matches(item.slug);
      });
    }

    if (filter === "data_sources") {
      items = dataSourcesWithCounts.filter((item) => {
        if (!normalizedSearch) return true;

        return (
          matches(item.name) ||
          matches(item.sourceType) ||
          matches(item.status)
        );
      });
    }

    if (filter === "sync_logs") {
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
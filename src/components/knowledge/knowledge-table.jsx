"use client";

import KnowledgeCategoryDialog from "@/components/knowledge/knowledge-category-dialog";
import DeleteKnowledgeCategoryDialog from "@/components/knowledge/delete-knowledge-category-dialog";
import KnowledgeSourceDialog from "@/components/knowledge/knowledge-source-dialog";
import DeleteKnowledgeSourceDialog from "@/components/knowledge/delete-knowledge-source-dialog";
import DeleteKnowledgeItemsDialog from "@/components/knowledge/delete-knowledge-items-dialog";
import { useEffect, useMemo, useState } from "react";
import {
  MoreHorizontal,
  RefreshCcw,
  Trash2,
  FileText,
  FolderTree,
  Link2,
  Activity,
  CheckCircle2,
  XCircle,
  Clock3,
  LoaderCircle,
  AlertTriangle,
  Bot,
  BotOff,
} from "lucide-react";
import { useKnowledge } from "@/components/knowledge/knowledge-provider";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getDocumentStatusLabel(status) {
  const map = {
    draft: "مسودة",
    pending: "قيد الانتظار",
    processing: "قيد المعالجة",
    synced: "تمت المزامنة",
    failed: "فشل",
  };

  return map[status] || status;
}

function getDocumentStatusClass(status) {
  const map = {
    draft: "bg-muted text-muted-foreground",
    pending:
      "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
    processing:
      "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
    synced:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
    failed: "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-300",
  };

  return map[status] || "bg-muted text-muted-foreground";
}

function DocumentStatusIcon({ status }) {
  const label = getDocumentStatusLabel(status);
  const className = getDocumentStatusClass(status);

  const Icon =
    status === "synced"
      ? CheckCircle2
      : status === "failed"
        ? XCircle
        : status === "processing"
          ? LoaderCircle
          : status === "pending"
            ? Clock3
            : AlertTriangle;

  const spinClass = status === "processing" ? "animate-spin" : "";

  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${className}`}
    >
      <Icon className={`h-4 w-4 ${spinClass}`} />
    </span>
  );
}

function DocumentRagIcon({ isChatReady }) {
  const label = isChatReady ? "جاهز" : "غير جاهز";

  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${
        isChatReady
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
          : "bg-muted text-muted-foreground"
      }`}
    >
      {isChatReady ? (
        <Bot className="w-4 h-4" />
      ) : (
        <BotOff className="w-4 h-4" />
      )}
    </span>
  );
}

function getProcessingStatusLabel(status) {
  const map = {
    queued: "في الانتظار",
    uploading: "جارٍ الرفع",
    uploaded: "تم الرفع",
    indexing: "جارٍ الفهرسة",
    indexed: "جاهز",
    ready: "جاهز",
    failed: "فشل",
  };

  return map[status] || status || "—";
}

function getProcessingStatusClass(status) {
  const map = {
    queued:
      "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
    uploading:
      "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
    uploaded: "bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300",
    indexing:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300",
    indexed:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
    ready:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
    failed: "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-300",
  };

  return map[status] || "bg-muted text-muted-foreground";
}

function getSyncLogStatusLabel(status) {
  const map = {
    processing: "قيد المعالجة",
    success: "نجحت العملية",
    failed: "فشل",
  };

  return map[status] || status;
}

function getSyncLogStatusClass(status) {
  const map = {
    processing:
      "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
    success:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
    failed: "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-300",
  };

  return map[status] || "bg-muted text-muted-foreground";
}

function getCategoryStatusLabel(isActive) {
  return isActive ? "نشط" : "مخفي";
}

function getCategoryStatusClass(isActive) {
  return isActive
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
    : "bg-muted text-muted-foreground";
}

function getSourceStatusLabel(status) {
  const map = {
    connected: "متصل",
    disconnected: "غير متصل",
    error: "خطأ",
  };

  return map[status] || status;
}

function getSourceStatusClass(status) {
  const map = {
    connected:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
    disconnected: "bg-muted text-muted-foreground",
    error: "bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-300",
  };

  return map[status] || "bg-muted text-muted-foreground";
}

function StatusBadge({ label, className }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${className}`}
    >
      {label}
    </span>
  );
}

function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8 text-center shadow-sm">
      <div className="flex items-center justify-center border h-14 w-14 rounded-2xl bg-muted/40">
        <Icon className="w-6 h-6 text-muted-foreground" />
      </div>

      <div className="space-y-1">
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function TableWrapper({ children }) {
  return (
    <div className="overflow-hidden border shadow-sm rounded-2xl bg-card">
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

export default function KnowledgeTable({ items = [], view = "documents" }) {
  const {
    categoriesWithCounts,
    deleteDocument,
    deleteDocuments,
    resyncDocument,
    completeSync,
    failSync,
    toggleCategoryStatus,
    updateDataSourceStatus,
  } = useKnowledge();

  const [selectedIds, setSelectedIds] = useState([]);
  const [isCategoryStatusUpdating, setIsCategoryStatusUpdating] =
    useState(null);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [documentActionLoadingId, setDocumentActionLoadingId] = useState(null);

  const [isCategoryEditDialogOpen, setIsCategoryEditDialogOpen] =
    useState(false);
  const [isCategoryDeleteDialogOpen, setIsCategoryDeleteDialogOpen] =
    useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [isSourceEditDialogOpen, setIsSourceEditDialogOpen] = useState(false);
  const [isSourceDeleteDialogOpen, setIsSourceDeleteDialogOpen] =
    useState(false);
  const [selectedSource, setSelectedSource] = useState(null);
  const [isDeleteItemsDialogOpen, setIsDeleteItemsDialogOpen] = useState(false);
  const [documentIdsToDelete, setDocumentIdsToDelete] = useState([]);

  useEffect(() => {
    if (view !== "documents") {
      setSelectedIds([]);
    }
  }, [view]);

  const handleEditSource = (source) => {
    setSelectedSource(source);
    setIsSourceEditDialogOpen(true);
  };

  const handleDeleteSource = (source) => {
    setSelectedSource(source);
    setIsSourceDeleteDialogOpen(true);
  };

  const handleToggleCategoryStatus = async (categoryId) => {
    try {
      setIsCategoryStatusUpdating(categoryId);
      await toggleCategoryStatus(categoryId);
    } finally {
      setIsCategoryStatusUpdating(null);
    }
  };

  const handleEditCategory = (category) => {
    setSelectedCategory(category);
    setIsCategoryEditDialogOpen(true);
  };

  const handleDeleteCategory = (category) => {
    setSelectedCategory(category);
    setIsCategoryDeleteDialogOpen(true);
  };

  const categoryMap = useMemo(() => {
    return Object.fromEntries(
      categoriesWithCounts.map((item) => [item.id, item]),
    );
  }, [categoriesWithCounts]);

  const allSelected =
    view === "documents" &&
    items.length > 0 &&
    selectedIds.length === items.length;

  const toggleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(items.map((item) => item.id));
      return;
    }

    setSelectedIds([]);
  };

  const toggleRowSelection = (id, checked) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
      return;
    }

    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const handleResyncDocument = async (documentId) => {
    try {
      setDocumentActionLoadingId(documentId);
      await resyncDocument(documentId);
    } finally {
      setDocumentActionLoadingId(null);
    }
  };

  if (view === "documents") {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={FileText}
          title="لا توجد مستندات"
          description="لا توجد بيانات حالياً."
        />
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border shadow-sm rounded-2xl bg-card">
          <div className="text-sm text-muted-foreground">
            عرض{" "}
            <span className="font-medium text-foreground">{items.length}</span>{" "}
            مستند
            {selectedIds.length > 0 ? (
              <>
                {" "}
                • المحدد{" "}
                <span className="font-medium text-foreground">
                  {selectedIds.length}
                </span>
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setDocumentIdsToDelete(selectedIds);
                setIsDeleteItemsDialogOpen(true);
              }}
              disabled={selectedIds.length === 0 || isBulkDeleting}
            >
              {isBulkDeleting ? "جارٍ الحذف..." : "حذف المحدد"}
            </Button>
          </div>
        </div>

        <TableWrapper>
          <table className="w-full min-w-[980px] text-sm">
            <thead className="bg-muted/40">
              <tr className="border-b">
                <th className="w-12 px-4 py-3 text-right">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={(checked) =>
                      toggleSelectAll(Boolean(checked))
                    }
                    aria-label="تحديد الكل"
                  />
                </th>
                <th className="px-4 py-3 font-medium text-right">#</th>
                <th className="px-4 py-3 font-medium text-right">العنوان</th>
                <th className="px-4 py-3 font-medium text-right">التصنيف</th>
                <th className="px-4 py-3 font-medium text-right">الحالة</th>
                <th className="px-4 py-3 font-medium text-right">RAG</th>
                <th className="px-4 py-3 font-medium text-right">
                  تاريخ الإنشاء
                </th>
                <th className="px-4 py-3 font-medium text-right">الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item, index) => {
                const category = categoryMap[item.categoryId];

                return (
                  <tr key={item.id} className="border-b last:border-b-0">
                    <td className="px-4 py-3">
                      <Checkbox
                        checked={selectedIds.includes(item.id)}
                        onCheckedChange={(checked) =>
                          toggleRowSelection(item.id, Boolean(checked))
                        }
                        aria-label={`تحديد ${item.title}`}
                      />
                    </td>

                    <td className="px-4 py-3 font-medium">{index + 1}</td>

                    <td className="px-4 py-3">
                      <div className="space-y-0.5">
                        <div className="font-medium">{item.title}</div>
                        <div className="text-xs uppercase text-muted-foreground"></div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      {category?.name || "غير مصنف"}
                    </td>

                    <td className="px-4 py-3">
                      <DocumentStatusIcon status={item.status} />
                    </td>

                    <td className="px-4 py-3">
                      <DocumentRagIcon isChatReady={item.isChatReady} />
                    </td>

                    <td className="px-4 py-3">{formatDate(item.createdAt)}</td>
                    <td className="px-4 py-3">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-8 h-8"
                          >
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            disabled={documentActionLoadingId === item.id}
                            onClick={() => handleResyncDocument(item.id)}
                          >
                            <RefreshCcw className="w-4 h-4 ml-2" />
                            إعادة المزامنة
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() =>
                              completeSync(
                                item.id,
                                item.chunksCount > 0 ? item.chunksCount : 24,
                              )
                            }
                          >
                            <CheckCircle2 className="w-4 h-4 ml-2" />
                            محاكاة نجاح
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() =>
                              failSync(item.id, "فشل أثناء معالجة المستند.")
                            }
                          >
                            <XCircle className="w-4 h-4 ml-2" />
                            محاكاة فشل
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            disabled={
                              documentActionLoadingId === item.id ||
                              (isDeleteItemsDialogOpen &&
                                documentIdsToDelete.includes(item.id))
                            }
                            onClick={() => {
                              setDocumentIdsToDelete([item.id]);
                              setIsDeleteItemsDialogOpen(true);
                            }}
                            className="text-red-600 focus:text-red-600"
                          >
                            <Trash2 className="w-4 h-4 ml-2" />
                            حذف المستند
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableWrapper>

        <DeleteKnowledgeItemsDialog
          open={isDeleteItemsDialogOpen}
          onOpenChange={(open) => {
            setIsDeleteItemsDialogOpen(open);
            if (!open) {
              setDocumentIdsToDelete([]);
            }
          }}
          count={documentIdsToDelete.length}
          onConfirm={async () => {
            if (documentIdsToDelete.length === 0) return;

            try {
              if (documentIdsToDelete.length === 1) {
                setDocumentActionLoadingId(documentIdsToDelete[0]);
                const result = await deleteDocument(documentIdsToDelete[0]);

                if (result?.success) {
                  setSelectedIds((prev) =>
                    prev.filter((id) => !documentIdsToDelete.includes(id)),
                  );
                  setIsDeleteItemsDialogOpen(false);
                  setDocumentIdsToDelete([]);
                }
              } else {
                setIsBulkDeleting(true);
                const result = await deleteDocuments(documentIdsToDelete);

                if (result?.success) {
                  setSelectedIds((prev) =>
                    prev.filter((id) => !documentIdsToDelete.includes(id)),
                  );
                  setIsDeleteItemsDialogOpen(false);
                  setDocumentIdsToDelete([]);
                }
              }
            } finally {
              setIsBulkDeleting(false);
              setDocumentActionLoadingId(null);
            }
          }}
        />
      </div>
    );
  }

  if (view === "categories") {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={FolderTree}
          title="لا توجد تصنيفات"
          description="لا توجد بيانات حالياً."
        />
      );
    }

    return (
      <>
        <TableWrapper>
          <table className="w-full min-w-[950px] text-sm">
            <thead className="bg-muted/40">
              <tr className="border-b">
                <th className="px-4 py-3 font-medium text-right">#</th>
                <th className="px-4 py-3 font-medium text-right">
                  اسم التصنيف
                </th>
                <th className="px-4 py-3 font-medium text-right">الوصف</th>
                <th className="px-4 py-3 font-medium text-right">
                  عدد المستندات
                </th>
                <th className="px-4 py-3 font-medium text-right">المتزامنة</th>
                <th className="px-4 py-3 font-medium text-right">الحالة</th>
                <th className="px-4 py-3 font-medium text-right">الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item, index) => (
                <tr key={item.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3 font-medium">{index + 1}</td>

                  <td className="px-4 py-3">
                    <div className="space-y-0.5">
                      <div className="font-medium">{item.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {item.slug}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-muted-foreground">
                    {item.description || "—"}
                  </td>

                  <td className="px-4 py-3 font-medium">
                    {item.documentsCount}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {item.syncedDocumentsCount}
                  </td>

                  <td className="px-4 py-3">
                    <StatusBadge
                      label={getCategoryStatusLabel(item.isActive)}
                      className={getCategoryStatusClass(item.isActive)}
                    />
                  </td>

                  <td className="px-4 py-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="w-8 h-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleEditCategory(item)}
                        >
                          <FileText className="w-4 h-4 ml-2" />
                          تعديل التصنيف
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          disabled={isCategoryStatusUpdating === item.id}
                          onClick={() => handleToggleCategoryStatus(item.id)}
                        >
                          <Activity className="w-4 h-4 ml-2" />
                          {isCategoryStatusUpdating === item.id
                            ? "جارٍ التحديث..."
                            : item.isActive
                              ? "إخفاء التصنيف"
                              : "تفعيل التصنيف"}
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => handleDeleteCategory(item)}
                          className="text-red-600 focus:text-red-600"
                        >
                          <Trash2 className="w-4 h-4 ml-2" />
                          حذف التصنيف
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrapper>

        <KnowledgeCategoryDialog
          open={isCategoryEditDialogOpen}
          onOpenChange={(open) => {
            setIsCategoryEditDialogOpen(open);
            if (!open) {
              setSelectedCategory(null);
            }
          }}
          mode="edit"
          initialData={selectedCategory}
        />

        <DeleteKnowledgeCategoryDialog
          open={isCategoryDeleteDialogOpen}
          onOpenChange={(open) => {
            setIsCategoryDeleteDialogOpen(open);
            if (!open) {
              setSelectedCategory(null);
            }
          }}
          category={selectedCategory}
        />
      </>
    );
  }

  if (view === "data-sources") {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={Link2}
          title="لا توجد مصادر بيانات"
          description="لا توجد بيانات حالياً."
        />
      );
    }

    return (
      <>
        <TableWrapper>
          <table className="w-full min-w-[950px] text-sm">
            <thead className="bg-muted/40">
              <tr className="border-b">
                <th className="px-4 py-3 font-medium text-right">#</th>
                <th className="px-4 py-3 font-medium text-right">اسم المصدر</th>
                <th className="px-4 py-3 font-medium text-right">النوع</th>
                <th className="px-4 py-3 font-medium text-right">الحالة</th>
                <th className="px-4 py-3 font-medium text-right">
                  عدد المستندات
                </th>
                <th className="px-4 py-3 font-medium text-right">المتزامنة</th>
                <th className="px-4 py-3 font-medium text-right">آخر مزامنة</th>
                <th className="px-4 py-3 font-medium text-right">الإجراءات</th>
              </tr>
            </thead>

            <tbody>
              {items.map((item, index) => (
                <tr key={item.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3 font-medium">{index + 1}</td>
                  <td className="px-4 py-3 font-medium">{item.name}</td>
                  <td className="px-4 py-3 uppercase">{item.sourceType}</td>

                  <td className="px-4 py-3">
                    <StatusBadge
                      label={getSourceStatusLabel(item.status)}
                      className={getSourceStatusClass(item.status)}
                    />
                  </td>

                  <td className="px-4 py-3 font-medium">
                    {item.documentsCount}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {item.syncedDocumentsCount}
                  </td>
                  <td className="px-4 py-3">{formatDate(item.lastSyncAt)}</td>

                  <td className="px-4 py-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="w-8 h-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleEditSource(item)}
                        >
                          <FileText className="w-4 h-4 ml-2" />
                          تعديل المصدر
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() =>
                            updateDataSourceStatus(
                              item.id,
                              item.status === "connected"
                                ? "disconnected"
                                : "connected",
                            )
                          }
                        >
                          <Activity className="w-4 h-4 ml-2" />
                          {item.status === "connected"
                            ? "تعيين كغير متصل"
                            : "تعيين كمتصل"}
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => handleDeleteSource(item)}
                          className="text-red-600 focus:text-red-600"
                        >
                          <Trash2 className="w-4 h-4 ml-2" />
                          حذف المصدر
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrapper>

        <KnowledgeSourceDialog
          open={isSourceEditDialogOpen}
          onOpenChange={(open) => {
            setIsSourceEditDialogOpen(open);
            if (!open) {
              setSelectedSource(null);
            }
          }}
          mode="edit"
          initialData={selectedSource}
        />

        <DeleteKnowledgeSourceDialog
          open={isSourceDeleteDialogOpen}
          onOpenChange={(open) => {
            setIsSourceDeleteDialogOpen(open);
            if (!open) {
              setSelectedSource(null);
            }
          }}
          source={selectedSource}
        />
      </>
    );
  }

  if (view === "sync-status") {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={RefreshCcw}
          title="لا توجد عمليات مزامنة"
          description="لا توجد بيانات حالياً."
        />
      );
    }

    return (
      <TableWrapper>
        <table className="w-full min-w-[1200px] text-sm">
          <thead className="bg-muted/40">
            <tr className="border-b">
              <th className="px-4 py-3 font-medium text-right">#</th>
              <th className="px-4 py-3 font-medium text-right">المستند</th>
              <th className="px-4 py-3 font-medium text-right">التصنيف</th>
              <th className="px-4 py-3 font-medium text-right">نوع العملية</th>
              <th className="px-4 py-3 font-medium text-right">الحالة</th>
              <th className="px-4 py-3 font-medium text-right">
                Chunks (OpenAI)
              </th>
              <th className="px-4 py-3 font-medium text-right">وقت البدء</th>
              <th className="px-4 py-3 font-medium text-right">وقت الانتهاء</th>
              <th className="px-4 py-3 font-medium text-right">ملاحظات</th>
            </tr>
          </thead>

          <tbody>
            {items.map((item, index) => (
              <tr key={item.id} className="border-b last:border-b-0">
                <td className="px-4 py-3 font-medium">{index + 1}</td>

                <td className="px-4 py-3">
                  <div className="space-y-0.5">
                    <div className="font-medium">{item.documentTitle}</div>
                    <div className="text-xs uppercase text-muted-foreground">
                      {item.fileType || "—"}
                    </div>
                  </div>
                </td>

                <td className="px-4 py-3">{item.categoryName || "—"}</td>

                <td className="px-4 py-3">
                  {item.operationType === "re_sync"
                    ? "إعادة مزامنة"
                    : "مزامنة أولية"}
                </td>

                <td className="px-4 py-3">
                  <StatusBadge
                    label={getSyncLogStatusLabel(item.status)}
                    className={getSyncLogStatusClass(item.status)}
                  />
                </td>

                <td className="px-4 py-3 font-medium">
                  {formatOpenAIManagedChunks(item.chunksCreated)}
                </td>
                <td className="px-4 py-3">{formatDate(item.startedAt)}</td>
                <td className="px-4 py-3">{formatDate(item.completedAt)}</td>

                <td className="px-4 py-3 text-muted-foreground">
                  {item.errorMessage || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrapper>
    );
  }

  return null;
}

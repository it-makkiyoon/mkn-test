"use client";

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
  Pencil,
} from "lucide-react";
import { useKnowledge } from "@/components/knowledge/knowledge-provider";
import KnowledgeCategoryDialog from "@/components/knowledge/knowledge-category-dialog";
import DeleteKnowledgeCategoryDialog from "@/components/knowledge/delete-knowledge-category-dialog";
import KnowledgeDocumentDialog from "@/components/knowledge/knowledge-document-dialog";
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

  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [isDeleteCategoryDialogOpen, setIsDeleteCategoryDialogOpen] =
    useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [isDocumentDialogOpen, setIsDocumentDialogOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);

  const [isCategoryStatusUpdating, setIsCategoryStatusUpdating] =
    useState(null);

  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [documentActionLoadingId, setDocumentActionLoadingId] = useState(null);

  useEffect(() => {
    if (view !== "documents") {
      setSelectedIds([]);
    }
  }, [view]);

  const handleToggleCategoryStatus = async (categoryId) => {
    try {
      setIsCategoryStatusUpdating(categoryId);
      await toggleCategoryStatus(categoryId);
    } finally {
      setIsCategoryStatusUpdating(null);
    }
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

  const handleDeleteSelected = async () => {
    if (selectedIds.length === 0) return;

    try {
      setIsBulkDeleting(true);
      const result = await deleteDocuments(selectedIds);

      if (result?.success) {
        setSelectedIds([]);
      }
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const handleDeleteDocument = async (documentId) => {
    try {
      setDocumentActionLoadingId(documentId);
      await deleteDocument(documentId);
    } finally {
      setDocumentActionLoadingId(null);
    }
  };

  const handleResyncDocument = async (documentId) => {
    try {
      setDocumentActionLoadingId(documentId);
      await resyncDocument(documentId);
    } finally {
      setDocumentActionLoadingId(null);
    }
  };

  // =========================
  // Documents
  // =========================
  if (view === "documents") {
    if (items.length === 0) {
      return (
        <>
          <EmptyState
            icon={FileText}
            title="لا توجد مستندات"
            description="ابدأ بإضافة أول مستند ليتم إدخاله إلى قاعدة المعرفة ومعالجته عبر RAG."
          />

          <KnowledgeDocumentDialog
            open={isDocumentDialogOpen}
            onOpenChange={(open) => {
              setIsDocumentDialogOpen(open);

              if (!open) {
                setSelectedDocument(null);
              }
            }}
            mode="edit"
            initialData={selectedDocument}
          />
        </>
      );
    }

    return (
      <>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 border shadow-sm rounded-2xl bg-card">
            <div className="text-sm text-muted-foreground">
              عرض{" "}
              <span className="font-medium text-foreground">
                {items.length}
              </span>{" "}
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
                onClick={handleDeleteSelected}
                disabled={selectedIds.length === 0 || isBulkDeleting}
              >
                {isBulkDeleting ? "جارٍ الحذف..." : "حذف المحدد"}
              </Button>
            </div>
          </div>

          <TableWrapper>
            <table className="w-full min-w-[1180px] text-sm">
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
                  <th className="px-4 py-3 font-medium text-right">المصدر</th>
                  <th className="px-4 py-3 font-medium text-right">الحالة</th>
                  <th className="px-4 py-3 font-medium text-right">
                    آخر تحديث
                  </th>
                  <th className="px-4 py-3 font-medium text-right">Chunks</th>
                  <th className="px-4 py-3 font-medium text-right">
                    الإجراءات
                  </th>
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
                          <div className="text-xs uppercase text-muted-foreground">
                            {item.fileType}
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        {category?.name || "غير مصنف"}
                      </td>

                      <td className="px-4 py-3">الرفع اليدوي</td>

                      <td className="px-4 py-3">
                        <StatusBadge
                          label={getDocumentStatusLabel(item.status)}
                          className={getDocumentStatusClass(item.status)}
                        />
                      </td>

                      <td className="px-4 py-3">
                        {formatDate(item.updatedAt)}
                      </td>

                      <td className="px-4 py-3 font-medium">
                        {item.chunksCount}
                      </td>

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
                              onClick={() => {
                                setSelectedDocument(item);
                                setIsDocumentDialogOpen(true);
                              }}
                            >
                              <Pencil className="w-4 h-4 ml-2" />
                              تعديل المستند
                            </DropdownMenuItem>

                            <DropdownMenuItem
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
                              محاكاة نجاح المزامنة
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() =>
                                failSync(
                                  item.id,
                                  "فشل أثناء معالجة المستند أو إنشاء الـ embeddings.",
                                )
                              }
                            >
                              <XCircle className="w-4 h-4 ml-2" />
                              محاكاة فشل المزامنة
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              onClick={() => handleDeleteDocument(item.id)}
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
        </div>

        <KnowledgeDocumentDialog
          open={isDocumentDialogOpen}
          onOpenChange={(open) => {
            setIsDocumentDialogOpen(open);

            if (!open) {
              setSelectedDocument(null);
            }
          }}
          mode="edit"
          initialData={selectedDocument}
        />
      </>
    );
  }

  // =========================
  // Categories
  // =========================
  if (view === "categories") {
    if (items.length === 0) {
      return (
        <>
          <EmptyState
            icon={FolderTree}
            title="لا توجد تصنيفات"
            description="أضف تصنيفات لتنظيم مستندات قاعدة المعرفة وتحسين الفلترة والاسترجاع."
          />

          <KnowledgeCategoryDialog
            open={isCategoryDialogOpen}
            onOpenChange={(open) => {
              setIsCategoryDialogOpen(open);

              if (!open) {
                setSelectedCategory(null);
              }
            }}
            mode="edit"
            initialData={selectedCategory}
          />

          <DeleteKnowledgeCategoryDialog
            open={isDeleteCategoryDialogOpen}
            onOpenChange={(open) => {
              setIsDeleteCategoryDialogOpen(open);

              if (!open) {
                setSelectedCategory(null);
              }
            }}
            category={selectedCategory}
          />
        </>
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
                          onClick={() => {
                            setSelectedCategory(item);
                            setIsCategoryDialogOpen(true);
                          }}
                        >
                          <FolderTree className="w-4 h-4 ml-2" />
                          تعديل التصنيف
                        </DropdownMenuItem>

                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedCategory(item);
                            setIsDeleteCategoryDialogOpen(true);
                          }}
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
          open={isCategoryDialogOpen}
          onOpenChange={(open) => {
            setIsCategoryDialogOpen(open);

            if (!open) {
              setSelectedCategory(null);
            }
          }}
          mode="edit"
          initialData={selectedCategory}
        />

        <DeleteKnowledgeCategoryDialog
          open={isDeleteCategoryDialogOpen}
          onOpenChange={(open) => {
            setIsDeleteCategoryDialogOpen(open);

            if (!open) {
              setSelectedCategory(null);
            }
          }}
          category={selectedCategory}
        />
      </>
    );
  }

  // =========================
  // Data Sources
  // =========================
  if (view === "data_sources") {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={Link2}
          title="لا توجد مصادر بيانات"
          description="مصادر البيانات تحدد من أين تأتي الملفات التي يتم إدخالها إلى قاعدة المعرفة."
        />
      );
    }

    return (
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

                <td className="px-4 py-3 font-medium">{item.documentsCount}</td>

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
                        onClick={() =>
                          updateDataSourceStatus(item.id, "connected")
                        }
                      >
                        <Link2 className="w-4 h-4 ml-2" />
                        تعيين كمتصل
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        onClick={() =>
                          updateDataSourceStatus(item.id, "disconnected")
                        }
                      >
                        <Link2 className="w-4 h-4 ml-2" />
                        تعيين كغير متصل
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </TableWrapper>
    );
  }

  // =========================
  // Sync Logs
  // =========================
  if (view === "sync_logs") {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={RefreshCcw}
          title="لا توجد عمليات مزامنة"
          description="سيظهر هنا سجل عمليات الإدخال والمعالجة وإعادة المزامنة الخاصة بالمستندات."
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
                Chunks الناتجة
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

                <td className="px-4 py-3">{item.categoryName}</td>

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

                <td className="px-4 py-3 font-medium">{item.chunksCreated}</td>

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

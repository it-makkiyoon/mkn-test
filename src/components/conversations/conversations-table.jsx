"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ConversationsTableRowActions from "@/components/conversations/conversations-table-row-actions";
import ConversationDetailsDialog from "@/components/conversations/conversation-details-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const statusLabels = {
  active: "نشطة",
  archived: "مؤرشفة",
  flagged: "معلّمة",
  closed: "مغلقة",
};

const statusBadgeVariants = {
  active: "default",
  archived: "secondary",
  flagged: "destructive",
  closed: "outline",
};

function formatDateTime(value) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ConversationsTable({
  conversations,
  onFetchDetails,
  onArchive,
  onUnarchive,
  onFlag,
  onUnflag,
  onClose,
  onTogglePin,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const [selectedConversation, setSelectedConversation] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isDetailsLoading, setIsDetailsLoading] = useState(false);

  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkAction, setBulkAction] = useState(null);
  const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);

  const selectAllRef = useRef(null);

  const totalPages = Math.max(1, Math.ceil(conversations.length / rowsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedConversations = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;

    return conversations.slice(startIndex, endIndex);
  }, [conversations, safeCurrentPage, rowsPerPage]);

  const startResult =
    conversations.length === 0 ? 0 : (safeCurrentPage - 1) * rowsPerPage + 1;

  const endResult = Math.min(
    safeCurrentPage * rowsPerPage,
    conversations.length,
  );

  const pageIds = useMemo(
    () => paginatedConversations.map((conversation) => conversation.id),
    [paginatedConversations],
  );

  const selectedOnCurrentPage = pageIds.filter((id) =>
    selectedIds.includes(id),
  );
  const isAllCurrentPageSelected =
    pageIds.length > 0 && selectedOnCurrentPage.length === pageIds.length;
  const isSomeCurrentPageSelected =
    selectedOnCurrentPage.length > 0 &&
    selectedOnCurrentPage.length < pageIds.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = isSomeCurrentPageSelected;
    }
  }, [isSomeCurrentPageSelected]);

  useEffect(() => {
    setSelectedIds((prev) =>
      prev.filter((id) => conversations.some((item) => item.id === id)),
    );
  }, [conversations]);

  const handleRowsPerPageChange = (value) => {
    setRowsPerPage(Number(value));
    setCurrentPage(1);
  };

  const visiblePages = useMemo(() => {
    const pages = [];
    const maxVisible = 5;

    let startPage = Math.max(1, safeCurrentPage - 2);
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let page = startPage; page <= endPage; page += 1) {
      pages.push(page);
    }

    return pages;
  }, [safeCurrentPage, totalPages]);

  const handleViewDetails = async (conversation) => {
    setSelectedConversation(conversation);
    setIsDetailsOpen(true);

    if (!onFetchDetails || !conversation?.id) {
      return;
    }

    setIsDetailsLoading(true);

    try {
      const detailedConversation = await onFetchDetails(conversation.id);

      if (detailedConversation) {
        setSelectedConversation(detailedConversation);
      }
    } finally {
      setIsDetailsLoading(false);
    }
  };

  const activeConversation = selectedConversation
    ? conversations.find((item) => item.id === selectedConversation.id) ||
      selectedConversation
    : null;

  useEffect(() => {
    if (!selectedConversation?.id) {
      return;
    }

    const updatedConversation = conversations.find(
      (item) => String(item.id) === String(selectedConversation.id),
    );

    if (updatedConversation) {
      setSelectedConversation(updatedConversation);
    }
  }, [conversations, selectedConversation?.id]);

  const toggleRowSelection = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleSelectAllCurrentPage = () => {
    if (isAllCurrentPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
      return;
    }

    setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  const openBulkDialog = (action) => {
    if (selectedIds.length === 0) return;

    setBulkAction(action);
    setIsBulkDialogOpen(true);
  };

  const bulkActionConfig = {
    archive: {
      title: "تأكيد أرشفة المحادثات",
      description: `سيتم أرشفة ${selectedIds.length} محادثة محددة.`,
      confirmLabel: "تأكيد الأرشفة",
    },
    flag: {
      title: "تأكيد تعليم المحادثات للمراجعة",
      description: `سيتم تعليم ${selectedIds.length} محادثة للمراجعة.`,
      confirmLabel: "تأكيد التعليم",
    },
    close: {
      title: "تأكيد إغلاق المحادثات",
      description: `سيتم إغلاق ${selectedIds.length} محادثة محددة.`,
      confirmLabel: "تأكيد الإغلاق",
    },
  };

  const executeBulkAction = () => {
    if (!bulkAction) return;

    selectedIds.forEach((id) => {
      if (bulkAction === "archive") {
        onArchive(id);
      }

      if (bulkAction === "flag") {
        onFlag(id);
      }

      if (bulkAction === "close") {
        onClose(id);
      }
    });

    setSelectedIds([]);
    setBulkAction(null);
    setIsBulkDialogOpen(false);
  };

  return (
    <>
      <section className="space-y-4">
        {selectedIds.length > 0 && (
          <div className="p-4 border shadow-sm rounded-2xl bg-primary/5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1">
                <p className="font-semibold">
                  تم تحديد {selectedIds.length} محادثة
                </p>
                <p className="text-sm text-muted-foreground">
                  يمكنك تنفيذ إجراءات جماعية على المحادثات المحددة.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-lg"
                  onClick={() => openBulkDialog("archive")}
                >
                  أرشفة المحدد
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-lg"
                  onClick={() => openBulkDialog("flag")}
                >
                  تعليم المحدد
                </Button>

                <Button
                  variant="destructive"
                  size="sm"
                  className="rounded-lg"
                  onClick={() => openBulkDialog("close")}
                >
                  إغلاق المحدد
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-lg"
                  onClick={clearSelection}
                >
                  إلغاء التحديد
                </Button>
              </div>
            </div>
          </div>
        )}

        <section className="border shadow-sm rounded-2xl bg-card">
          <div className="px-5 py-4 border-b">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div className="space-y-1">
                <h2 className="font-semibold">قائمة المحادثات</h2>
                <p className="text-sm text-muted-foreground">
                  إدارة الجلسات ومتابعة حالاتها داخل النظام.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="text-sm text-muted-foreground">
                  عرض {startResult} - {endResult} من أصل {conversations.length}{" "}
                  نتيجة
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    عدد الصفوف:
                  </span>

                  <Select
                    value={String(rowsPerPage)}
                    onValueChange={handleRowsPerPageChange}
                  >
                    <SelectTrigger className="w-[90px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="25">25</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[56px] text-center">
                    <input
                      ref={selectAllRef}
                      type="checkbox"
                      checked={isAllCurrentPageSelected}
                      onChange={toggleSelectAllCurrentPage}
                      className="w-4 h-4 border rounded"
                      aria-label="تحديد جميع الصفوف في الصفحة الحالية"
                    />
                  </TableHead>

                  <TableHead className="w-[70px] text-center">#</TableHead>

                  <TableHead className="min-w-[120px] text-center">
                    رقم المحادثة
                  </TableHead>

                  <TableHead className="min-w-[320px] text-right">
                    العنوان
                  </TableHead>

                  <TableHead className="min-w-[180px] text-right">
                    اسم المستخدم
                  </TableHead>

                  <TableHead className="w-[120px] text-center">
                    الحالة
                  </TableHead>

                  <TableHead className="w-[100px] text-center">
                    الرسائل
                  </TableHead>

                  <TableHead className="min-w-[170px] text-center">
                    آخر تحديث
                  </TableHead>

                  <TableHead className="w-[120px] text-center">
                    التثبيت
                  </TableHead>

                  <TableHead className="w-[110px] text-center">
                    الإجراءات
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {paginatedConversations.length > 0 ? (
                  paginatedConversations.map((conversation, index) => {
                    const serialNumber =
                      (safeCurrentPage - 1) * rowsPerPage + index + 1;

                    const isSelected = selectedIds.includes(conversation.id);
                    const isPinned =
                      conversation.pinned ?? conversation.is_pinned ?? false;

                    return (
                      <TableRow
                        key={conversation.id}
                        data-state={isSelected && "selected"}
                        className="align-middle"
                      >
                        <TableCell className="text-center align-middle">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleRowSelection(conversation.id)}
                            className="w-4 h-4 border rounded"
                            aria-label={`تحديد المحادثة ${conversation.id}`}
                          />
                        </TableCell>

                        <TableCell className="font-medium text-center align-middle">
                          {serialNumber}
                        </TableCell>

                        <TableCell className="text-center align-middle">
                          {conversation.id ?? "—"}
                        </TableCell>

                        <TableCell className="align-middle">
                          <div className="max-w-[320px] space-y-1">
                            <p className="font-medium line-clamp-2">
                              {conversation.title || "بدون عنوان"}
                            </p>

                            <p className="text-xs line-clamp-1 text-muted-foreground">
                              {conversation.preview || "—"}
                            </p>
                          </div>
                        </TableCell>

                        <TableCell className="text-right align-middle">
                          <div className="max-w-[220px]">
                            <p className="font-medium line-clamp-1">
                              {conversation.userName || "—"}
                            </p>
                            {conversation.user?.email ? (
                              <p
                                className="text-xs text-muted-foreground line-clamp-1"
                                dir="ltr"
                              >
                                {conversation.user.email}
                              </p>
                            ) : null}
                          </div>
                        </TableCell>

                        <TableCell className="text-center align-middle">
                          <Badge
                            variant={
                              statusBadgeVariants[conversation.status] ||
                              "outline"
                            }
                            className="rounded-md"
                          >
                            {statusLabels[conversation.status] ||
                              conversation.status ||
                              "—"}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-center align-middle">
                          {conversation.message_count ??
                            conversation.messages_count ??
                            conversation.total_messages ??
                            (Array.isArray(conversation.messages)
                              ? conversation.messages.length
                              : "—")}
                        </TableCell>

                        <TableCell className="text-center align-middle">
                          <span className="text-sm text-muted-foreground">
                            {formatDateTime(
                              conversation.updatedAt || conversation.createdAt,
                            )}
                          </span>
                        </TableCell>

                        <TableCell className="text-center align-middle">
                          {isPinned ? (
                            <Badge variant="secondary" className="rounded-md">
                              مثبّتة
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>

                        <TableCell className="text-center align-middle">
                          <ConversationsTableRowActions
                            conversation={conversation}
                            onViewDetails={handleViewDetails}
                            onArchive={onArchive}
                            onUnarchive={onUnarchive}
                            onFlag={onFlag}
                            onUnflag={onUnflag}
                            onClose={onClose}
                            onTogglePin={onTogglePin}
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center h-28">
                      <div className="space-y-1">
                        <p className="font-medium">لا توجد محادثات مطابقة</p>
                        <p className="text-sm text-muted-foreground">
                          جرّب تعديل البحث أو الفلاتر لعرض نتائج أخرى.
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col gap-3 px-5 py-4 border-t sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-muted-foreground">
              الصفحة {safeCurrentPage} من {totalPages}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={safeCurrentPage === 1}
              >
                السابق
              </Button>

              {visiblePages.map((page) => (
                <Button
                  key={page}
                  variant={page === safeCurrentPage ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              ))}

              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                }
                disabled={safeCurrentPage === totalPages}
              >
                التالي
              </Button>
            </div>
          </div>
        </section>
      </section>

      <ConversationDetailsDialog
        conversation={
          isDetailsLoading && selectedConversation
            ? {
                ...selectedConversation,
                summary:
                  selectedConversation.summary ||
                  "جاري تحميل تفاصيل المحادثة...",
              }
            : activeConversation
        }
        open={isDetailsOpen}
        isLoading={isDetailsLoading}
        onOpenChange={(open) => {
          setIsDetailsOpen(open);

          if (!open) {
            setIsDetailsLoading(false);
          }
        }}
        onArchive={onArchive}
        onUnarchive={onUnarchive}
        onFlag={onFlag}
        onUnflag={onUnflag}
        onClose={onClose}
      />

      <Dialog
        open={isBulkDialogOpen}
        onOpenChange={(open) => {
          setIsBulkDialogOpen(open);
          if (!open) {
            setBulkAction(null);
          }
        }}
      >
        <DialogContent className="rounded-2xl sm:max-w-md">
          <DialogHeader className="text-right">
            <DialogTitle>
              {bulkAction ? bulkActionConfig[bulkAction].title : ""}
            </DialogTitle>
            <DialogDescription>
              {bulkAction ? bulkActionConfig[bulkAction].description : ""}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-start">
            <Button
              variant="outline"
              onClick={() => {
                setIsBulkDialogOpen(false);
                setBulkAction(null);
              }}
            >
              إلغاء
            </Button>

            <Button
              variant={bulkAction === "close" ? "destructive" : "default"}
              onClick={executeBulkAction}
            >
              {bulkAction ? bulkActionConfig[bulkAction].confirmLabel : "تأكيد"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

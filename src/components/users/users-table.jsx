"use client";

import { useEffect, useMemo, useState } from "react";
import UsersEmptyState from "./users-empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useUsers } from "./users-provider";
import UsersTableRowActions from "./users-table-row-actions";
import DeleteUsersDialog from "./delete-users-dialog";

const getStatusVariant = (status) => {
  switch (status) {
    case "نشط":
      return "default";
    case "معلق":
      return "secondary";
    case "غير نشط":
      return "outline";
    default:
      return "outline";
  }
};

const getRoleVariant = (role) => {
  return role === "مشرف" ? "default" : "secondary";
};

const UsersTable = ({ title = "جميع المستخدمين", description }) => {
  const {
    users,
    pagination,
    query,
    error,
    isLoading,
    isSubmitting,
    setPage,
    setPerPage,
    deleteUsers,
    updateUsersStatus,
  } = useUsers();

  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  useEffect(() => {
    setSelectedUsers((prev) =>
      prev.filter((id) => users.some((user) => user.id === id)),
    );
  }, [users]);

  const isAllSelected =
    users.length > 0 && selectedUsers.length === users.length;

  const isPartiallySelected =
    selectedUsers.length > 0 && selectedUsers.length < users.length;

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedUsers([]);
      return;
    }

    setSelectedUsers(users.map((user) => user.id));
  };

  const toggleSelectUser = (userId) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const handleBulkDelete = async () => {
    const result = await deleteUsers(selectedUsers);

    if (result?.success) {
      setSelectedUsers([]);
      setIsBulkDeleteOpen(false);
    }
  };

  const handleBulkActivate = async () => {
    const result = await updateUsersStatus(selectedUsers, "active");

    if (result?.success) {
      setSelectedUsers([]);
    }
  };

  const handleBulkDeactivate = async () => {
    const result = await updateUsersStatus(selectedUsers, "inactive");

    if (result?.success) {
      setSelectedUsers([]);
    }
  };

  const clearSelection = () => {
    setSelectedUsers([]);
  };

  const visiblePages = useMemo(() => {
    const pages = [];
    const maxVisible = 5;

    const currentPage = pagination.current_page || 1;
    const totalPages = pagination.last_page || 1;

    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }

    return pages;
  }, [pagination.current_page, pagination.last_page]);

  const startResult =
    pagination.total === 0
      ? 0
      : (pagination.current_page - 1) * pagination.per_page + 1;

  const endResult = Math.min(
    pagination.current_page * pagination.per_page,
    pagination.total,
  );

  return (
    <>
      <div className="border shadow-sm rounded-2xl bg-card">
        <div className="flex flex-col gap-3 px-5 py-4 border-b">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="text-sm text-muted-foreground">
                {description || "قائمة شاملة بالمستخدمين المسجلين داخل النظام"}
              </p>
            </div>

            {selectedUsers.length > 0 ? (
              <div className="text-sm font-medium text-primary">
                تم تحديد {selectedUsers.length} مستخدم في الصفحة الحالية
              </div>
            ) : null}
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="text-sm text-muted-foreground">
              عرض {startResult} - {endResult} من أصل {pagination.total} نتيجة
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">
                عدد النتائج:
              </label>

              <Select
                value={String(query.perPage)}
                onValueChange={(value) => setPerPage(Number(value))}
                disabled={isLoading || isSubmitting}
              >
                <SelectTrigger className="h-9 w-[110px] rounded-lg">
                  <SelectValue placeholder="25" />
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

          {selectedUsers.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2 p-3 border rounded-xl bg-muted/40">
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                onClick={handleBulkActivate}
                disabled={isSubmitting}
              >
                تفعيل المحدد
              </Button>

              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                onClick={handleBulkDeactivate}
                disabled={isSubmitting}
              >
                تعطيل المحدد
              </Button>

              <Button
                variant="destructive"
                size="sm"
                className="rounded-lg"
                onClick={() => setIsBulkDeleteOpen(true)}
                disabled={isSubmitting}
              >
                حذف المحدد
              </Button>

              <Button
                variant="ghost"
                size="sm"
                className="rounded-lg"
                onClick={clearSelection}
                disabled={isSubmitting}
              >
                إلغاء التحديد
              </Button>
            </div>
          ) : null}
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12 text-right">
                  <Checkbox
                    checked={
                      isAllSelected
                        ? true
                        : isPartiallySelected
                          ? "indeterminate"
                          : false
                    }
                    onCheckedChange={toggleSelectAll}
                    aria-label="تحديد جميع المستخدمين"
                    disabled={isLoading || users.length === 0}
                  />
                </TableHead>
                <TableHead className="w-16 text-right">#</TableHead>
                <TableHead className="text-right">الاسم</TableHead>
                <TableHead className="text-right">البريد الإلكتروني</TableHead>
                <TableHead className="text-right">الدور</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-right">آخر نشاط</TableHead>
                <TableHead className="w-20 text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-10">
                    <div className="flex items-center justify-center">
                      <div className="flex items-center gap-3 text-muted-foreground">
                        <div className="w-5 h-5 border-2 rounded-full animate-spin border-primary border-t-transparent" />
                        <span className="text-sm">
                          جاري تحميل المستخدمين...
                        </span>
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="py-8 text-center text-destructive"
                  >
                    {error}
                  </TableCell>
                </TableRow>
              ) : users.length > 0 ? (
                users.map((user, index) => {
                  const isSelected = selectedUsers.includes(user.id);
                  const serialNumber =
                    (pagination.current_page - 1) * pagination.per_page +
                    index +
                    1;

                  return (
                    <TableRow
                      key={user.id}
                      data-state={isSelected ? "selected" : ""}
                      className={isSelected ? "bg-muted/40" : ""}
                    >
                      <TableCell>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleSelectUser(user.id)}
                          aria-label={`تحديد المستخدم ${user.name}`}
                          disabled={isSubmitting}
                        />
                      </TableCell>

                      <TableCell className="font-medium text-muted-foreground">
                        {serialNumber}
                      </TableCell>

                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <Badge variant={getRoleVariant(user.role)}>
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(user.status)}>
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.lastActive}</TableCell>
                      <TableCell>
                        <UsersTableRowActions user={user} />
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={8} className="p-4">
                    <UsersEmptyState
                      title="لا توجد نتائج مطابقة"
                      description="جرّب تعديل البحث أو الفلاتر الحالية، أو أضف مستخدمًا جديدًا إذا لم يكن هناك مستخدمون بعد."
                      showAction={false}
                    />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex flex-col gap-4 px-5 py-4 border-t md:flex-row md:items-center md:justify-end">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg"
              onClick={() =>
                setPage(Math.max((pagination.current_page || 1) - 1, 1))
              }
              disabled={isLoading || pagination.current_page <= 1}
            >
              السابق
            </Button>

            {visiblePages.map((page) => (
              <Button
                key={page}
                variant={
                  page === pagination.current_page ? "default" : "outline"
                }
                size="sm"
                className="rounded-lg min-w-9"
                onClick={() => setPage(page)}
                disabled={isLoading}
              >
                {page}
              </Button>
            ))}

            <Button
              variant="outline"
              size="sm"
              className="rounded-lg"
              onClick={() =>
                setPage(
                  Math.min(
                    (pagination.current_page || 1) + 1,
                    pagination.last_page || 1,
                  ),
                )
              }
              disabled={
                isLoading ||
                (pagination.current_page || 1) >= (pagination.last_page || 1)
              }
            >
              التالي
            </Button>
          </div>
        </div>
      </div>

      <DeleteUsersDialog
        open={isBulkDeleteOpen}
        onOpenChange={setIsBulkDeleteOpen}
        selectedCount={selectedUsers.length}
        onConfirm={handleBulkDelete}
      />
    </>
  );
};

export default UsersTable;

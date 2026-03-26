"use client";

import { useEffect, useMemo, useState } from "react";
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

const UsersTable = ({
  filter = "all",
  title = "جميع المستخدمين",
  description,
  searchTerm = "",
}) => {
  const { users, deleteUsers, updateUsersStatus } = useUsers();

  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isBulkDeleteOpen, setIsBulkDeleteOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const scopedUsers = useMemo(() => {
    return filter === "admins"
      ? users.filter((user) => user.role === "مشرف")
      : filter === "employees"
      ? users.filter((user) => user.role === "موظف")
      : users;
  }, [users, filter]);

  const filteredUsers = useMemo(() => {
    return scopedUsers.filter((user) => {
      if (!searchTerm.trim()) return true;

      return (
        user.name.includes(searchTerm) || user.email.includes(searchTerm)
      );
    });
  }, [scopedUsers, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / rowsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedUsers = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;

    return filteredUsers.slice(startIndex, endIndex);
  }, [filteredUsers, safeCurrentPage, rowsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filter, rowsPerPage]);

  useEffect(() => {
    setSelectedUsers((prev) =>
      prev.filter((id) => paginatedUsers.some((user) => user.id === id))
    );
  }, [paginatedUsers]);

  const isAllSelected =
    paginatedUsers.length > 0 && selectedUsers.length === paginatedUsers.length;

  const isPartiallySelected =
    selectedUsers.length > 0 && selectedUsers.length < paginatedUsers.length;

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedUsers([]);
      return;
    }

    setSelectedUsers(paginatedUsers.map((user) => user.id));
  };

  const toggleSelectUser = (userId) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleBulkDelete = () => {
    deleteUsers(selectedUsers);
    setSelectedUsers([]);
  };

  const handleBulkActivate = () => {
    updateUsersStatus(selectedUsers, "نشط");
    setSelectedUsers([]);
  };

  const handleBulkDeactivate = () => {
    updateUsersStatus(selectedUsers, "غير نشط");
    setSelectedUsers([]);
  };

  const clearSelection = () => {
    setSelectedUsers([]);
  };

  const visiblePages = useMemo(() => {
    const pages = [];
    const maxVisible = 5;

    let start = Math.max(1, safeCurrentPage - 2);
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i += 1) {
      pages.push(i);
    }

    return pages;
  }, [safeCurrentPage, totalPages]);

  const startResult =
    filteredUsers.length === 0 ? 0 : (safeCurrentPage - 1) * rowsPerPage + 1;
  const endResult = Math.min(safeCurrentPage * rowsPerPage, filteredUsers.length);

  return (
    <>
      <div className="rounded-2xl border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b px-5 py-4">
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
              عرض {startResult} - {endResult} من أصل {filteredUsers.length} نتيجة
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm text-muted-foreground">
                عدد النتائج:
              </label>

              <Select
                value={String(rowsPerPage)}
                onValueChange={(value) => setRowsPerPage(Number(value))}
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
            <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/40 p-3">
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                onClick={handleBulkActivate}
              >
                تفعيل المحدد
              </Button>

              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                onClick={handleBulkDeactivate}
              >
                تعطيل المحدد
              </Button>

              <Button
                variant="destructive"
                size="sm"
                className="rounded-lg"
                onClick={() => setIsBulkDeleteOpen(true)}
              >
                حذف المحدد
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
                  />
                </TableHead>
                <TableHead className="w-16 text-right">#</TableHead>
                <TableHead className="text-right">الاسم</TableHead>
                <TableHead className="text-right">البريد الإلكتروني</TableHead>
                <TableHead className="text-right">الدور</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-right">آخر نشاط</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user, index) => {
                  const isSelected = selectedUsers.includes(user.id);
                  const serialNumber =
                    (safeCurrentPage - 1) * rowsPerPage + index + 1;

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
                  <TableCell
                    colSpan={8}
                    className="py-8 text-center text-muted-foreground"
                  >
                    لا توجد نتائج مطابقة للبحث
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex flex-col gap-4 border-t px-5 py-4 md:flex-row md:items-center md:justify-end">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg"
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
                className="min-w-9 rounded-lg"
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </Button>
            ))}

            <Button
              variant="outline"
              size="sm"
              className="rounded-lg"
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={safeCurrentPage === totalPages}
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
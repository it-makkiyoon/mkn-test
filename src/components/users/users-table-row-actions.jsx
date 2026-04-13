"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import { useUsers } from "./users-provider";
import UserFormDialog from "./user-form-dialog";
import DeleteUsersDialog from "./delete-users-dialog";

const UsersTableRowActions = ({ user }) => {
  const { updateUser, deleteUser } = useUsers();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const handleEdit = async (formData) => {
    return await updateUser({
      ...user,
      ...formData,
    });
  };

  const handleDelete = async () => {
    const result = await deleteUser(user.id);

    if (result?.success) {
      setIsDeleteOpen(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="w-8 h-8 rounded-lg">
            <MoreHorizontal className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-44 rounded-xl">
          <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
            تعديل
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => setIsDeleteOpen(true)}
            className="text-destructive focus:text-destructive"
          >
            حذف المستخدم
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <UserFormDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        mode="edit"
        initialData={user}
        onSubmit={handleEdit}
      />

      <DeleteUsersDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        selectedCount={1}
        onConfirm={handleDelete}
      />
    </>
  );
};

export default UsersTableRowActions;

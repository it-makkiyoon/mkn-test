"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useUsers } from "./users-provider";
import UserFormDialog from "./user-form-dialog";
import DeleteUsersDialog from "./delete-users-dialog";

const UsersTableRowActions = ({ user }) => {
  const { updateUser, deleteUser } = useUsers();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const handleEdit = (formData) => {
    updateUser({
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
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="rounded-lg"
          onClick={() => setIsEditOpen(true)}
        >
          تعديل
        </Button>

        <Button
          variant="destructive"
          size="sm"
          className="rounded-lg"
          onClick={() => setIsDeleteOpen(true)}
        >
          حذف
        </Button>
      </div>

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
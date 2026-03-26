"use client";

import { useState } from "react";
import UsersPageHeader from "./users-page-header";
import UsersStats from "./users-stats";
import UsersFilters from "./users-filters";
import UsersTable from "./users-table";
import UsersTabs from "./users-tabs";
import UserFormDialog from "./user-form-dialog";
import { useUsers } from "./users-provider";

const UsersPageShell = ({
  title,
  description,
  filter = "all",
  showStats = false,
  searchPlaceholder = "ابحث عن مستخدم...",
}) => {
  const { addUser } = useUsers();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="space-y-6">
      <UsersPageHeader
        title={title}
        description={description}
        onAddUser={() => setIsCreateOpen(true)}
      />

      <UsersTabs />

      {showStats ? <UsersStats /> : null}

      <UsersFilters
        placeholder={searchPlaceholder}
        value={searchTerm}
        onChange={setSearchTerm}
      />

      <UsersTable
        filter={filter}
        title={title}
        searchTerm={searchTerm}
      />

      <UserFormDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        mode="create"
        onSubmit={addUser}
      />
    </div>
  );
};

export default UsersPageShell;
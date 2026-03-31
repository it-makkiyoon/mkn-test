"use client";

import { useEffect, useState } from "react";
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
 const { addUser, query, setSearch, setScope } = useUsers();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(query.search || "");

  useEffect(() => {
    setScope(filter);
  }, [filter, setScope]);

  useEffect(() => {
    setSearchInput(query.search || "");
  }, [query.search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== (query.search || "")) {
        setSearch(searchInput);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput, query.search, setSearch]);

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
        value={searchInput}
        onChange={setSearchInput}
      />

       <UsersTable title={title} />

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
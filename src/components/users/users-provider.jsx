"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { users as initialUsers } from "@/lib/mock/users-data";

const UsersContext = createContext(null);

export const UsersProvider = ({ children }) => {
  const [users, setUsers] = useState(initialUsers);

  const addUser = (newUser) => {
    const user = {
      id: `USR-${Date.now()}`,
      ...newUser,
      lastActive: "الآن",
    };

    setUsers((prev) => [user, ...prev]);
  };

  const updateUser = (updatedUser) => {
    setUsers((prev) =>
      prev.map((user) => (user.id === updatedUser.id ? updatedUser : user))
    );
  };

  const deleteUser = (userId) => {
    setUsers((prev) => prev.filter((user) => user.id !== userId));
  };

  const deleteUsers = (userIds) => {
    setUsers((prev) => prev.filter((user) => !userIds.includes(user.id)));
  };

  const updateUsersStatus = (userIds, status) => {
    setUsers((prev) =>
      prev.map((user) =>
        userIds.includes(user.id)
          ? {
              ...user,
              status,
            }
          : user
      )
    );
  };

  const value = useMemo(
    () => ({
      users,
      addUser,
      updateUser,
      deleteUser,
      deleteUsers,
      updateUsersStatus,
    }),
    [users]
  );

  return (
    <UsersContext.Provider value={value}>{children}</UsersContext.Provider>
  );
};

export const useUsers = () => {
  const context = useContext(UsersContext);

  if (!context) {
    throw new Error("useUsers must be used within UsersProvider");
  }

  return context;
};
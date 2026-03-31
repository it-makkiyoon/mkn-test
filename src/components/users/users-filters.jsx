"use client";

import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

const UsersFilters = ({
  placeholder = "ابحث بالاسم أو البريد أو الرقم الوظيفي...",
  value = "",
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-3 p-4 border shadow-sm rounded-2xl bg-card md:flex-row md:items-center md:justify-between">
      <div className="relative w-full md:max-w-md">
        <Search className="absolute w-4 h-4 -translate-y-1/2 pointer-events-none right-3 top-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="pr-10 rounded-xl"
        />
      </div>
    </div>
  );
};

export default UsersFilters;
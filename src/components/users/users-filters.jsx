"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter } from "lucide-react";

const UsersFilters = ({
  placeholder = "ابحث عن مستخدم...",
  value = "",
  onChange,
}) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm md:flex-row md:items-center md:justify-between">
      <div className="relative w-full md:max-w-sm">
        <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="rounded-xl pr-10"
        />
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" className="gap-2 rounded-xl">
          <Filter className="h-4 w-4" />
          تصفية
        </Button>
      </div>
    </div>
  );
};

export default UsersFilters;
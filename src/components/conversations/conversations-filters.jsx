"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ConversationsFilters({
  searchTerm,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  typeOptions = [],
}) {
  return (
    <section className="p-4 border shadow-sm rounded-2xl bg-card">
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="relative">
          <Search className="absolute w-4 h-4 -translate-y-1/2 pointer-events-none right-3 top-1/2 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="ابحث برقم المحادثة أو العنوان أو اسم المستخدم..."
            className="pr-10"
          />
        </div>

        <Select value={typeFilter} onValueChange={onTypeFilterChange}>
          <SelectTrigger>
            <SelectValue placeholder="تصفية حسب نوع المحادثة" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الأنواع</SelectItem>

            {typeOptions.map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </section>
  );
}

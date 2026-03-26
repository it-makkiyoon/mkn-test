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
}) {
  return (
    <section className="rounded-2xl border bg-card p-4 shadow-sm">
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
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
            <SelectItem value="استفسار عام">استفسار عام</SelectItem>
            <SelectItem value="استفسار داخلي">استفسار داخلي</SelectItem>
            <SelectItem value="استعلام مستندي">استعلام مستندي</SelectItem>
            <SelectItem value="طلب داخلي">طلب داخلي</SelectItem>
            <SelectItem value="دعم تقني">دعم تقني</SelectItem>
            <SelectItem value="مراجعة جودة">مراجعة جودة</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </section>
  );
}
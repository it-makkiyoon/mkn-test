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

export default function KnowledgeFilters({
  searchTerm,
  onSearchChange,
  view = "documents",
  resultsCount = 0,

  statusFilter = "all",
  onStatusFilterChange = () => {},

  categoryFilter = "all",
  onCategoryFilterChange = () => {},

  categories = [],
}) {
  const titleMap = {
    documents: "بحث وفلترة",
    categories: "بحث في التصنيفات",
    "data-sources": "بحث في مصادر البيانات",
    "sync-status": "بحث في سجل المزامنة",
  };

  const descriptionMap = {
    documents: `عرض قسم المستندات • إجمالي النتائج: ${resultsCount}`,
    categories: `عرض قسم التصنيفات • إجمالي النتائج: ${resultsCount}`,
    "data-sources": `عرض قسم مصادر البيانات • إجمالي النتائج: ${resultsCount}`,
    "sync-status": `عرض قسم حالة المزامنة • إجمالي النتائج: ${resultsCount}`,
  };

  const placeholderMap = {
    documents: "ابحث بالعنوان أو اسم الملف أو التصنيف...",
    categories: "ابحث باسم التصنيف أو الوصف...",
    "data-sources": "ابحث باسم المصدر أو نوع المصدر...",
    "sync-status": "ابحث باسم المستند أو نوع العملية أو الحالة...",
  };

  const showAdvancedDocumentFilters = view === "documents";

  return (
    <div className="p-5 border shadow-sm rounded-2xl bg-card">
      <div className="flex flex-col gap-3 mb-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold">{titleMap[view]}</h2>
          <p className="text-sm text-muted-foreground">
            {descriptionMap[view]}
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className={showAdvancedDocumentFilters ? "md:col-span-1" : "md:col-span-3"}>
          <div className="relative w-full">
            <Search className="absolute w-4 h-4 -translate-y-1/2 pointer-events-none right-3 top-1/2 text-muted-foreground" />
            <Input
              type="text"
              dir="rtl"
              value={searchTerm}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={placeholderMap[view]}
              className="pr-10"
            />
          </div>
        </div>

        {showAdvancedDocumentFilters ? (
          <>
            <div>
              <Select value={statusFilter} onValueChange={onStatusFilterChange}>
                <SelectTrigger>
                  <SelectValue placeholder="فلترة بالحالة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل الحالات</SelectItem>
                  <SelectItem value="draft">مسودة</SelectItem>
                  <SelectItem value="pending">قيد الانتظار</SelectItem>
                  <SelectItem value="processing">قيد المعالجة</SelectItem>
                  <SelectItem value="synced">تمت المزامنة</SelectItem>
                  <SelectItem value="failed">فشل</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Select value={categoryFilter} onValueChange={onCategoryFilterChange}>
                <SelectTrigger>
                  <SelectValue placeholder="فلترة بالتصنيف" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">كل التصنيفات</SelectItem>
                  {categories.map((item) => (
                    <SelectItem key={item.id} value={String(item.id)}>
                      {item.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
"use client";

import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function KnowledgeTableRowActions({
  item,
  onView,
  onEdit,
  onDelete,
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-44 rounded-xl">
        <DropdownMenuItem onClick={() => onView(item)}>
          عرض التفاصيل
        </DropdownMenuItem>

        <DropdownMenuItem onClick={() => onEdit(item)}>
          تعديل
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => onDelete(item.id)}
          className="text-destructive focus:text-destructive"
        >
          حذف العنصر
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
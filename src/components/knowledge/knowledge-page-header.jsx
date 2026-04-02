"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import KnowledgeCategoryDialog from "@/components/knowledge/knowledge-category-dialog";
import KnowledgeDocumentDialog from "@/components/knowledge/knowledge-document-dialog";
import KnowledgeSourceDialog from "@/components/knowledge/knowledge-source-dialog";



export default function KnowledgePageHeader({
  title,
  description,
  filter = "documents",
}) {
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [isDocumentDialogOpen, setIsDocumentDialogOpen] = useState(false);
  const [isSourceDialogOpen, setIsSourceDialogOpen] = useState(false);
  const actionMap = {
    documents: {
      label: "إضافة مستند",
      onClick: () => setIsDocumentDialogOpen(true),
      disabled: false,
    },
    categories: {
      label: "إضافة تصنيف",
      onClick: () => setIsCategoryDialogOpen(true),
      disabled: false,
    },
        "data-sources": {
      label: "إضافة مصدر بيانات",
      onClick: () => setIsSourceDialogOpen(true),
      disabled: false,
    },
    "sync-status": null,
  };

  const action = actionMap[filter];

  return (
    <>
      <div className="flex flex-col gap-4 p-6 border shadow-sm rounded-3xl bg-card lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="text-sm leading-7 text-muted-foreground">
            {description}
          </p>
        </div>

        {action ? (
          <Button
            type="button"
            className="w-full lg:w-auto"
            onClick={action.onClick}
            disabled={action.disabled}
          >
            <Plus className="w-4 h-4 ml-2" />
            {action.label}
          </Button>
        ) : null}
      </div>

      <KnowledgeCategoryDialog
        open={isCategoryDialogOpen}
        onOpenChange={setIsCategoryDialogOpen}
        mode="create"
      />

      <KnowledgeDocumentDialog
        open={isDocumentDialogOpen}
        onOpenChange={setIsDocumentDialogOpen}
        mode="create"
      />

            <KnowledgeSourceDialog
        open={isSourceDialogOpen}
        onOpenChange={setIsSourceDialogOpen}
        mode="create"
      />
    </>
  );
}

import KnowledgePageShell from "@/components/knowledge/knowledge-page-shell";

export default function KnowledgeDocumentsPage() {
  return (
    <KnowledgePageShell
      title="مستندات قاعدة المعرفة"
      description="عرض وإدارة جميع المستندات المرتبطة بقاعدة المعرفة"
      filter="documents"
      showStats
    />
  );
}
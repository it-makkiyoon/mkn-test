import KnowledgePageShell from "@/components/knowledge/knowledge-page-shell";

export default function KnowledgePage() {
  return (
    <KnowledgePageShell
      title="قاعدة المعرفة"
      description="إدارة المستندات والتصنيفات ومصادر البيانات وحالة المزامنة داخل النظام"
      filter="documents"
      showStats
    />
  );
}
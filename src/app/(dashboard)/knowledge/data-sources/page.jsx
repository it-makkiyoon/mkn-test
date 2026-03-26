import KnowledgePageShell from "@/components/knowledge/knowledge-page-shell";

export default function KnowledgeDataSourcesPage() {
  return (
    <KnowledgePageShell
      title="مصادر البيانات"
      description="متابعة وربط مصادر البيانات المستخدمة في تغذية قاعدة المعرفة"
      filter="data-sources"
      showStats={false}
    />
  );
}
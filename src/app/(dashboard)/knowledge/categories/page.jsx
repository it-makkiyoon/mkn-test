import KnowledgePageShell from "@/components/knowledge/knowledge-page-shell";

export default function KnowledgeCategoriesPage() {
  return (
    <KnowledgePageShell
      title="تصنيفات قاعدة المعرفة"
      description="إدارة التصنيفات وربط المستندات ضمن أقسام واضحة ومنظمة"
      filter="categories"
      showStats={false}
    />
  );
}
import KnowledgePageShell from "@/components/knowledge/knowledge-page-shell";

export default function KnowledgeSyncStatusPage() {
  return (
    <KnowledgePageShell
      title="حالة المزامنة"
      description="مراقبة عمليات المزامنة وحالة تحديث البيانات داخل قاعدة المعرفة"
      filter="sync-status"
      showStats={false}
    />
  );
}
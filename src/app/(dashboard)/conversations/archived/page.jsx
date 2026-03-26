import ConversationsPageShell from "@/components/conversations/conversations-page-shell";

export default function ArchivedConversationsPage() {
  return (
    <ConversationsPageShell
      title="المحادثات المؤرشفة"
      description="عرض الجلسات التي تم أرشفتها داخل النظام"
      filter="archived"
      showStats
    />
  );
}
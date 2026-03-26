import ConversationsPageShell from "@/components/conversations/conversations-page-shell";

export default function FlaggedConversationsPage() {
  return (
    <ConversationsPageShell
      title="المحادثات المعلّمة"
      description="عرض المحادثات التي تحتاج مراجعة أو متابعة"
      filter="flagged"
      showStats
    />
  );
}
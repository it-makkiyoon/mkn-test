import ConversationsPageShell from "@/components/conversations/conversations-page-shell";

export default function ClosedConversationsPage() {
  return (
    <ConversationsPageShell
      title="المحادثات المغلقة"
      description="مراجعة ومتابعة المحادثات المغلقة داخل النظام"
      filter="closed"
      showStats
    />
  );
}
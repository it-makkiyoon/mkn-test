import ConversationsPageShell from "@/components/conversations/conversations-page-shell";

export default function ConversationsPage() {
  return (
    <ConversationsPageShell
      title="إدارة المحادثات"
      description="مراجعة ومتابعة جميع المحادثات داخل النظام"
      filter="all"
      showStats
    />
  );
}
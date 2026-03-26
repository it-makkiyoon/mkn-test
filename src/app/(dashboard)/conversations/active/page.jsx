import ConversationsPageShell from "@/components/conversations/conversations-page-shell";

export default function ActiveConversationsPage() {
  return (
    <ConversationsPageShell
      title="الجلسات النشطة"
      description="عرض المحادثات النشطة الجارية حاليًا داخل النظام"
      filter="active"
      showStats
    />
  );
}
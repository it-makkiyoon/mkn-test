import { ConversationsProvider } from "@/components/conversations/conversations-provider";

export default function ConversationsLayout({ children }) {
  return <ConversationsProvider>{children}</ConversationsProvider>;
}
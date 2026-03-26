import { KnowledgeProvider } from "@/components/knowledge/knowledge-provider";

export default function KnowledgeLayout({ children }) {
  return <KnowledgeProvider>{children}</KnowledgeProvider>;
}
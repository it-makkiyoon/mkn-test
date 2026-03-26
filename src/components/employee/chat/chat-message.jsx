import { Bot, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function ChatMessage({ role, content }) {
  const isUser = role === "user";

  if (isUser) {
    return (
      <div className="flex justify-start">
        <div className="flex max-w-3xl items-start gap-3">
          <Avatar className="mt-1 h-9 w-9 shrink-0">
            <AvatarFallback>AY</AvatarFallback>
          </Avatar>

          <div className="rounded-3xl border bg-muted px-4 py-3 shadow-sm">
            <div className="mb-1 flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground">
                أنت
              </span>
            </div>

            <p className="whitespace-pre-wrap text-[15px] leading-7 text-foreground">
              {content}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="flex max-w-4xl items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Bot className="h-4 w-4" />
        </div>

        <div className="rounded-3xl border bg-background px-4 py-3">
          <div className="mb-1 flex items-center gap-2">
            <Bot className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-muted-foreground">
              مساعد الشركة الذكي
            </span>
          </div>

          <div className="space-y-3 text-[15px] leading-7 text-foreground">
            {content.split("\n\n").map((paragraph, index) => (
              <p key={index} className="whitespace-pre-wrap">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
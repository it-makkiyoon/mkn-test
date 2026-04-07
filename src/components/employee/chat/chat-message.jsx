"use client";

import { useEffect, useState } from "react";
import { Bot, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function ChatMessage({
  role,
  content,
  isPending = false,
  userName = "الموظف",
}) {
  const isUser = role === "user";

  const userInitials =
    userName
      ?.trim()
      ?.split(/\s+/)
      ?.slice(0, 2)
      ?.map((part) => part.charAt(0))
      ?.join("")
      ?.toUpperCase() || "U";

  const [displayedContent, setDisplayedContent] = useState(
    isUser ? content : "",
  );

  useEffect(() => {
    if (isUser || isPending) {
      setDisplayedContent(content);
      return;
    }

    setDisplayedContent("");
    let index = 0;

    const interval = setInterval(() => {
      index += 2;
      setDisplayedContent(content.slice(0, index));

      if (index >= content.length) {
        clearInterval(interval);
      }
    }, 12);

    return () => clearInterval(interval);
  }, [content, isUser, isPending]);

  if (isUser) {
    return (
      <div className="flex justify-start">
        <div className="flex items-start max-w-3xl gap-3">
          <Avatar className="mt-1 h-9 w-9 shrink-0">
            <AvatarFallback>{userInitials}</AvatarFallback>
          </Avatar>

          <div className="px-4 py-3 border shadow-sm rounded-3xl bg-muted">
            <div className="flex items-center gap-2 mb-1">
              <User className="w-4 h-4 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground">
                {userName}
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
      <div className="flex items-start max-w-4xl gap-3">
        <div className="flex items-center justify-center h-9 w-9 shrink-0 rounded-2xl bg-primary/10 text-primary">
          <Bot className="w-4 h-4" />
        </div>

        <div className="px-4 py-3 border rounded-3xl bg-background">
          <div className="flex items-center gap-2 mb-1">
            <Bot className="w-4 h-4 text-primary" />
            <span className="text-xs font-medium text-muted-foreground">
              مساعد الشركة الذكي
            </span>
          </div>

          {isPending ? (
            <div className="flex items-center gap-2 py-1">
              <span className="text-[15px] text-muted-foreground">
                جاري التفكير
              </span>

              <div className="flex items-center gap-1">
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:0ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:150ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:300ms]" />
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-[15px] leading-7 text-foreground">
              {displayedContent.split("\n\n").map((paragraph, index) => (
                <p key={index} className="whitespace-pre-wrap">
                  {paragraph}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
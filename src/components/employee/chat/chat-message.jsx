"use client";

import { useEffect, useState } from "react";
import { Bot, Mail, User, X } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function ChatMessage({
  role,
  content,
  isPending = false,
  userName = "الموظف",
  actions = [],
  onMailFlowChoice,
}) {
  const isUser = role === "user";
  const mailAction = Array.isArray(actions)
    ? actions.find(
        (action) => action?.type === "mailto_candidate" && action?.enabled,
      )
    : null;
  const mailFlowChoices = Array.isArray(actions)
    ? actions.filter(
        (action) => action?.type === "mail_flow_choice" && action?.enabled,
      )
    : [];

const mailtoHref = mailAction?.to
  ? (() => {
      const parts = [];

      if (mailAction?.cc?.length) {
        parts.push(`cc=${mailAction.cc.map((v) => encodeURIComponent(v)).join(",")}`);
      }

      if (mailAction?.subject) {
        parts.push(`subject=${encodeURIComponent(mailAction.subject).replace(/\+/g, "%20")}`);
      }

      if (mailAction?.body) {
        parts.push(`body=${encodeURIComponent(mailAction.body).replace(/\+/g, "%20")}`);
      }

      const query = parts.join("&");

      return query
        ? `mailto:${mailAction.to}?${query}`
        : `mailto:${mailAction.to}`;
    })()
  : null;

  const handleMailFlowChoice = (choice) => {
    if (!choice || typeof onMailFlowChoice !== "function") return;
    onMailFlowChoice(choice);
  };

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
  const isTypingDone = isUser || isPending || displayedContent === content;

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

              {isTypingDone && mailtoHref ? (
                <div className="pt-2">
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium transition border shadow-sm cursor-pointer rounded-2xl bg-primary text-primary-foreground hover:opacity-90"
                    title={`فتح البريد إلى ${mailAction?.person_name || mailAction?.to}`}
                  >
                    <Mail className="w-4 h-4" />
                    اضغط هنا لفتح البريد الإلكتروني
                  </a>
                </div>
              ) : null}

              {isTypingDone && mailFlowChoices.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-2">
                  {mailFlowChoices.map((action, index) => {
                    const isCancel = action?.choice === "cancel_mail";

                    return (
                      <button
                        key={`${action?.choice || "mail-flow"}-${index}`}
                        type="button"
                        onClick={() => handleMailFlowChoice(action?.choice)}
                        className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium transition border shadow-sm cursor-pointer rounded-2xl ${
                          isCancel
                            ? "bg-background text-foreground hover:bg-muted"
                            : "bg-primary text-primary-foreground hover:opacity-90"
                        }`}
                        title={action?.label || ""}
                      >
                        {isCancel ? (
                          <X className="w-4 h-4" />
                        ) : (
                          <Mail className="w-4 h-4" />
                        )}
                        {action?.label}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

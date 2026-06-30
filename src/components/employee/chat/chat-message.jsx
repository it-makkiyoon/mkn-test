"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Mail, MessageCircle, Sparkles, User, X } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

function normalizePhone(phone) {
  if (!phone) return "";

  const trimmed = String(phone).trim();
  const withoutPrefix = trimmed.startsWith("+") ? trimmed.slice(1) : trimmed;

  return withoutPrefix.replace(/[^\d]/g, "");
}

function buildMailtoHref({ email, subject = "", body = "" }) {
  if (!email) return null;

  const parts = [];

  if (subject) {
    parts.push(`subject=${encodeURIComponent(subject)}`);
  }

  if (body) {
    parts.push(`body=${encodeURIComponent(body)}`);
  }

  const query = parts.join("&");

  return query ? `mailto:${email}?${query}` : `mailto:${email}`;
}

function buildWhatsappHref({ phone, text = "" }) {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) return null;

  if (!text) {
    return `https://wa.me/${normalizedPhone}`;
  }

  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(text)}`;
}

function getActionIcon(actionName) {
  if (actionName.includes("whatsapp")) return MessageCircle;
  if (actionName.includes("improve")) return Sparkles;
  if (actionName.includes("cancel")) return X;
  return Mail;
}

function normalizeLegacyAction(action) {
  if (action?.type === "mailto_candidate" && action?.enabled && action?.to) {
    return {
      type: "client_action",
      action: "open_email",
      label: "فتح البريد الإلكتروني",
      email: action.to,
      subject: action.subject || "",
      body: action.body || "",
    };
  }

  if (action?.type === "mail_flow_choice" && action?.enabled) {
    return {
      type: "workflow_action",
      action: action.choice,
      label: action.label || "متابعة",
      employee_id: action.employee_id,
      legacy_mail_choice: true,
    };
  }

  return null;
}

function extractActions(metadata) {
  const directActions = Array.isArray(metadata?.employee_contact_actions)
    ? metadata.employee_contact_actions
    : Array.isArray(metadata?.actions)
      ? metadata.actions
      : [];

  return directActions
    .map((item) => {
      const normalizedLegacy = normalizeLegacyAction(item);
      if (normalizedLegacy) return normalizedLegacy;
      return item;
    })
    .filter((item) => item?.label && item?.action);
}

export default function ChatMessage({
  messageId,
  role,
  content,
  isPending = false,
  userName = "الموظف",
  metadata = null,
  onAssistantAction,
  isActionLoading = false,
}) {
  const isUser = role === "user";
  const availableActions = extractActions(metadata);

  const handleActionClick = (actionItem) => {
    if (typeof onAssistantAction !== "function") return;

    let href = null;

    if (actionItem?.action === "open_email") {
      href = buildMailtoHref({
        email: actionItem?.email,
        subject: actionItem?.subject || "",
        body: actionItem?.body || "",
      });
    }

    if (actionItem?.action === "open_whatsapp") {
      href = buildWhatsappHref({
        phone: actionItem?.phone,
      });
    }

    if (actionItem?.action === "send_email_draft") {
      href = buildMailtoHref({
        email: actionItem?.email,
        subject: actionItem?.subject || "",
        body: actionItem?.body || "",
      });
    }

    if (actionItem?.action === "send_whatsapp_draft") {
      href = buildWhatsappHref({
        phone: actionItem?.phone,
        text: actionItem?.body || "",
      });
    }

    onAssistantAction({
      messageId,
      action: actionItem,
      href,
    });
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
        <div className="flex items-center justify-center bg-white h-9 w-9 shrink-0 rounded-2xl text-primary">
          <Image
            src="/images/logo_02.svg"
            alt="Makkiyoon AI"
            width={16}
            height={16}
            className="object-contain"
          />
        </div>

        <div className="px-4 py-3 border rounded-3xl bg-background">
          <div className="flex items-center gap-2 mb-1">
            <Image
              src="/images/logo_02.svg"
              alt="Makkiyoon AI"
              width={16}
              height={16}
              className="object-contain"
            />
            <span className="text-xs font-medium text-muted-foreground">
             منصة مكيون للذكاء الاصطناعي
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

              {isTypingDone && availableActions.length > 0 ? (
                <div className="flex flex-wrap gap-2 pt-2">
                  {availableActions.map((actionItem, index) => {
                    const actionName = String(actionItem?.action || "");
                    const isCancel = actionName.includes("cancel");
                    const ActionIcon = getActionIcon(actionName);
                    const isClientAction = actionItem?.type === "client_action";
                    const isDisabledClientActionWithoutTarget =
                      isClientAction &&
                      ((actionName.includes("email") &&
                        !actionItem?.email &&
                        !actionItem?.href) ||
                        (actionName.includes("whatsapp") && !actionItem?.phone));

                    return (
                      <button
                        key={`${actionName || "assistant-action"}-${index}`}
                        type="button"
                        onClick={() => handleActionClick(actionItem)}
                        disabled={isActionLoading || isDisabledClientActionWithoutTarget}
                        className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium transition border shadow-sm cursor-pointer rounded-2xl ${
                          isCancel
                            ? "bg-background text-foreground hover:bg-muted"
                            : "bg-primary text-primary-foreground hover:opacity-90"
                        }`}
                        title={actionItem?.label || ""}
                      >
                        <ActionIcon className="w-4 h-4" />
                        {actionItem?.label}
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

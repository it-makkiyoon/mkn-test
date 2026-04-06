"use client";

import { useRef, useState } from "react";
import { Mic, AudioLines, SendHorizonal } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ChatInput({
  onSend,
  isSending = false,
  isLocked = false,
}) {
  const [message, setMessage] = useState("");
  const textareaRef = useRef(null);

  const isDisabled = message.trim().length === 0 || isSending || isLocked;
  const handleInputChange = (e) => {
    const value = e.target.value;
    setMessage(value);

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        128,
      )}px`;
    }
  };

  const handleSend = async () => {
    if (isDisabled) return;

    const trimmedMessage = message.trim();

    setMessage("");

    if (textareaRef.current) {
      textareaRef.current.style.height = "44px";
    }

    try {
      await onSend?.(trimmedMessage);
    } catch {
      setMessage(trimmedMessage);

      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
        textareaRef.current.style.height = `${Math.min(
          textareaRef.current.scrollHeight,
          128,
        )}px`;
      }
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="px-4 py-4 bg-background lg:px-6">
      <div className="w-full max-w-5xl mx-auto">
        <div className="flex items-end gap-2 rounded-[999px] border bg-muted/50 px-3 py-2 shadow-sm">
        
          {/* Input Area */}
          <div className="flex items-center flex-1 min-w-0 gap-2">
            <textarea
              disabled={isSending || isLocked}
              ref={textareaRef}
              value={message}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder={
                isSending
                  ? "جاري إرسال الرسالة..."
                  : isLocked
                    ? "يجب تسجيل الدخول للبدء في محادثة جديدة"
                    : "اسأل أي شيء..."
              }
              className="max-h-32 min-h-[44px] w-full resize-none bg-transparent py-3 pr-5 text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled
              aria-label="الميكروفون غير متاح حاليًا"
              title="الميكروفون غير متاح حاليًا"
              className="w-10 h-10 rounded-full cursor-not-allowed shrink-0 opacity-40"
            >
              <Mic className="w-5 h-5" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled
              aria-label="الإدخال الصوتي غير متاح حاليًا"
              title="الإدخال الصوتي غير متاح حاليًا"
              className="w-10 h-10 rounded-full cursor-not-allowed shrink-0 opacity-40"
            >
              <AudioLines className="w-5 h-5" />
            </Button>

            {message.trim().length > 0 && (
              <Button
                type="button"
                size="icon"
                disabled={isDisabled}
                onClick={handleSend}
                className="w-10 h-10 rounded-full cursor-pointer shrink-0"
              >
               <SendHorizonal className="w-4 h-4 rtl:rotate-180" />
              </Button>
            )}
          </div>
        </div>

        <div className="px-2 mt-4 text-xs text-center text-muted-foreground">
          برمجة وتطوير - شركة مكيون مطورون عمرانيون - إدارة تقنية المعلومات
        </div>
      </div>
    </div>
  );
}

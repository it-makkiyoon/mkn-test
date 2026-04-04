"use client";

import { useRef, useState } from "react";
import { Plus, Mic, AudioLines, SendHorizonal, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const SOURCES = [
  "الكل",
  "السياسات واللوائح",
  "الإجراءات الداخلية",
  "العقود والنماذج",
  "القرارات والتعاميم",
  "أدلة العمل",
];

export default function ChatInput({ onSend, isSending = false }) {
  const [message, setMessage] = useState("");
  const [selectedSource, setSelectedSource] = useState("الكل");
  const textareaRef = useRef(null);

  const isDisabled = message.trim().length === 0 || isSending;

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

    await onSend?.(trimmedMessage, selectedSource);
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
        {/* Outer Capsule */}
        <div className="flex items-end gap-2 rounded-[999px] border px-3 py-2 shadow-sm">
          {/* Plus Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="w-10 h-10 rounded-full cursor-pointer shrink-0"
              >
                <Plus className="w-5 h-5" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="start" className="p-2 w-72 rounded-2xl">
              <DropdownMenuLabel className="text-right">
                اختر مصدر المعرفة
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              {SOURCES.map((source) => {
                const isSelected = selectedSource === source;

                return (
                  <DropdownMenuItem
                    key={source}
                    onClick={() => setSelectedSource(source)}
                    className="flex items-center justify-between px-3 py-3 cursor-pointer rounded-xl"
                  >
                    <div className="flex items-center gap-2">
                      {isSelected && <Check className="w-4 h-4" />}
                      {!isSelected && <div className="w-4 h-4" />}
                      <span>{source}</span>
                    </div>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Input Area */}
          <div className="flex items-center flex-1 min-w-0 gap-2">
            {selectedSource !== "الكل" && (
              <button
                type="button"
                className="flex items-center h-8 px-3 text-xs font-medium transition border rounded-full shrink-0 text-muted-foreground hover:bg-muted"
              >
                {selectedSource}
              </button>
            )}
            <textarea
              disabled={isSending}
              ref={textareaRef}
              value={message}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder={
                isSending ? "جاري إرسال الرسالة..." : "اسأل أي شيء..."
              }
              className="max-h-32 min-h-[44px] w-full resize-none bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="w-10 h-10 rounded-full cursor-pointer shrink-0"
            >
              <Mic className="w-5 h-5" />
            </Button>

            {/* Secondary round button like voice mode */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="w-10 h-10 rounded-full cursor-pointer shrink-0"
            >
              <AudioLines className="w-5 h-5" />
            </Button>

            {/* Optional send button يظهر فقط عند الكتابة */}
            {message.trim().length > 0 && (
              <Button
                type="button"
                size="icon"
                disabled={isDisabled}
                onClick={handleSend}
                className="w-10 h-10 rounded-full cursor-pointer shrink-0"
              >
                <SendHorizonal className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Selected Source Hint */}
        <div className="px-2 mt-4 text-xs text-center text-muted-foreground">
          برمجة وتطوير - شركة مكيون مطورون عمرانيون - إدارة تقنية المعلومات
        </div>
      </div>
    </div>
  );
}

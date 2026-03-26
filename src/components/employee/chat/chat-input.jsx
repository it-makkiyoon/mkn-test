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

export default function ChatInput({ onSend }) {
  const [message, setMessage] = useState("");
  const [selectedSource, setSelectedSource] = useState("الكل");
  const textareaRef = useRef(null);

  const isDisabled = message.trim().length === 0;

const handleInputChange = (e) => {
  const value = e.target.value;
  setMessage(value);

  if (textareaRef.current) {
    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height = `${Math.min(
      textareaRef.current.scrollHeight,
      128
    )}px`;
  }
};

const handleSend = () => {
  if (isDisabled) return;

  // لاحقًا هنا نربط الإرسال الحقيقي
onSend?.(message.trim(), selectedSource);

  setMessage("");

  if (textareaRef.current) {
    textareaRef.current.style.height = "44px";
  }
};

const handleKeyDown = (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    handleSend();
  }
};
  return (
    <div className="  bg-background px-4 py-4 lg:px-6">
      <div className="mx-auto w-full max-w-5xl">
        {/* Outer Capsule */}
        <div className="flex items-end gap-2 rounded-[999px] border px-3 py-2 shadow-sm">
          {/* Plus Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-10 w-10 cursor-pointer rounded-full shrink-0"
              >
                <Plus className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="start" className="w-72 rounded-2xl p-2">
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
                    className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-3"
                  >
                    <div className="flex items-center gap-2">
                      {isSelected && <Check className="h-4 w-4" />}
                      {!isSelected && <div className="h-4 w-4" />}
                      <span>{source}</span>
                    </div>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Input Area */}
          <div className="flex min-w-0 flex-1 items-center gap-2">
{selectedSource !== "الكل" && (
  <button
    type="button"
    className="flex h-8 shrink-0 items-center rounded-full border px-3 text-xs font-medium text-muted-foreground transition hover:bg-muted"
  >
    {selectedSource}
  </button>
)}
<textarea
  ref={textareaRef}
  value={message}
  onChange={handleInputChange}
  onKeyDown={handleKeyDown}
  rows={1}
  placeholder="اسأل أي شيء..."
  className="max-h-32 min-h-[44px] w-full resize-none bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground"
/>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-10 w-10 cursor-pointer rounded-full shrink-0"
            >
              <Mic className="h-5 w-5" />
            </Button>

            {/* Secondary round button like voice mode */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-10 w-10 cursor-pointer rounded-full shrink-0"
            >
              <AudioLines className="h-5 w-5" />
            </Button>

            {/* Optional send button يظهر فقط عند الكتابة */}
            {message.trim().length > 0 && (
<Button
  type="button"
  size="icon"
  disabled={isDisabled}
  onClick={handleSend}
  className="h-10 w-10 cursor-pointer rounded-full shrink-0"
>
  <SendHorizonal className="h-4 w-4" />
</Button>
            )}
          </div>
        </div>

        {/* Selected Source Hint */}
        <div className="mt-4 px-2 text-center text-xs text-muted-foreground">
         برمجة وتطوير - شركة مكيون مطورون عمرانيون - إدارة تقنية المعلومات
        </div>
      </div>
    </div>
  );
}

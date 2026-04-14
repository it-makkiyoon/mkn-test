"use client";

import { useRef, useState } from "react";
import {
  Mic,
  AudioLines,
  SendHorizonal,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export default function ChatInput({
  onSend,
  isSending = false,
  isLocked = false,
}) {
  const [message, setMessage] = useState("");
  const [openFeatureDialog, setOpenFeatureDialog] = useState(false);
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

  const handleOpenUnderDevelopmentDialog = () => {
    setOpenFeatureDialog(true);
  };

  return (
    <>
      <div className="px-4 py-4 lg:px-6">
        <div className="w-full max-w-5xl mx-auto">
          <div className="flex items-end gap-2 rounded-[999px] bg-white px-3 py-2 shadow-md dark:bg-gray-800">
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
                onClick={handleOpenUnderDevelopmentDialog}
                aria-label="الميكروفون"
                title="الميكروفون"
                className="w-10 h-10 rounded-full shrink-0 text-[#0077b6] hover:text-[#0077b6] hover:bg-[#0077b6]/10"
              >
                <Mic className="w-5 h-5" />
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleOpenUnderDevelopmentDialog}
                aria-label="المحادثة الصوتية"
                title="المحادثة الصوتية"
                className="w-10 h-10 rounded-full shrink-0 text-[#ffb703] hover:text-[#ffb703] hover:bg-[#ffb703]/10"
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

      <Dialog open={openFeatureDialog} onOpenChange={setOpenFeatureDialog}>
        <DialogContent className="max-w-sm text-center rounded-2xl">
          <DialogHeader className="items-center text-center">
            <div className="flex items-center justify-center mb-3 rounded-full h-14 w-14 bg-primary/10">
              <Wrench className="w-10 h-10 text-primary" strokeWidth={0.5} />
            </div>

            <DialogTitle className="text-lg text-primary">
              نعتذر هذه الخاصية قيد التطوير
            </DialogTitle>

            <DialogDescription className="text-sm leading-7">
              سيتم توفيرها قريبًا بإذن الله.
            </DialogDescription>
            <DialogDescription className="text-sm font-light leading-7">
              مع التحيات فريق إدارة تقنية المعلومات 
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}
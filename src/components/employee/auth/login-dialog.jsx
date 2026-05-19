"use client";

import { useMemo, useState } from "react";
import { Mail, ShieldCheck, AlertCircle, ShieldUser } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { useAuth } from "@/contexts/auth-context";

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

const DOMAIN_OPTIONS = ["@makkiyoon.com", "@al-mohtarif.com"];

export default function LoginDialog({ onLoginSuccess }) {
  const [open, setOpen] = useState(false);
  const { requestOtp, verifyOtp, isLoading } = useAuth();

  const [step, setStep] = useState("email");
  const [username, setUsername] = useState("");
  const [domain, setDomain] = useState("@makkiyoon.com");

  const [otpDigits, setOtpDigits] = useState(["", "", "", ""]);

  const [emailError, setEmailError] = useState("");
  const [otpError, setOtpError] = useState("");

  const fullEmail = useMemo(() => {
    return `${username.trim()}${domain}`;
  }, [username, domain]);

  const resetState = () => {
    setStep("email");
    setUsername("");
    setDomain("@makkiyoon.com");
    setOtpDigits(["", "", "", ""]);
    setEmailError("");
    setOtpError("");
  };

  const handleOpenChange = (value) => {
    setOpen(value);

    if (!value) {
      resetState();
    }
  };

  const handleContinue = async () => {
    setEmailError("");
    setOtpError("");

    if (!username.trim()) {
      setEmailError("يرجى إدخال اسم المستخدم.");
      return;
    }

    try {
      await requestOtp({ email: fullEmail });
      setStep("otp");
    } catch (err) {
      setEmailError(
        err?.payload?.message || err?.message || "تعذر إرسال رمز التحقق.",
      );
    }
  };

  const handleOtpChange = (index, value) => {
    if (!/^\d?$/.test(value)) return;

    const next = [...otpDigits];
    next[index] = value;
    setOtpDigits(next);
    setOtpError("");

    if (value && index < 3) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerify = async () => {
    setOtpError("");

    const enteredOtp = otpDigits.join("");

    if (enteredOtp.length < 4) {
      setOtpError("يرجى إدخال رمز التحقق كاملًا.");
      return;
    }

    try {
      await verifyOtp({ email: fullEmail, otp: enteredOtp });

      setOpen(false);
      resetState();
    } catch (err) {
      setOtpError(
        err?.payload?.message || err?.message || "رمز التحقق غير صحيح.",
      );
    }
  };

  const handleBack = () => {
    setStep("email");
    setOtpDigits(["", "", "", ""]);
    setOtpError("");
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="cursor-pointer rounded-xl">
          تسجيل الدخول
        </Button>
      </DialogTrigger>

      <DialogContent
        className="p-0 overflow-hidden rounded-3xl sm:max-w-lg"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b bg-muted/30">
          <DialogHeader className="text-right">
            <div className="flex flex-col items-center justify-center gap-3 mb-3">
              <div className="flex items-center justify-center h-17 w-17 rounded-2xl bg-primary/10 text-primary">
                {step === "email" ? (
                  <ShieldUser className="h-13 w-13" strokeWidth={0.5} />
                ) : (
                  <ShieldCheck className="w-12 h-12" strokeWidth={0.5} />
                )}
              </div>

              <DialogTitle className="text-xl font-semibold tracking-tight">
                {step === "email" ? "تسجيل الدخول" : "التحقق من الرمز"}
              </DialogTitle>

              <DialogDescription className="text-sm font-normal ">
                {step === "email"
                  ? "أدخل اسم المستخدم ثم اختر الدومين لإكمال البريد الإلكتروني"
                  : "أدخل رمز التحقق المكوّن من 4 أرقام"}
              </DialogDescription>
            </div>
          </DialogHeader>
        </div>

        {/* Step: Email */}
        {step === "email" ? (
          <>
            <div className="px-6 py-6 space-y-5">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-right">
                  البريد الإلكتروني
                </label>

                <div className="p-2 border rounded-2xl bg-background">
                  <div className="flex flex-col gap-2 sm:flex-row-reverse">
                    {/* Username */}
                    <div className="relative flex-1">
                      <Mail className="absolute w-4 h-4 -translate-y-1/2 pointer-events-none left-3 top-1/2 text-muted-foreground" />
                      <Input
                        type="text"
                        dir="ltr"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          setEmailError("");
                        }}
                        placeholder="info"
                        className="h-12 pl-10 pr-10 border-0 shadow-none rounded-xl bg-muted/40 focus-visible:ring-1"
                      />
                    </div>

                    {/* Domain */}
                    <div className="flex items-center justify-center sm:w-[190px]">
                      <Select
                        value={domain}
                        onValueChange={(value) => {
                          setDomain(value);
                          setEmailError("");
                        }}
                      >
                        <SelectTrigger className="  h-12 rounded-xl border-0 bg-muted/0 text-right shadow-none  [&>span]:w-full [&>span]:text-right">
                          <SelectValue />
                        </SelectTrigger>

                        <SelectContent className="p-2 rounded-2xl">
                          {DOMAIN_OPTIONS.map((item) => (
                            <SelectItem
                              key={item}
                              value={item}
                              className="text-right cursor-pointer rounded-xl"
                            >
                              <span
                                dir="ltr"
                                className="block w-full text-right"
                              >
                                {item}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Preview */}
                <div className="flex items-center justify-center px-3 pt-5 text-2xl rounded-xl bg-muted/40 font-extralight -tracking-tight ">
                  {" "}
                  <span dir="ltr">{fullEmail}</span>
                </div>

                {emailError && (
                  <div
                    dir="rtl"
                    className="flex items-center gap-2 px-3 py-2 text-sm border rounded-xl border-destructive/20 bg-destructive/5 text-destructive"
                  >
                    <AlertCircle className="w-4 h-4 text-center" />
                    <span className="text-center">{emailError}</span>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter className="px-6 py-4 border-t">
              <Button
                onClick={handleContinue}
                disabled={isLoading}
                className="w-full mb-2 cursor-pointer h-11 rounded-xl"
              >
                {isLoading ? "جارٍ الإرسال..." : "متابعة"}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            {/* Step: OTP */}
            <div className="px-6 py-6 space-y-5">
              {/* Email Preview */}
              <div className="flex items-center justify-center px-3 py-2 text-sm rounded-xl bg-muted/40 text-muted-foreground">
                <Mail className="w-8 h-8 ml-2 shrink-0" strokeWidth={1.0} />
                <span dir="ltr" className="text-2xl font-extralight">
                  {fullEmail}
                </span>
              </div>

              {/* OTP */}
              <div className="space-y-2">
                <label className="block mb-5 text-sm font-medium text-center">
                  رمز التحقق (OTP)
                </label>

                <div className="flex justify-center gap-3" dir="ltr">
                  {otpDigits.map((digit, index) => (
                    <Input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(index, e)}
                      className="text-2xl tracking-widest text-center h-14 w-14 rounded-2xl md:text-3xl font-extralight"
                    />
                  ))}
                </div>

                {otpError && (
                  <div className="flex items-center justify-start gap-2 px-3 py-2 text-sm border rounded-xl border-destructive/20 bg-destructive/5 text-destructive">
                    <AlertCircle className="w-4 h-4 text-center" />
                    <span className="text-center">{otpError}</span>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter className="flex-row-reverse gap-2 px-6 py-4 border-t">
              <Button
                onClick={handleVerify}
                disabled={isLoading}
                className="flex-1 mb-2 cursor-pointer h-11 rounded-xl"
              >
                {isLoading ? "جارٍ التحقق..." : "دخول"}
              </Button>
              <Button
                variant="outline"
                onClick={handleBack}
                className="flex-1 mb-2 cursor-pointer h-11 rounded-xl"
              >
                رجوع
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

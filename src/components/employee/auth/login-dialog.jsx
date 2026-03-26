"use client";

import { useMemo, useState } from "react";
import { Mail, ShieldCheck, Building2, AlertCircle, User, ShieldUser } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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

const DOMAIN_OPTIONS = ["@makkiyoon.com", "@almuhtarif.com"];

const VALID_USERS = {
  "a.qorban@makkiyoon.com": "4444",
  "h.sulaiman@almuhtarif.com": "5555",
};

export default function LoginDialog({ onLoginSuccess }) {
  const [open, setOpen] = useState(false);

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

  const handleContinue = () => {
    setEmailError("");
    setOtpError("");

    if (!username.trim()) {
      setEmailError("يرجى إدخال اسم المستخدم.");
      return;
    }

    if (!VALID_USERS[fullEmail]) {
      setEmailError("البريد الإلكتروني غير مسجل في النظام.");
      return;
    }

    setStep("otp");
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

  const handleVerify = () => {
    setOtpError("");

    const enteredOtp = otpDigits.join("");

    if (enteredOtp.length < 4) {
      setOtpError("يرجى إدخال رمز التحقق كاملًا.");
      return;
    }

    const expectedOtp = VALID_USERS[fullEmail];

    if (expectedOtp !== enteredOtp) {
      setOtpError("رمز التحقق غير صحيح.");
      return;
    }

    const displayName = username;

    onLoginSuccess?.({
      email: fullEmail,
      name: displayName,
      initials: displayName.slice(0, 2).toUpperCase(),
    });

    setOpen(false);
    resetState();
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
        className="overflow-hidden rounded-3xl p-0 sm:max-w-lg"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        {/* Header */}
        <div className="  border-b bg-muted/30 px-6 py-5">
          <DialogHeader className="text-right">
            <div className="mb-3 flex flex-col items-center justify-center gap-3">
              <div className="flex h-17 w-17 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                {step === "email" ? (
                  <ShieldUser className="h-13 w-13" strokeWidth={0.5} />
                 ) : (
                  <ShieldCheck className="h-12 w-12" strokeWidth={0.5} />
                )}
              </div>

                <DialogTitle className="text-xl font-semibold tracking-tight">
                  {step === "email" ? "تسجيل الدخول" : "التحقق من الرمز"}
                </DialogTitle>

                <DialogDescription className=" text-sm font-normal">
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
            <div className="space-y-5 px-6 py-6">
              <div className="space-y-2">
                <label className="block text-right text-sm font-medium">
                  البريد الإلكتروني
                </label>

                <div className="rounded-2xl border bg-background p-2">
                  <div className="flex flex-col gap-2 sm:flex-row-reverse">
                    {/* Username */}
                    <div className="relative flex-1">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        type="text"
                        dir="ltr"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          setEmailError("");
                        }}
                        placeholder="info"
                        className="h-12 pl-10 rounded-xl border-0 bg-muted/40 pr-10 shadow-none focus-visible:ring-1"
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

                        <SelectContent className="rounded-2xl p-2">
                          {DOMAIN_OPTIONS.map((item) => (
                            <SelectItem
                              key={item}
                              value={item}
                              className="cursor-pointer rounded-xl text-right"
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
                <div className="flex items-center justify-center rounded-xl bg-muted/40 px-3 pt-5 text-2xl font-extralight -tracking-tight ">
                  {" "}
                  <span dir="ltr">{fullEmail}</span>
                </div>

                {emailError && (
                  <div dir="rtl" className="flex items-center  gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4 text-center" />
                    <span className="text-center">{emailError}</span>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter className="border-t px-6 py-4">
              <Button
                onClick={handleContinue}
                className="h-11 w-full cursor-pointer rounded-xl mb-2"
              >
                متابعة
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            {/* Step: OTP */}
            <div className="space-y-5 px-6 py-6">
              {/* Email Preview */}
              <div className="flex items-center justify-center rounded-xl bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                 <Mail className="h-8 w-8 shrink-0 ml-2" strokeWidth={1.0}  />
                <span dir="ltr" className=" text-2xl font-extralight">
                  {fullEmail}
                </span>

               
              </div>

              {/* OTP */}
              <div className="space-y-2">
                <label className="block text-center text-sm font-medium mb-5">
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
                      className="h-14 w-14 rounded-2xl text-center text-2xl md:text-3xl font-extralight tracking-widest"
                    />
                  ))}
                </div>

                {otpError && (
                  <div className="flex items-center justify-start gap-2 rounded-xl border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4 text-center" />
                    <span className="text-center">{otpError}</span>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter className="flex-row-reverse gap-2 border-t px-6 py-4">
              

              <Button
                onClick={handleVerify}
                className="h-11 flex-1 cursor-pointer rounded-xl mb-2"
              >
                دخول
              </Button>
              <Button
                variant="outline"
                onClick={handleBack}
                className="h-11 flex-1 cursor-pointer rounded-xl mb-2"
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

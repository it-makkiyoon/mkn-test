import Image from "next/image";
import { Mail, BookOpen, ContactRound } from "lucide-react";

export default function ChatWelcome() {
  return (
    <div className="flex flex-col items-center max-w-full mx-auto w-fit">
      <div className="mb-10 text-center">
        <Image
          src="/images/mkn_ai_logo.svg"
          alt="Makkiyoon AI Logo"
          width={240}
          height={80}
          priority
          className="h-auto mx-auto mb-4 w-60"
        />

        <h1 className="mb-3 text-3xl font-bold tracking-tight text-[#095741] dark:text-foreground sm:text-4xl">
         منصة مكيون للذكاء الاصطناعي
        </h1>
      </div>

      <div className="grid max-w-full grid-cols-1 gap-6 mx-auto w-fit justify-items-center lg:grid-cols-3">
        <div className="w-full max-w-[320px] rounded-3xl bg-card p-5 text-center shadow-lg">
          <div className="flex items-center justify-center mx-auto mb-4 w-15 h-15 rounded-2xl bg-primary/10 text-primary">
            <Mail className="w-8 h-8" strokeWidth={0.8} />
          </div>
          <h3 className="mb-1 font-semibold">مراسلات بريدية أسرع</h3>
          <p className="text-sm text-muted-foreground">
            يساعدك في صياغة رسائل البريد الإلكتروني ومراسلة زملائك داخل الشركة
            بسرعة ووضوح.
          </p>
        </div>

        <div className="w-full max-w-[320px] rounded-3xl bg-card p-5 text-center shadow-lg">
          <div className="flex items-center justify-center mx-auto mb-4 w-15 h-15 rounded-2xl bg-primary/10 text-primary">
            <BookOpen className="w-8 h-8" strokeWidth={0.8} />
          </div>
          <h3 className="mb-1 font-semibold">مرجع داخلي ذكي</h3>
          <p className="text-sm text-muted-foreground">
            يمكنك الاستفسار عن أي لائحة داخلية أو نظام أو مرجع معتمد داخل الشركة
            بسهولة وسرعة.
          </p>
        </div>

        <div className="w-full max-w-[320px] rounded-3xl bg-card p-5 text-center shadow-lg">
          <div className="flex items-center justify-center mx-auto mb-4 w-15 h-15 rounded-2xl bg-primary/10 text-primary">
            <ContactRound className="w-8 h-8" strokeWidth={0.8} />
          </div>
          <h3 className="mb-1 font-semibold">دليل تواصل الموظفين</h3>
          <p className="mx-auto max-w-[250px] text-sm leading-6 text-muted-foreground">
            يمكنك معرفة البريد، التحويلة، الواتساب، وبيانات التواصل الداخلية
            للموظفين.
          </p>
        </div>
      </div>
    </div>
  );
}

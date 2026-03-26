import { Sparkles, BrainCircuit, ShieldCheck } from "lucide-react";

export default function ChatWelcome() {
  const suggestions = [
    "لخّص لي هذا التقرير الإداري",
    "أنشئ ردًا رسميًا على بريد عميل",
    "اقترح أفكار لتحسين تجربة العملاء",
  ];

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Hero */}
      <div className="mb-10 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
          <Sparkles className="h-8 w-8" />
        </div>

        <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
          أهلاً بك في مساعد الشركة الذكي
        </h1>

        <p className="mx-auto max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
          منصة داخلية تساعد الموظفين على تنفيذ المهام اليومية بشكل أسرع، مثل
          التلخيص، كتابة الردود، تحليل النصوص، ودعم الأعمال التشغيلية.
        </p>
      </div>

      {/* Feature Cards */}
      <div className="mb-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border bg-card p-4">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BrainCircuit />
          </div>
          <h3 className="mb-1 font-semibold">ذكاء في المساعدة</h3>
          <p className="text-sm text-muted-foreground">
            مساعدتك في التلخيص، التحليل، وصياغة المحتوى اليومي.
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-4">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck />
          </div>
          <h3 className="mb-1 font-semibold">بيئة داخلية آمنة</h3>
          <p className="text-sm text-muted-foreground">
            مخصص للاستخدام الداخلي داخل الشركة فقط.
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-4">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Sparkles />
          </div>
          <h3 className="mb-1 font-semibold">جاهز للتوسع</h3>
          <p className="text-sm text-muted-foreground">
            الواجهة مهيأة لاحقًا لربطها بالمحادثات الحقيقية والـ AI Agent.
          </p>
        </div>
      </div>

      {/* Suggestions */}
      <div className="space-y-3">
        <p className="text-sm font-medium text-muted-foreground">
          جرّب إحدى هذه الأفكار:
        </p>

        <div className="grid gap-3 sm:grid-cols-3">
          {suggestions.map((item, index) => (
            <button
              key={index}
              className="rounded-2xl border bg-card px-4 py-4 text-right text-sm transition hover:bg-muted"
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
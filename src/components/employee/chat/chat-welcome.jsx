import { Sparkles, BrainCircuit, ShieldCheck } from "lucide-react";

export default function ChatWelcome() {
  const suggestions = [
    "لخّص لي هذا التقرير الإداري",
    "أنشئ ردًا رسميًا على بريد عميل",
    "اقترح أفكار لتحسين تجربة العملاء",
  ];

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Hero */}
      <div className="mb-10 text-center">
        <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-3xl bg-primary/10 text-primary">
          <Sparkles className="w-8 h-8" />
        </div>

        <h1 className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
          المساعد الذكي بشركة مكيون
        </h1>

        <p className="max-w-2xl mx-auto text-sm leading-7 text-muted-foreground sm:text-base">
          منصة داخلية تساعد الموظفين على تنفيذ المهام اليومية بشكل أسرع، مثل
          التلخيص، كتابة الردود، تحليل النصوص، ودعم الأعمال التشغيلية.
        </p>
      </div>

      {/* Feature Cards */}
      <div className="grid gap-4 mb-8 md:grid-cols-3">
        <div className="p-4 border rounded-2xl bg-card">
          <div className="flex items-center justify-center w-10 h-10 mb-3 rounded-xl bg-primary/10 text-primary">
            <BrainCircuit />
          </div>
          <h3 className="mb-1 font-semibold">ذكاء في المساعدة</h3>
          <p className="text-sm text-muted-foreground">
            مساعدتك في التلخيص، التحليل، وصياغة المحتوى اليومي.
          </p>
        </div>

        <div className="p-4 border rounded-2xl bg-card">
          <div className="flex items-center justify-center w-10 h-10 mb-3 rounded-xl bg-primary/10 text-primary">
            <ShieldCheck />
          </div>
          <h3 className="mb-1 font-semibold">بيئة داخلية آمنة</h3>
          <p className="text-sm text-muted-foreground">
            مخصص للاستخدام الداخلي داخل الشركة فقط.
          </p>
        </div>

        <div className="p-4 border rounded-2xl bg-card">
          <div className="flex items-center justify-center w-10 h-10 mb-3 rounded-xl bg-primary/10 text-primary">
            <Sparkles />
          </div>
          <h3 className="mb-1 font-semibold">معرفة مؤسسية ذكية</h3>
          <p className="text-sm text-muted-foreground">
            مرتبط فعليًا بالمحادثات الحقيقية ويستفيد من المعرفة الداخلية للشركة.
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
              className="px-4 py-4 text-sm text-right transition border rounded-2xl bg-card hover:bg-muted"
            >
              {item}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

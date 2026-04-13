import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, AlertCircle } from "lucide-react";

const RolesCards = () => {
  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <Card className="border border-dashed shadow-sm rounded-2xl md:col-span-2 xl:col-span-3">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <Badge variant="secondary" className="rounded-lg">
                عرض مرحلي
              </Badge>
              <h3 className="text-lg font-semibold">الأدوار قيد المواءمة مع البيانات الفعلية</h3>
            </div>

            <div className="flex items-center justify-center h-11 w-11 rounded-xl bg-primary/10 text-primary">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            هذه الواجهة مؤقتة في المرحلة الحالية. تم إيقاف عرض الأدوار الثابتة لتجنب تعارض
            واجهة المستخدم مع حالة الربط الفعلي الحالية في وحدة المستخدمين.
          </p>

          <div className="flex items-center gap-2 px-3 py-2 text-sm border rounded-xl bg-muted/30 text-muted-foreground">
            <AlertCircle className="w-4 h-4 text-amber-500" />
            <span>سيتم تفعيل عرض الأدوار الحقيقي بعد اعتماد مصدر الصلاحيات الرسمي.</span>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};

export default RolesCards;
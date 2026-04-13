import { Card, CardContent } from "@/components/ui/card";
import { ShieldAlert, Info } from "lucide-react";

const RolePermissionsList = () => {
  return (
    <div className="space-y-4">
      <Card className="border border-dashed shadow-sm rounded-2xl">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary/10 text-primary">
              <ShieldAlert className="w-5 h-5" />
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-semibold">الصلاحيات التفصيلية غير مفعّلة مرحليًا</h3>
              <p className="text-sm text-muted-foreground">
                تم إيقاف عرض الصلاحيات الثابتة مؤقتًا لمنع تعارض الواجهة مع حالة الربط الفعلية الحالية
                في وحدة المستخدمين.
              </p>
            </div>
          </div>

          <div className="px-4 py-3 text-sm border rounded-xl bg-muted/30 text-muted-foreground">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 text-amber-500" />
              <span>
                سيتم تفعيل قائمة الصلاحيات بعد اعتماد مصدر الأدوار والصلاحيات الرسمي وربطه فعليًا
                مع واجهة الإدارة.
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RolePermissionsList;
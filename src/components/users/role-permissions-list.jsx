import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";

const ROLES_WITH_PERMISSIONS = [
  {
    id: "super_admin",
    name: "مدير أعلى",
    description: "صلاحيات كاملة على النظام وإدارة جميع الوحدات والبيانات.",
    permissions: [
      "إدارة المستخدمين والصلاحيات",
      "إدارة الأقسام والكيانات",
      "الوصول الكامل إلى لوحة التحكم",
      "إدارة المعرفة والمحادثات",
      "عرض وتعديل جميع السجلات",
      "تنفيذ العمليات الجماعية المتقدمة",
    ],
  },
  {
    id: "admin",
    name: "مشرف",
    description: "إدارة المستخدمين والعمليات اليومية مع صلاحيات تشغيلية موسعة.",
    permissions: [
      "عرض المستخدمين",
      "إضافة وتعديل المستخدمين",
      "تفعيل وتعطيل المستخدمين",
      "تنفيذ الحذف الجماعي حسب الصلاحيات",
      "الوصول إلى لوحة التحكم",
      "متابعة البيانات التشغيلية",
    ],
  },
  {
    id: "employee",
    name: "موظف",
    description: "وصول تشغيلي محدود حسب الصلاحيات الممنوحة من الإدارة.",
    permissions: [
      "عرض البيانات المسموح بها فقط",
      "استخدام الواجهات التشغيلية المخصصة",
      "الوصول المقيد حسب الدور",
    ],
  },
];

const RolePermissionsList = () => {
  return (
    <div className="space-y-4">
      {ROLES_WITH_PERMISSIONS.map((role) => (
        <Card key={role.id} className="border shadow-sm rounded-2xl">
          <CardContent className="p-5 space-y-4">
            <div>
              <h3 className="text-lg font-semibold">{role.name}</h3>
              <p className="text-sm text-muted-foreground">{role.description}</p>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {role.permissions.map((permission) => (
                <div
                  key={permission}
                  className="flex items-center gap-2 px-3 py-2 border rounded-xl bg-muted/30"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-sm">{permission}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default RolePermissionsList;
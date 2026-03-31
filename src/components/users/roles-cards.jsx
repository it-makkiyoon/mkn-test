import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Users2 } from "lucide-react";

const ROLES = [
  {
    id: "super_admin",
    name: "مدير أعلى",
    description: "صلاحيات كاملة على النظام وإدارة جميع الوحدات والبيانات.",
    usersCount: 1,
  },
  {
    id: "admin",
    name: "مشرف",
    description: "إدارة المستخدمين والعمليات اليومية مع صلاحيات تشغيلية موسعة.",
    usersCount: 3,
  },
  {
    id: "employee",
    name: "موظف",
    description: "وصول تشغيلي محدود حسب الصلاحيات الممنوحة من الإدارة.",
    usersCount: 12,
  },
];

const RolesCards = () => {
  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {ROLES.map((role) => (
        <Card key={role.id} className="border shadow-sm rounded-2xl">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <Badge className="rounded-lg">{role.name}</Badge>
                <h3 className="text-lg font-semibold">{role.name}</h3>
              </div>

              <div className="flex items-center justify-center h-11 w-11 rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>

            <p className="text-sm text-muted-foreground">{role.description}</p>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users2 className="w-4 h-4" />
              <span>{role.usersCount} مستخدم</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
};

export default RolesCards;
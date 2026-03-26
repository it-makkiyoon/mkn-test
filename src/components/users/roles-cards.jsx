import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Users2 } from "lucide-react";
import { roles } from "@/lib/mock/users-data";

const RolesCards = () => {
  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {roles.map((role) => (
        <Card key={role.id} className="rounded-2xl border shadow-sm">
          <CardContent className="space-y-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <Badge className="rounded-lg">{role.name}</Badge>
                <h3 className="text-lg font-semibold">{role.name}</h3>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </div>

            <p className="text-sm text-muted-foreground">{role.description}</p>

            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users2 className="h-4 w-4" />
              <span>{role.usersCount} مستخدم</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  );
};

export default RolesCards;
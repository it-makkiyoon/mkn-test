import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2 } from "lucide-react";
import { roles } from "@/lib/mock/users-data";

const RolePermissionsList = () => {
  return (
    <div className="space-y-4">
      {roles.map((role) => (
        <Card key={role.id} className="rounded-2xl border shadow-sm">
          <CardContent className="space-y-4 p-5">
            <div>
              <h3 className="text-lg font-semibold">{role.name}</h3>
              <p className="text-sm text-muted-foreground">{role.description}</p>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {role.permissions.map((permission) => (
                <div
                  key={permission}
                  className="flex items-center gap-2 rounded-xl border bg-muted/30 px-3 py-2"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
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
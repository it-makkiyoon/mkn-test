import { Card, CardContent } from "@/components/ui/card";

const DashboardStatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconClassName = "bg-primary/10 text-primary",
}) => {
  return (
    <Card className="rounded-2xl border shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>

            <h3 className="text-2xl font-semibold tracking-tight">{value}</h3>

            {subtitle ? (
              <p className="text-xs text-muted-foreground">{subtitle}</p>
            ) : null}
          </div>

          {Icon ? (
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClassName}`}
            >
              <Icon className="h-5 w-5" />
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
};

export default DashboardStatCard;
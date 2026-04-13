import { cn } from "@/lib/utils";

const DashboardStatCard = ({ title, value, subtitle, icon: Icon, iconClassName }) => {
  return (
    <div className="p-5 border shadow-sm rounded-2xl bg-card">
      <div className="flex items-center gap-3">
        <div className={cn("flex items-center justify-center w-10 h-10 rounded-xl", iconClassName)}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-semibold tracking-tight">{value}</p>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
    </div>
  );
};

export default DashboardStatCard;
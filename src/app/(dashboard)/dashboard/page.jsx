import DashboardHeader from "@/components/dashboard/dashboard-header";
import DashboardStats from "@/components/dashboard/dashboard-stats";
import DashboardRecentActivity from "@/components/dashboard/dashboard-recent-activity";
import DashboardSystemOverview from "@/components/dashboard/dashboard-system-overview";

const DashboardPage = () => {
  return (
<div className="space-y-6">
  <DashboardHeader />
  <DashboardStats />
  <DashboardSystemOverview />
  <DashboardRecentActivity />
</div>
  );
};

export default DashboardPage;
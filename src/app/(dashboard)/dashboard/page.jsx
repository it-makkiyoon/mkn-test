import DashboardHeader from "@/components/dashboard/dashboard-header";
import DashboardStats from "@/components/dashboard/dashboard-stats";

const DashboardPage = () => {
  return (
    <div className="space-y-6">
      <DashboardHeader />
      <DashboardStats />
    </div>
  );
};

export default DashboardPage;
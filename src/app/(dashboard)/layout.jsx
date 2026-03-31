import Sidebar from "@/components/layout/sidebar";
import TopNavbar from "@/components/layout/top-navbar";
import ProtectedRoute from "@/components/auth/protected-route";

export default function DashboardLayout({ children }) {
  return (
    <ProtectedRoute>
      <div className="flex h-screen overflow-hidden bg-muted/40">
        <Sidebar />

        <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <TopNavbar />

          <main className="flex-1 p-4 overflow-y-auto md:p-6">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}

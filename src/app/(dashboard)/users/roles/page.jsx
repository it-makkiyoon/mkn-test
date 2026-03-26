import UsersPageHeader from "@/components/users/users-page-header";
import RolesCards from "@/components/users/roles-cards";
import RolePermissionsList from "@/components/users/role-permissions-list";
import UsersTabs from "@/components/users/users-tabs";

const RolesPage = () => {
  return (
    <div className="space-y-6">
      <UsersPageHeader
        title="الأدوار والصلاحيات"
        description="عرض الأدوار المتاحة داخل النظام والصلاحيات المرتبطة بكل دور"
      />
      <UsersTabs />
      <RolesCards />
      <RolePermissionsList />
    </div>
  );
};

export default RolesPage;
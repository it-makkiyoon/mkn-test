import UsersPageShell from "@/components/users/users-page-shell";

const AdminUsersPage = () => {
  return (
    <UsersPageShell
      title="المشرفون"
      description="عرض وإدارة جميع حسابات المشرفين داخل النظام"
      filter="admins"
      searchPlaceholder="ابحث في المشرفين..."
    />
  );
};

export default AdminUsersPage;
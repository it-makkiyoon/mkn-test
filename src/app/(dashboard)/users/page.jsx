import UsersPageShell from "@/components/users/users-page-shell";

const UsersPage = () => {
  return (
    <UsersPageShell
      title="جميع المستخدمين"
      description="عرض وإدارة جميع المستخدمين المسجلين داخل النظام"
      filter="all"
      showStats
      searchPlaceholder="ابحث في جميع المستخدمين..."
    />
  );
};

export default UsersPage;
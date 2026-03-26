import UsersPageShell from "@/components/users/users-page-shell";

const EmployeesPage = () => {
  return (
    <UsersPageShell
      title="الموظفون"
      description="عرض وإدارة جميع الموظفين والمستخدمين العاديين داخل النظام"
      filter="employees"
      searchPlaceholder="ابحث في الموظفين..."
    />
  );
};

export default EmployeesPage;
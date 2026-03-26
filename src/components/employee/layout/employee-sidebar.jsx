import EmployeeSidebarContent from "./employee-sidebar-content";

export default function EmployeeSidebar() {
  return (
    <aside className="hidden w-80 shrink-0 border-l bg-background lg:flex lg:flex-col">
      <EmployeeSidebarContent />
    </aside>
  );
}
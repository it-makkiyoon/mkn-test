import EmployeeSidebarContent from "./employee-sidebar-content";

export default function EmployeeSidebar(props) {
  return (
    <aside className="hidden border-l w-80 shrink-0 bg-background lg:flex lg:flex-col">
      <EmployeeSidebarContent {...props} />
    </aside>
  );
}
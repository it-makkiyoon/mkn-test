import SidebarContent from "@/components/layout/sidebar-content";

export default function Sidebar() {
  return (
    <aside className="hidden w-64 border-l bg-background lg:block">
      <SidebarContent />
    </aside>
  );
}
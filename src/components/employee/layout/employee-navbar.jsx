import { useState } from "react";
import { Menu, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ModeToggle } from "@/components/mode-toggle";
import LoginDialog from "../auth/login-dialog";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import EmployeeSidebarContent from "./employee-sidebar-content";

export default function EmployeeNavbar({ recentChats = [] }) {
  const [authUser, setAuthUser] = useState(null);
    const handleLoginSuccess = (user) => {
    setAuthUser(user);
  };
  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-4 lg:px-6">
      {/* Right side in RTL */}
      <div className="flex items-center gap-2">
        {/* Mobile Sidebar Trigger */}
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="cursor-pointer rounded-xl lg:hidden"
            >
              <Menu />
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="w-80 p-0">
            <EmployeeSidebarContent />
          </SheetContent>
        </Sheet>

        <div>
<p className="text-sm font-semibold tracking-tight">مساعد الشركة الذكي</p>
<p className="text-[11px] text-muted-foreground">واجهة الموظفين</p>
        </div>
      </div>

      {/* Left side in RTL */}
      <div className="flex items-center gap-2">
        <ModeToggle />
{!authUser && <LoginDialog onLoginSuccess={handleLoginSuccess} />}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="cursor-pointer rounded-full outline-none ring-offset-background transition focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <Avatar className="h-9 w-9">
                <AvatarFallback>{authUser?.initials || "AY"}</AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-48 rounded-xl">
            <DropdownMenuItem className="cursor-pointer rounded-lg">
              <User className="ml-2" />
              <span>حسابي</span>
            </DropdownMenuItem>

            <DropdownMenuSeparator />

<DropdownMenuItem
  onClick={() => setAuthUser(null)}
  className="cursor-pointer"
>
  تسجيل الخروج
</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
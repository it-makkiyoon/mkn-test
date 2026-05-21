"use client";
import {
  Menu,
  Search,
  ChevronDown,
  User,
  Settings,
  LogOut,
  MessageSquare,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/contexts/auth-context";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import SidebarContent from "@/components/layout/sidebar-content";
import { ModeToggle } from "../mode-toggle";
import { useRouter } from "next/navigation";

export default function TopNavbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const displayName = user?.full_name || user?.name || "مستخدم";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const roleLabelMap = {
    super_admin: "مدير النظام",
    admin: "مشرف",
    employee: "موظف",
  };

  const roleLabel = roleLabelMap[user?.role] || "مستخدم";
  const handleLogout = async () => {
    await logout();
    router.replace("/");
  };

  const handleProfileClick = () => {
    router.push("/profile");
  };

  const handleSettingsClick = () => {
    router.push("/settings");
  };

  return (
    <header className="flex items-center justify-between h-16 px-4 border-b bg-background md:px-6">
      {/* Left Side */}
      <div className="flex items-center gap-3">
        {/* Mobile Menu Button */}
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>

          <SheetContent side="right" className="p-0 w-72">
            <SidebarContent />
          </SheetContent>
        </Sheet>

        {/* Search (Desktop) */}
        <div className="relative hidden md:block">
          <Search className="absolute w-4 h-4 -translate-y-1/2 pointer-events-none right-3 top-1/2 text-muted-foreground" />
          <Input
            placeholder="ابحث هنا..."
            className="w-[220px] pr-9 lg:w-[280px]"
          />
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-3">
        <ModeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 px-2">
              <Avatar className="w-8 h-8">
                <AvatarImage src="" alt="User" />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>

              <div className="hidden text-right md:block">
                <p className="text-sm font-medium leading-none">
                  {displayName}
                </p>
                <p className="text-xs text-muted-foreground">{roleLabel}</p>
              </div>

              <ChevronDown className="hidden w-4 h-4 text-muted-foreground md:block" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem
              onClick={handleProfileClick}
              className="gap-2 cursor-pointer"
            >
              <User className="w-4 h-4" />
              الملف الشخصي
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={handleSettingsClick}
              className="gap-2 cursor-pointer"
            >
              <Settings className="w-4 h-4" />
              الإعدادات
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => window.open("/", "_blank")}
              className="gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              عرض صفحة المحادثة
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={handleLogout}
              className="gap-2 text-destructive focus:text-destructive"
            >
              <LogOut className="w-4 h-4" />
              تسجيل الخروج
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

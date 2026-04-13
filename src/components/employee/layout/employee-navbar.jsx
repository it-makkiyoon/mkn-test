"use client";
import { useState } from "react";
import { Menu, User, LogOut, LayoutDashboard, Sun, Clock3, MapPin } from "lucide-react";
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
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";

export default function EmployeeNavbar({
  conversations = [],
  activeConversationId = null,
  onSelectConversation,
  onNewConversation,
  onTogglePinConversation,
  onDeleteConversation,
  isLoadingHistory = false,
  isBusy = false,
}) {
  const router = useRouter();
  const { user, isAuthenticated, isBootstrapping, abilities, logout } =
    useAuth();
  const hasDashboardAccess = abilities?.dashboard_access === true;
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  const handleGoToDashboard = () => {
    router.push("/dashboard");
  };

  const displayName = user?.full_name || user?.name || "مستخدم";
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    setIsLogoutDialogOpen(true);
  };

  return (
   <header className="mx-4 mt-4 flex h-16 items-center justify-between rounded-[500px] border border-border/10 bg-background px-5 shadow-lg lg:mx-6 lg:px-6">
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

          <SheetContent side="right" className="p-0 w-80">
            <EmployeeSidebarContent
              conversations={conversations}
              activeConversationId={activeConversationId}
              onSelectConversation={onSelectConversation}
              onNewConversation={onNewConversation}
              onTogglePinConversation={onTogglePinConversation}
              onDeleteConversation={onDeleteConversation}
              isLoadingHistory={isLoadingHistory}
              isBusy={isBusy}
            />
          </SheetContent>
        </Sheet>

<div className="hidden md:flex items-center gap-3 rounded-full  border-border/60  px-5 py-2.5">
  <div className="flex items-center gap-2 rounded-full px-3 py-1.5">
    <Sun className="w-8 h-8 text-amber-500 " strokeWidth={1.0}  />
    <span className="text-base font-bold tracking-tight">31°</span>
  </div>

  <div className="flex items-center gap-2 rounded-full px-3 py-1.5">
    <Clock3 className="w-8 h-8 text-emerald-600" strokeWidth={1.0}/>
    <span className="text-sm font-semibold text-foreground/80" >الفجر 4:58</span>
  </div>

  <div className="flex items-center gap-2 rounded-full px-3 py-1.5">
    <MapPin className="w-8 h-8 text-sky-600" strokeWidth={1.0} />
    <span className="text-sm font-semibold text-foreground/80">جدة</span>
  </div>
</div>
      </div>

      {/* Left side in RTL */}
      <div className="flex items-center gap-5">
        <ModeToggle />
        {!isBootstrapping && !isAuthenticated && <LoginDialog />}
        {!isBootstrapping && isAuthenticated && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="transition rounded-full outline-none cursor-pointer ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <Avatar className="h-9 w-9">
                  <AvatarFallback>{initials}</AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48 rounded-xl">
              <DropdownMenuItem className="rounded-lg cursor-default focus:bg-transparent focus:text-foreground">
                <User className="ml-2" />
                <span>{displayName}</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              {hasDashboardAccess && (
                <DropdownMenuItem
                  onClick={handleGoToDashboard}
                  className="cursor-pointer"
                >
                  <LayoutDashboard className="ml-2" />
                  <span>لوحة التحكم</span>
                </DropdownMenuItem>
              )}

              <DropdownMenuItem
                onClick={handleLogout}
                className="cursor-pointer"
              >
                <LogOut className="ml-2" />
                <span>تسجيل الخروج</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      <Dialog open={isLogoutDialogOpen} onOpenChange={setIsLogoutDialogOpen}>
        <DialogContent className="max-w-sm text-right rounded-3xl">
          <DialogHeader className="text-right">
            <DialogTitle>تم تسجيل الخروج</DialogTitle>
            <DialogDescription>
              تم تسجيل الخروج بنجاح من حسابك.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="sm:justify-start">
            <Button
              onClick={() => setIsLogoutDialogOpen(false)}
              className="cursor-pointer rounded-xl"
            >
              حسنًا
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}

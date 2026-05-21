"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import TemperatureChip from "@/components/shared/temperature-chip";
import PrayerTimeChip from "@/components/shared/prayer-time-chip";

import Image from "next/image";
import {
  Menu,
  User,
  LogOut,
  LayoutDashboard,
  Clock3,
  MapPin,
  Thermometer,
  Landmark,
} from "lucide-react";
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
  const { user, isAuthenticated, isBootstrapping, abilities, logout } =
    useAuth();
  const hasDashboardAccess = abilities?.dashboard_access === true;
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  const [saudiTime, setSaudiTime] = useState("");
  const [saudiDate, setSaudiDate] = useState("");
  const [saudiPeriod, setSaudiPeriod] = useState("");

  useEffect(() => {
    const updateSaudiDateTime = () => {
      const now = new Date();

      const timeParts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Riyadh",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).formatToParts(now);

      const dateText = new Intl.DateTimeFormat("ar-SA", {
        timeZone: "Asia/Riyadh",
        year: "numeric",
        month: "short",
        day: "numeric",
        weekday: "short",
      }).format(now);

      const hour = timeParts.find((p) => p.type === "hour")?.value || "12";
      const minute = timeParts.find((p) => p.type === "minute")?.value || "00";
      const dayPeriod =
        timeParts.find((p) => p.type === "dayPeriod")?.value || "AM";

      setSaudiTime(`${hour}:${minute}`);
      setSaudiDate(dateText);
      setSaudiPeriod(dayPeriod.toUpperCase() === "AM" ? "صباحًا" : "مساءً");
    };

    updateSaudiDateTime();
    const interval = setInterval(updateSaudiDateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleGoToDashboard = () => {
    window.open("/dashboard", "_blank", "noopener,noreferrer");
  };

  const displayName = user?.full_name || user?.name || "مستخدم";
  const shortDisplayName = displayName.split(" ").filter(Boolean).slice(0, 2).join(" ");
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
    <header className="mx-4 mt-4 flex h-16 items-center justify-between rounded-[500px] border border-border/70 bg-background px-5 shadow-lg lg:mx-6 lg:px-6">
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
          <TemperatureChip
            defaultLatitude={21.389082}
            defaultLongitude={39.85791}
            fallbackCityLabel="مكة"
            defaultIconSrc="/images/icons/hot-temperature_4850450.png"
            showCity={true}
            showLabel={false}
          />

          <PrayerTimeChip
            defaultLatitude={21.389082}
            defaultLongitude={39.85791}
            iconSrc="/images/icons/mosque.png"
            iconSize={30}
          />

          <div className="flex items-center gap-2 rounded-full px-3 py-1.5">
            <Image
              src="/images/icons/date.png"
              alt="درجة الحرارة"
              width={30}
              height={30}
              className="object-contain"
            />
            <div className="flex items-center gap-2 text-base font-light tracking-tight text-foreground/90">
              <div dir="ltr" className="flex items-center tabular-nums">
                <span>{saudiTime.slice(0, 2)}</span>

                <motion.span
                  animate={{ opacity: [1, 0.35, 1] }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="mx-0.5"
                >
                  :
                </motion.span>

                <span>{saudiTime.slice(3, 5)}</span>

                <span className="text-sm font-light ms-2 text-foreground/70">
                  {saudiPeriod}
                </span>
              </div>

              <span className="text-sm font-light text-foreground/70">
                {saudiDate}
              </span>
            </div>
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
                <span>{shortDisplayName}</span>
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

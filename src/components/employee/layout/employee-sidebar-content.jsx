"use client";

import { useState } from "react";
import {
  Bot,
  MessageSquarePlus,
  FolderPlus,
  MessageSquare,
  MoreHorizontal,
  Pin,
  Trash2,
  FolderInput,
  ChevronLeft,
  ChevronDown,
  Folder,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";

export default function EmployeeSidebarContent() {
  const [openGroups, setOpenGroups] = useState({
    hr: true,
    projects: false,
    clients: false,
  });

  const groups = [
    {
      id: "hr",
      name: "الموارد البشرية",
      chats: [
        { id: 101, title: "صياغة تعميم داخلي للموظفين" },
        { id: 102, title: "تحسين سياسة الحضور والانصراف" },
      ],
    },
    {
      id: "projects",
      name: "المشاريع",
      chats: [
        { id: 201, title: "مراجعة خطة تنفيذ مشروع سكني" },
        { id: 202, title: "تلخيص محضر اجتماع المشروع الأسبوعي" },
      ],
    },
    {
      id: "clients",
      name: "العملاء",
      chats: [{ id: 301, title: "إعداد رد رسمي على شكوى عميل" }],
    },
  ];

  const pinnedChats = [
    { id: 1, title: "تحليل بيانات المبيعات", active: true, pinned: true },
    { id: 2, title: "تلخيص تقرير المشروع", pinned: true },
  ];

  const otherChats = [
    { id: 3, title: "مراجعة البريد الرسمي" },
    { id: 4, title: "اقتراح أفكار تطوير" },
    { id: 5, title: "تحسين تجربة العملاء" },
  ];

  const availableGroups = groups;

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const ChatActionsMenu = ({ chatId }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 cursor-pointer rounded-lg opacity-0 transition-opacity group-hover:opacity-100 data-[state=open]:opacity-100"
        >
          <MoreHorizontal />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-48 rounded-xl">
        <DropdownMenuItem className="cursor-pointer rounded-lg">
          <Pin className="ml-2" />
          <span>تثبيت</span>
        </DropdownMenuItem>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger className="cursor-pointer rounded-lg">
            <FolderInput className="ml-2" />
            <span className="flex-1">نقل</span>
            <ChevronLeft className="h-4 w-4" />
          </DropdownMenuSubTrigger>

          <DropdownMenuSubContent className="w-44 rounded-xl">
            {availableGroups.map((targetGroup) => (
              <DropdownMenuItem
                key={`${chatId}-${targetGroup.id}`}
                className="cursor-pointer rounded-lg"
              >
                {targetGroup.name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator />

        <DropdownMenuItem className="cursor-pointer rounded-lg text-destructive focus:text-destructive">
          <Trash2 className="ml-2" />
          <span>حذف</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const ChatRow = ({ chat, showPin = false }) => (
    <div
      className={`group flex items-center gap-2 rounded-xl px-2 py-1 transition-colors ${
        chat.active ? "bg-muted/80" : "hover:bg-muted/70"
      }`}
    >
      <button
        className={`flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-right text-sm transition-colors active:scale-[0.99] ${
          chat.active
            ? "font-medium text-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <MessageSquare className="h-4 w-4 shrink-0" />

        <span className="line-clamp-1 flex-1">{chat.title}</span>

        {showPin && (
          <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
            <Pin className="h-3.5 w-3.5 fill-current" />
          </div>
        )}
      </button>

      <ChatActionsMenu chatId={chat.id} />
    </div>
  );

  const SectionHeader = ({ title, icon = null }) => (
    <div className="mb-2 flex items-center gap-2 px-3">
      {icon && <div className="text-muted-foreground">{icon}</div>}
      <span className="text-xs font-semibold tracking-wide text-muted-foreground">
        {title}
      </span>
    </div>
  );

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Brand Header */}
      <div className="flex h-16 items-center gap-3 border-b px-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Bot />
        </div>

        <div className="min-w-0">
<p className="truncate text-sm font-semibold tracking-tight">Makkiyoon AI</p>
<p className="truncate text-[11px] text-muted-foreground">واجهة الموظفين</p>
        </div>
      </div>

      {/* Sidebar Body */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        {/* Top Actions */}
        <div className="space-y-1">
          <button className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-right text-sm font-medium text-foreground transition-colors hover:bg-muted active:scale-[0.99]">
            <MessageSquarePlus className="h-7 w-7 shrink-0" strokeWidth={1.0} />
            <span className="flex-1">محادثة جديدة</span>
          </button>

          <button className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-right text-sm font-medium text-foreground transition-colors hover:bg-muted active:scale-[0.99]">
            <FolderPlus className="h-7 w-7 shrink-0" strokeWidth={1.0}/>
            <span className="flex-1">إنشاء مجموعة</span>
          </button>
        </div>

        {/* History Section */}
        <div className="mt-6">
          <SectionHeader title="المحادثات السابقة" />

          {/* Groups */}
          <div className="space-y-2">
            {groups.map((group) => {
              const isOpen = openGroups[group.id];

              return (
                <div key={group.id} className="rounded-2xl border border-transparent">
                  <button
                    onClick={() => toggleGroup(group.id)}
                    className=" flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 
                    text-right text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {isOpen ? (
                      <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={1.0} />
                    ) : (
                      <ChevronLeft className="h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={1.0} />
                    )}

                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Folder className="h-5 w-5" strokeWidth={1.0} />
                    </div>

                    <span className="flex-1">{group.name}</span>

                    <Badge
                      variant="secondary"
                      className="rounded-md px-2 py-0 text-[10px]"
                    >
                      {group.chats.length}
                    </Badge>
                  </button>

                  {isOpen && (
                    <div className="mt-1 space-y-1 pr-3">
                      {group.chats.map((chat) => (
                        <ChatRow key={chat.id} chat={chat} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Pinned Chats */}
          {pinnedChats.length > 0 && (
            <div className="mt-6">
              <SectionHeader
                title="المحادثات المثبتة"
                icon={<Pin className="h-3.5 w-3.5" />}
              />

              <div className="space-y-1">
                {pinnedChats.map((chat) => (
                  <ChatRow key={chat.id} chat={chat} showPin />
                ))}
              </div>
            </div>
          )}

          {/* Other Chats */}
          {otherChats.length > 0 && (
            <div className="mt-6">
              <SectionHeader title="بقية المحادثات" />

              <div className="space-y-1">
                {otherChats.map((chat) => (
                  <ChatRow key={chat.id} chat={chat} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
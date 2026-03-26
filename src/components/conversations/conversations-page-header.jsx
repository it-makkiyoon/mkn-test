"use client";

import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ConversationsPageHeader({ title, description }) {
  return (
    <section className="rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-muted-foreground" />
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          </div>

          <p className="text-sm text-muted-foreground">{description}</p>
        </div>

        <Button className="gap-2" disabled>
          <MessageSquare className="h-4 w-4" />
          محادثة جديدة
        </Button>
      </div>
    </section>
  );
}
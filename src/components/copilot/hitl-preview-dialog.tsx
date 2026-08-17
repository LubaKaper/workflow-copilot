"use client";

import * as React from "react";
import { Check, Clock, RotateCcw, TriangleAlert } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { HitlPreview } from "@/data/previews";

type ItemStatus = "pending" | "approved" | "changes";

const STATUS_META: Record<
  ItemStatus,
  { label: string; icon: React.ComponentType<{ className?: string }>; className: string }
> = {
  pending: { label: "Pending", icon: Clock, className: "text-muted-foreground" },
  approved: { label: "Approved", icon: Check, className: "text-success" },
  changes: { label: "Changes requested", icon: RotateCcw, className: "text-route-human" },
};

export function HitlPreviewDialog({
  preview,
  trigger,
}: {
  preview: HitlPreview;
  trigger: React.ReactNode;
}) {
  const [statuses, setStatuses] = React.useState<Record<string, ItemStatus>>(
    () => Object.fromEntries(preview.items.map((i) => [i.id, "pending" as ItemStatus]))
  );
  const [selectedId, setSelectedId] = React.useState(preview.items[0]?.id);

  const selected = preview.items.find((i) => i.id === selectedId) ?? preview.items[0];
  const pendingCount = Object.values(statuses).filter((s) => s === "pending").length;

  function setStatus(id: string, status: ItemStatus) {
    setStatuses((prev) => ({ ...prev, [id]: status }));
  }

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-3xl">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <DialogTitle>{preview.title}</DialogTitle>
            <Badge variant="secondary" className="font-normal">
              {pendingCount} of {preview.items.length} pending
            </Badge>
          </div>
          <DialogDescription>{preview.description}</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 overflow-hidden rounded-lg border border-border/70 sm:grid-cols-[220px_1fr]">
          <ScrollArea className="h-32 border-b border-border/70 bg-muted/40 sm:h-[380px] sm:border-r sm:border-b-0">
            <div className="flex flex-col gap-0.5 p-1.5">
              {preview.items.map((item) => {
                const status = statuses[item.id];
                const meta = STATUS_META[status];
                const Icon = meta.icon;
                const isSelected = item.id === selected?.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={cn(
                      "flex flex-col gap-1 rounded-md px-2.5 py-2 text-left text-xs transition-colors",
                      isSelected ? "bg-card shadow-sm" : "hover:bg-card/60"
                    )}
                  >
                    <span className="line-clamp-2 font-medium text-foreground">
                      {item.title}
                    </span>
                    <span className={cn("inline-flex items-center gap-1", meta.className)}>
                      <Icon className="size-3" />
                      {meta.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </ScrollArea>

          <div className="flex h-[300px] flex-col overflow-hidden sm:h-[380px]">
            {selected && (
              <>
                <ScrollArea className="flex-1">
                  <div className="space-y-4 p-4">
                    <div>
                      <h4 className="text-sm font-semibold text-foreground">
                        {selected.title}
                      </h4>
                      <p className="mt-0.5 text-xs text-muted-foreground">{selected.meta}</p>
                    </div>

                    {selected.flags && selected.flags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {selected.flags.map((flag) => (
                          <span
                            key={flag}
                            className="inline-flex items-center gap-1 rounded-md bg-route-human-bg px-2 py-0.5 text-[11px] font-medium text-route-human"
                          >
                            <TriangleAlert className="size-3" />
                            {flag}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="rounded-md border border-border/70 bg-muted/40 p-3">
                      <div className="mb-1.5 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                        AI output
                      </div>
                      <p className="text-sm leading-relaxed text-foreground">
                        {selected.aiOutput}
                      </p>
                    </div>

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {selected.aiNote}
                    </p>
                  </div>
                </ScrollArea>

                <div className="flex items-center justify-end gap-2 border-t border-border/70 p-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setStatus(selected.id, "changes")}
                  >
                    <RotateCcw className="size-3.5" />
                    Request changes
                  </Button>
                  <Button size="sm" onClick={() => setStatus(selected.id, "approved")}>
                    <Check className="size-3.5" />
                    Approve
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

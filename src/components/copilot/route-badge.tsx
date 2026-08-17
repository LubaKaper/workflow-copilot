import { Cog, Cpu, UserCheck, CircleDashed, HelpCircle } from "lucide-react";
import { RouteType, ROUTE_META } from "@/lib/types";
import { cn } from "@/lib/utils";

const ROUTE_STYLES: Record<
  RouteType,
  { icon: React.ComponentType<{ className?: string }>; text: string; bg: string }
> = {
  deterministic: { icon: Cog, text: "text-route-deterministic", bg: "bg-route-deterministic-bg" },
  ai: { icon: Cpu, text: "text-route-ai", bg: "bg-route-ai-bg" },
  human: { icon: UserCheck, text: "text-route-human", bg: "bg-route-human-bg" },
  unchanged: { icon: CircleDashed, text: "text-route-unchanged", bg: "bg-route-unchanged-bg" },
  unclear: { icon: HelpCircle, text: "text-route-unclear", bg: "bg-route-unclear-bg" },
};

export function RouteBadge({
  route,
  className,
}: {
  route: RouteType;
  className?: string;
}) {
  const style = ROUTE_STYLES[route];
  const Icon = style.icon;
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium",
        style.bg,
        style.text,
        className
      )}
    >
      <Icon className="size-3.5" />
      {ROUTE_META[route].label}
    </span>
  );
}

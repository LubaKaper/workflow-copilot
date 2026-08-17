import { AssessmentStatus } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<AssessmentStatus, string> = {
  Recommended: "bg-route-deterministic-bg text-route-deterministic border-transparent",
  "Needs discussion": "bg-route-human-bg text-route-human border-transparent",
  "AI not recommended": "bg-route-unchanged-bg text-route-unchanged border-transparent",
  Draft: "bg-accent text-accent-foreground border-transparent",
};

export function StatusBadge({
  status,
  className,
}: {
  status: AssessmentStatus;
  className?: string;
}) {
  return (
    <Badge className={cn(STATUS_STYLES[status], className)}>{status}</Badge>
  );
}

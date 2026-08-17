import { Eye } from "lucide-react";
import { StepRecommendation } from "@/lib/types";
import { RouteBadge } from "@/components/copilot/route-badge";
import { Button } from "@/components/ui/button";
import { HitlPreviewDialog } from "@/components/copilot/hitl-preview-dialog";
import { HitlPreview } from "@/data/previews";
import { cn } from "@/lib/utils";

export function StepCard({
  index,
  step,
  preview,
}: {
  index: number;
  step: StepRecommendation;
  preview?: HitlPreview;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border bg-card p-4",
        step.needsClarification
          ? "border-route-unclear/40 bg-route-unclear-bg/25"
          : "border-border/70"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-medium text-muted-foreground">
            {index + 1}
          </div>
          <div>
            <h4 className="text-sm font-medium text-foreground">{step.name}</h4>
            <p className="mt-0.5 text-xs text-muted-foreground">{step.current}</p>
          </div>
        </div>
        <RouteBadge route={step.route} className="shrink-0" />
      </div>

      <p className="mt-3 pl-8 text-sm leading-relaxed text-foreground/80">
        {step.reasoning}
      </p>

      {step.hasPreview && preview && (
        <div className="mt-3 pl-8">
          <HitlPreviewDialog
            preview={preview}
            trigger={
              <Button variant="outline" size="sm">
                <Eye className="size-3.5" />
                Preview the interface for this step
              </Button>
            }
          />
        </div>
      )}
    </div>
  );
}

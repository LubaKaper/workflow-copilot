import { cn } from "@/lib/utils";

export function StatTile({
  label,
  value,
  detail,
  className,
}: {
  label: string;
  value: string;
  detail?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border/70 bg-card p-4",
        className
      )}
    >
      <div className="text-xs font-medium text-muted-foreground">{label}</div>
      <div className="mt-1.5 text-lg font-semibold tracking-tight text-foreground tabular-nums">
        {value}
      </div>
      {detail && (
        <div className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {detail}
        </div>
      )}
    </div>
  );
}

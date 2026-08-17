"use client";

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";

import { useAssessments } from "@/lib/store";
import { PageHeader } from "@/components/copilot/page-header";
import { StatusBadge } from "@/components/copilot/status-badge";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const { assessments, hydrated } = useAssessments();

  const counts = {
    total: assessments.length,
    recommended: assessments.filter((a) => a.status === "Recommended").length,
    notRecommended: assessments.filter((a) => a.status === "AI not recommended").length,
    drafts: assessments.filter((a) => a.status === "Draft").length,
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <PageHeader
        eyebrow="CookUnity · Internal"
        title="Workflow assessments"
        description="Every workflow evaluated so far — what's worth automating, what should stay human, and why. Start a new assessment right after a stakeholder interview, while the details are still fresh."
        action={
          <Button asChild>
            <Link href="/new">
              <Plus className="size-4" />
              New assessment
            </Link>
          </Button>
        }
      />

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile label="Total" value={counts.total} />
        <StatTile label="Recommended" value={counts.recommended} accent="text-route-deterministic" />
        <StatTile label="AI not recommended" value={counts.notRecommended} accent="text-route-unchanged" />
        <StatTile label="Drafts" value={counts.drafts} accent="text-accent-foreground" />
      </div>

      <div className="mt-8">
        {!hydrated ? (
          <div className="divide-y divide-border/70 rounded-lg border border-border/70 bg-card">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-4">
                <div className="h-4 w-48 animate-pulse rounded bg-muted" />
                <div className="h-4 w-20 animate-pulse rounded bg-muted" />
                <div className="ml-auto h-4 w-24 animate-pulse rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : assessments.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border py-16 text-center">
            <p className="text-sm font-medium text-foreground">No assessments yet</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Run your first workflow assessment right after a stakeholder interview.
            </p>
            <Button asChild className="mt-4">
              <Link href="/new">
                <Plus className="size-4" />
                New assessment
              </Link>
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-border/70 rounded-lg border border-border/70 bg-card">
            {assessments.map((a) => (
              <Link
                key={a.id}
                href={`/assessments/${a.slug}`}
                className="group flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-4 transition-colors hover:bg-accent/40 sm:flex-nowrap"
              >
                <div className="min-w-0 flex-1 basis-full sm:basis-auto">
                  <div className="flex items-center gap-2">
                    <span className="min-w-0 truncate text-sm font-medium text-foreground">
                      {a.title}
                    </span>
                    {a.version > 1 && (
                      <Badge variant="outline" className="font-normal text-muted-foreground">
                        v{a.version}
                      </Badge>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span>{a.team}</span>
                    <span aria-hidden>·</span>
                    <span>{a.headlineRoute}</span>
                    <span aria-hidden>·</span>
                    <span>{a.currentEffort}</span>
                  </div>
                </div>
                <StatusBadge status={a.status} className="shrink-0" />
                <ArrowRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-card px-4 py-3">
      <div className="text-xs font-medium text-muted-foreground">{label}</div>
      <div className={`mt-1 text-2xl font-semibold tabular-nums ${accent ?? "text-foreground"}`}>
        {value}
      </div>
    </div>
  );
}

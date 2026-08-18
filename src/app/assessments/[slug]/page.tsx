"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Info,
  ShieldAlert,
  History,
} from "lucide-react";

import { useAssessments } from "@/lib/store";
import { getPreview } from "@/data/previews";
import { StatusBadge } from "@/components/copilot/status-badge";
import { StepCard } from "@/components/copilot/step-card";
import { StatTile } from "@/components/copilot/stat-tile";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const SECTIONS = [
  { id: "summary", label: "Summary" },
  { id: "bottlenecks", label: "Bottlenecks" },
  { id: "steps", label: "Step-by-step" },
  { id: "business-case", label: "Business case" },
  { id: "risk", label: "Risk & governance" },
  { id: "architecture", label: "Architecture" },
  { id: "mvp", label: "Suggested MVP" },
  { id: "assumptions", label: "Open questions" },
];

export default function AssessmentDetailPage() {
  const params = useParams<{ slug: string }>();
  const { getBySlug, hydrated } = useAssessments();
  const assessment = getBySlug(params.slug);

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-10">
        <div className="h-6 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-4 h-8 w-96 animate-pulse rounded bg-muted" />
        <div className="mt-8 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center px-6 py-24 text-center">
        <p className="text-sm font-medium text-foreground">Assessment not found</p>
        <p className="mt-1 text-sm text-muted-foreground">
          It may have been created in a different browser session. Mocked data lives in this
          browser only.
        </p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-3.5" />
          Back to assessments
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        Assessments
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {assessment.title}
            </h1>
            <StatusBadge status={assessment.status} />
            <Badge variant="outline" className="font-normal text-muted-foreground">
              v{assessment.version}
            </Badge>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span>{assessment.team}</span>
            <span aria-hidden>·</span>
            <span>Stakeholder: {assessment.stakeholder}</span>
            <span aria-hidden>·</span>
            <span>Assessed by {assessment.submittedBy}</span>
            <span aria-hidden>·</span>
            <span>{assessment.createdAt}</span>
          </div>
        </div>
      </div>

      {assessment.isDraft && (
        <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-accent bg-accent/50 px-4 py-3">
          <Info className="mt-0.5 size-4 shrink-0 text-accent-foreground" />
          <p className="text-sm leading-relaxed text-accent-foreground">
            This is a draft generated instantly from your input using simple keyword
            heuristics, not a model call. Confidence is intentionally marked{" "}
            <span className="font-medium">Low</span>. Treat every recommendation below as a
            starting point for a conversation with the stakeholder, not a final answer.
          </p>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_260px]">
        <div className="space-y-10">
          <Section id="summary" title="Workflow summary">
            <p className="text-sm leading-relaxed text-foreground/90">{assessment.summary}</p>
          </Section>

          <Section id="bottlenecks" title="Bottlenecks">
            <div className="space-y-3">
              {assessment.bottlenecks.map((b, i) => (
                <div key={i} className="flex gap-3">
                  <div className="mt-1.5 size-1.5 shrink-0 rounded-full bg-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium text-foreground">{b.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                      {b.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section
            id="steps"
            title="Step-by-step recommendations"
            description={
              assessment.steps.some((s) => s.needsClarification)
                ? "Every step gets one of four routes: deterministic automation, AI / LLM, human review, or leave unchanged. Steps the heuristic couldn't route confidently are marked for clarification instead of guessed at."
                : "Every step gets one of four routes: deterministic automation, AI / LLM, human review, or leave unchanged."
            }
          >
            <div className="space-y-3">
              {assessment.steps.map((step, i) => (
                <StepCard
                  key={step.id}
                  index={i}
                  step={step}
                  preview={getPreview(assessment.slug, step.id)}
                />
              ))}
            </div>
          </Section>

          <Section id="business-case" title="Business case">
            <div className="grid grid-cols-2 gap-3">
              <StatTile label="Current effort" value={assessment.businessCase.currentEffort} />
              <StatTile
                label="Implementation effort"
                value={assessment.businessCase.implementationEffort}
              />
            </div>
            <div className="mt-4 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
              <RiskField label="Estimated savings" value={assessment.businessCase.estimatedSavings} />
              <RiskField label="Expected ROI" value={assessment.businessCase.expectedRoi} />
              <RiskField
                label={`Confidence level: ${assessment.businessCase.confidenceLevel}`}
                value={assessment.businessCase.confidenceBasis}
              />
            </div>
          </Section>

          <Section id="risk" title="Risk & governance">
            <div className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
              <RiskField label="Security" value={assessment.risks.security} />
              <RiskField label="PII considerations" value={assessment.risks.pii} />
              <RiskField label="Human approval" value={assessment.risks.humanApproval} />
              <RiskField label="Monitoring" value={assessment.risks.monitoring} />
              <RiskField label="Regression testing" value={assessment.risks.regressionTesting} />
              <RiskField label="Model evaluation" value={assessment.risks.modelEval} />
            </div>
            <div className="mt-4">
              <div className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                <ShieldAlert className="size-3.5" />
                Failure modes
              </div>
              <ul className="mt-2 space-y-1.5">
                {assessment.risks.failureModes.map((f, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-relaxed text-foreground/90">
                    <span className="text-muted-foreground">&bull;</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </Section>

          <Section id="architecture" title="Suggested architecture">
            <div className="space-y-2">
              {assessment.architecture.map((c, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 rounded-lg border border-border/70 bg-card p-3"
                >
                  <Badge variant="outline" className="mt-0.5 shrink-0 font-normal text-muted-foreground">
                    {c.kind}
                  </Badge>
                  <div>
                    <p className="text-sm font-medium text-foreground">{c.name}</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">{c.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section id="mvp" title="Suggested MVP roadmap">
            <div className="space-y-0">
              {assessment.mvp.map((phase, i) => (
                <div key={i} className="relative flex gap-4 pb-6 last:pb-0">
                  <div className="flex flex-col items-center">
                    <div className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-primary bg-card text-[11px] font-semibold text-primary">
                      {i + 1}
                    </div>
                    {i < assessment.mvp.length - 1 && (
                      <div className="w-px flex-1 bg-border" />
                    )}
                  </div>
                  <div className="pb-2">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      {phase.phase}
                    </p>
                    <p className="mt-0.5 text-sm font-medium text-foreground">{phase.title}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                      {phase.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section id="assumptions" title="Assumptions & open questions">
            <ul className="space-y-1.5">
              {assessment.assumptions.map((a, i) => (
                <li key={i} className="flex gap-2 text-sm leading-relaxed text-foreground/90">
                  <span className="text-muted-foreground">?</span>
                  {a}
                </li>
              ))}
            </ul>
          </Section>

          <Separator />

          <div>
            <div className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              <History className="size-3.5" />
              Version history
            </div>
            <div className="mt-3 space-y-2">
              {[...assessment.versions].reverse().map((v) => (
                <div key={v.version} className="flex gap-3 text-sm">
                  <span className="w-14 shrink-0 font-medium text-foreground">v{v.version}</span>
                  <span className="w-24 shrink-0 text-muted-foreground">{v.date}</span>
                  <span className="text-muted-foreground">{v.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-10 space-y-6">
            <div className="rounded-lg border border-border/70 bg-card p-4">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                At a glance
              </p>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Route mix</dt>
                  <dd className="text-right font-medium text-foreground">
                    {assessment.headlineRoute}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Effort</dt>
                  <dd className="text-right font-medium text-foreground">
                    {assessment.currentEffort}
                  </dd>
                </div>
                {assessment.volume && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Volume</dt>
                    <dd className="text-right font-medium text-foreground">{assessment.volume}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Confidence</dt>
                  <dd className="text-right font-medium text-foreground">
                    {assessment.businessCase.confidenceLevel}
                  </dd>
                </div>
              </dl>
              {assessment.painPoints.length > 0 && (
                <>
                  <Separator className="my-3" />
                  <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    Reported pain points
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {assessment.painPoints.map((p, i) => (
                      <Badge key={i} variant="secondary" className="font-normal">
                        {p}
                      </Badge>
                    ))}
                  </div>
                </>
              )}
            </div>

            <nav className="space-y-1">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="block rounded-md px-2 py-1 text-sm text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
                >
                  {s.label}
                </a>
              ))}
            </nav>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-10">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      {description && (
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      )}
      <div className="mt-3">{children}</div>
    </section>
  );
}

function RiskField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 text-sm leading-relaxed text-foreground/90">{value}</p>
    </div>
  );
}

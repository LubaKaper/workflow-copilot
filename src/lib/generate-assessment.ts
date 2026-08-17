import {
  Assessment,
  ArchitectureComponent,
  RouteType,
  StepRecommendation,
} from "@/lib/types";
import { classifyStep } from "@/lib/classify-step";

export interface NewAssessmentInput {
  title: string;
  team: string;
  stakeholder: string;
  currentEffortHours: number;
  volume: string;
  steps: string[];
  painPoints: string[];
  /** Injected so generation stays pure/testable. Defaults to today. */
  today?: string;
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "workflow"
  );
}

export type RouteCounts = Record<RouteType, number>;

export function countRoutes(steps: StepRecommendation[]): RouteCounts {
  const counts: RouteCounts = {
    deterministic: 0,
    ai: 0,
    human: 0,
    unchanged: 0,
    unclear: 0,
  };
  for (const step of steps) counts[step.route] += 1;
  return counts;
}

export function buildHeadline(counts: RouteCounts): string {
  const parts: string[] = [];
  if (counts.deterministic) parts.push(`${counts.deterministic} deterministic`);
  if (counts.ai) parts.push(`${counts.ai} AI-assisted`);
  if (counts.human) parts.push(`${counts.human} human review`);
  if (counts.unchanged) parts.push(`${counts.unchanged} unchanged`);
  if (counts.unclear) parts.push(`${counts.unclear} needs clarification`);
  return parts.join(" · ") || "No steps to classify";
}

/**
 * Directional savings estimate.
 *
 * Deliberately conservative: steps the classifier could not confidently route
 * contribute ZERO estimated savings. Counting an ambiguous step toward ROI
 * would be exactly the kind of flattering-but-unfounded number this tool is
 * supposed to argue against.
 */
export function estimateSavingsFraction(counts: RouteCounts, totalSteps: number): number {
  if (totalSteps <= 0) return 0;
  const raw = (counts.deterministic * 0.18 + counts.ai * 0.22) / totalSteps;
  return Math.min(0.6, raw);
}

export function generateAssessment(input: NewAssessmentInput): Assessment {
  const today = input.today ?? new Date().toISOString().slice(0, 10);

  const steps: StepRecommendation[] = input.steps
    .filter((s) => s.trim().length > 0)
    .map((description, i) => {
      const trimmed = description.trim();
      const result = classifyStep(trimmed);
      return {
        id: `step-${i}`,
        name: trimmed,
        current: trimmed,
        route: result.route,
        reasoning: result.reasoning,
        needsClarification: result.needsClarification,
      };
    });

  const counts = countRoutes(steps);
  const savingsFraction = estimateSavingsFraction(counts, steps.length);
  const estimatedHours = input.currentEffortHours * savingsFraction;
  const unresolved = counts.unclear;

  const implementationEffort =
    steps.length >= 8 || counts.ai >= 3
      ? "Large"
      : counts.deterministic + counts.ai >= 2
      ? "Medium"
      : "Small";

  const architecture: ArchitectureComponent[] = [];
  if (counts.deterministic > 0) {
    architecture.push({
      name: "Rule-based automation",
      kind: "Service",
      description: `Covers the ${counts.deterministic} step(s) flagged deterministic above — likely scripts and API integrations, not a model.`,
    });
  }
  if (counts.ai > 0) {
    architecture.push({
      name: "LLM-assisted step(s)",
      kind: "Model",
      description: `Covers the ${counts.ai} step(s) flagged AI above — each needs a human review point before anything leaves the system.`,
    });
  }
  if (counts.human > 0) {
    architecture.push({
      name: "Human review queue",
      kind: "Human touchpoint",
      description: `Covers the ${counts.human} step(s) that should stay with a person.`,
    });
  }
  architecture.push({
    name: "Not yet designed",
    kind: "—",
    description:
      "Deliberately incomplete. Architecture should follow a validated set of step recommendations, not precede it.",
  });

  const summary =
    `Draft assessment generated from a short description of "${input.title || "this workflow"}". ` +
    (unresolved > 0
      ? `${unresolved} of ${steps.length} step(s) could not be classified confidently and are marked "needs clarification" rather than routed — those are the first things to resolve with the stakeholder. `
      : "") +
    "This is a heuristic first pass meant to structure a conversation, not replace one. Every recommendation below is provisional until it's checked against how the process actually behaves in practice.";

  const assumptions = [
    "Every step classification above is a first pass — confirm each one with the stakeholder before treating it as final.",
    ...steps
      .filter((s) => s.needsClarification)
      .map(
        (s) => `Resolve before routing: "${s.name}" — the description is ambiguous about what actually happens and who does it.`
      ),
    ...input.painPoints.map(
      (p) => `Investigate further: "${p}" — get a concrete recent example, not just a description.`
    ),
  ];

  return {
    id: `draft-${today}-${slugify(input.title)}`,
    slug: `${slugify(input.title)}-${Math.random().toString(36).slice(2, 8)}`,
    title: input.title || "Untitled workflow",
    team: input.team || "Unassigned",
    stakeholder: input.stakeholder || "Not specified",
    submittedBy: "You",
    createdAt: today,
    version: 1,
    status: "Draft",
    headlineRoute: buildHeadline(counts),
    currentEffort: `${input.currentEffortHours || 0} hrs / instance`,
    volume: input.volume || undefined,
    painPoints: input.painPoints,
    summary,
    bottlenecks: input.painPoints.length
      ? input.painPoints.map((p) => ({
          title: p,
          description:
            "Reported directly by the stakeholder — not yet independently verified against the step-by-step breakdown.",
        }))
      : [
          {
            title: "No pain points captured",
            description:
              "Add pain points on the intake form to get a sharper bottleneck read.",
          },
        ],
    steps,
    businessCase: {
      currentEffort: `${input.currentEffortHours || 0} hrs / instance`,
      estimatedSavings: steps.length
        ? `≈${estimatedHours.toFixed(1)} hrs / instance (≈${Math.round(savingsFraction * 100)}%)` +
          (unresolved > 0
            ? ` — excludes the ${unresolved} unresolved step(s) entirely, so the real figure could move in either direction. Directional only; refine with real timing data before sharing.`
            : " — directional estimate only; refine with real timing data before sharing.")
        : "Add workflow steps to estimate savings.",
      implementationEffort,
      expectedRoi:
        unresolved > 0
          ? "Not estimable yet — too many steps are unresolved to put a number on this honestly."
          : "Not yet estimable with confidence — depends on validating the step classifications above and getting real volume and frequency data.",
      confidenceLevel: "Low",
      confidenceBasis:
        "Generated from a short text description by keyword heuristic, with no stakeholder follow-up and no timing data. Confidence is pinned Low by construction — a draft cannot earn a higher rating than the evidence behind it.",
    },
    risks: {
      security:
        "Not enough information yet — flag for follow-up: what systems and credentials does this workflow touch?",
      pii: "Not enough information yet — flag for follow-up: does this workflow handle customer or employee personal data?",
      failureModes: [
        "Not yet assessed — needs a walkthrough of what happens when each automated step gets something wrong, and who notices.",
      ],
      humanApproval: counts.human
        ? `At minimum, the ${counts.human} step(s) flagged human above should keep an explicit approval gate.`
        : "No step was flagged for human review — worth double-checking that's actually correct before proceeding.",
      monitoring:
        "Not yet defined — depends on which steps are ultimately approved for automation.",
      regressionTesting: "Not yet defined.",
      modelEval: counts.ai
        ? "Needs a labeled sample of real cases for the AI-assisted step(s) before any model eval can be designed."
        : "Not applicable — no step was flagged as AI-assisted.",
    },
    architecture,
    mvp: [
      {
        phase: "Phase 0",
        title:
          unresolved > 0
            ? "Resolve the ambiguous steps"
            : "Validate this draft with the stakeholder",
        description:
          unresolved > 0
            ? `${unresolved} step(s) couldn't be classified. Walk those specific steps with the person who does this work before designing anything around them.`
            : "Walk the step-by-step recommendations above with the person who does this work today before building anything.",
      },
      ...(counts.deterministic
        ? [
            {
              phase: "Phase 1",
              title: "Ship the deterministic step(s) first",
              description:
                "Lowest risk, most predictable ROI, and it builds trust before anything AI-assisted ships.",
            },
          ]
        : []),
    ],
    assumptions,
    versions: [
      { version: 1, date: today, note: "Draft generated from intake form." },
    ],
    isDraft: true,
  };
}

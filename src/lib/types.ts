/**
 * The four routes an assessment can recommend, plus `unclear` — which is not
 * a recommendation but an admission: the heuristic found competing signals or
 * none at all, and needs a human to disambiguate before routing.
 */
export type RouteType =
  | "deterministic"
  | "ai"
  | "human"
  | "unchanged"
  | "unclear";

export const ROUTE_META: Record<
  RouteType,
  { label: string; short: string }
> = {
  deterministic: { label: "Deterministic automation", short: "Deterministic" },
  ai: { label: "AI / LLM", short: "AI-assisted" },
  human: { label: "Human review", short: "Human" },
  unchanged: { label: "Leave unchanged", short: "Unchanged" },
  unclear: { label: "Needs clarification", short: "Unclear" },
};

export interface StepRecommendation {
  id: string;
  name: string;
  current: string;
  route: RouteType;
  reasoning: string;
  hasPreview?: boolean;
  /** Set on heuristic drafts when the classifier could not commit. */
  needsClarification?: boolean;
}

export interface RiskAssessment {
  security: string;
  pii: string;
  failureModes: string[];
  humanApproval: string;
  monitoring: string;
  regressionTesting: string;
  modelEval: string;
}

export type ImplementationEffort = "Small" | "Medium" | "Medium-Large" | "Large";
export type ConfidenceLevel = "Low" | "Medium" | "Medium-High" | "High";

export interface BusinessCase {
  currentEffort: string;
  estimatedSavings: string;
  implementationEffort: ImplementationEffort;
  expectedRoi: string;
  confidenceLevel: ConfidenceLevel;
  confidenceBasis: string;
}

export interface ArchitectureComponent {
  name: string;
  kind: string;
  description: string;
}

export interface MvpPhase {
  phase: string;
  title: string;
  description: string;
}

export interface AssessmentVersion {
  version: number;
  date: string;
  note: string;
}

export type AssessmentStatus =
  | "Recommended"
  | "Needs discussion"
  | "AI not recommended"
  | "Draft";

export interface Assessment {
  id: string;
  slug: string;
  title: string;
  team: string;
  stakeholder: string;
  submittedBy: string;
  createdAt: string;
  version: number;
  status: AssessmentStatus;
  headlineRoute: string;
  currentEffort: string;
  volume?: string;
  painPoints: string[];
  summary: string;
  bottlenecks: { title: string; description: string }[];
  steps: StepRecommendation[];
  businessCase: BusinessCase;
  risks: RiskAssessment;
  architecture: ArchitectureComponent[];
  mvp: MvpPhase[];
  assumptions: string[];
  versions: AssessmentVersion[];
  isDraft?: boolean;
}

import { describe, it, expect } from "vitest";
import {
  generateAssessment,
  estimateSavingsFraction,
  buildHeadline,
  countRoutes,
  slugify,
} from "@/lib/generate-assessment";
import { StepRecommendation } from "@/lib/types";

const baseInput = {
  title: "Weekly nutrition label QA",
  team: "Culinary Operations",
  stakeholder: "Nutrition & Compliance Lead",
  currentEffortHours: 3,
  volume: "~50 new dishes / month",
  painPoints: ["Manual data entry from spec to calculator is slow"],
  today: "2026-08-14",
};

function step(route: StepRecommendation["route"]): StepRecommendation {
  return { id: "x", name: "x", current: "x", route, reasoning: "x" };
}

describe("estimateSavingsFraction", () => {
  it("gives unresolved steps zero credit", () => {
    const allUnclear = countRoutes([step("unclear"), step("unclear")]);
    expect(estimateSavingsFraction(allUnclear, 2)).toBe(0);
  });

  it("does not let ambiguity inflate the estimate", () => {
    // Same two automatable steps; the second workflow has extra unresolved
    // steps. Savings as a *fraction of the whole workflow* must not rise.
    const tight = countRoutes([step("deterministic"), step("ai")]);
    const padded = countRoutes([
      step("deterministic"),
      step("ai"),
      step("unclear"),
      step("unclear"),
    ]);
    expect(estimateSavingsFraction(padded, 4)).toBeLessThan(
      estimateSavingsFraction(tight, 2)
    );
  });

  it("caps at 60% — never claims a workflow mostly disappears", () => {
    const everything = countRoutes(Array.from({ length: 10 }, () => step("ai")));
    expect(estimateSavingsFraction(everything, 10)).toBeLessThanOrEqual(0.6);
  });

  it("returns zero for an empty workflow rather than dividing by zero", () => {
    expect(estimateSavingsFraction(countRoutes([]), 0)).toBe(0);
    expect(Number.isNaN(estimateSavingsFraction(countRoutes([]), 0))).toBe(false);
  });
});

describe("buildHeadline", () => {
  it("surfaces unresolved steps in the summary line", () => {
    const counts = countRoutes([step("deterministic"), step("unclear")]);
    expect(buildHeadline(counts)).toContain("needs clarification");
  });

  it("omits categories with no steps", () => {
    const counts = countRoutes([step("deterministic")]);
    expect(buildHeadline(counts)).toBe("1 deterministic");
  });

  it("handles an empty workflow", () => {
    expect(buildHeadline(countRoutes([]))).toBe("No steps to classify");
  });
});

describe("generateAssessment", () => {
  it("always marks generated output as a low-confidence draft", () => {
    const result = generateAssessment({
      ...baseInput,
      steps: ["Ops copies the spec into the calculator."],
    });
    expect(result.isDraft).toBe(true);
    expect(result.status).toBe("Draft");
    expect(result.businessCase.confidenceLevel).toBe("Low");
  });

  it("refuses to state an ROI when steps are unresolved", () => {
    const result = generateAssessment({
      ...baseInput,
      steps: ["Approved label is uploaded to the packaging system."],
    });
    expect(result.steps[0].route).toBe("unclear");
    expect(result.businessCase.expectedRoi).toMatch(/not estimable yet/i);
  });

  it("promotes unresolved steps into open questions", () => {
    const result = generateAssessment({
      ...baseInput,
      steps: ["Approved label is uploaded to the packaging system."],
    });
    expect(
      result.assumptions.some((a) => a.startsWith("Resolve before routing:"))
    ).toBe(true);
  });

  it("makes resolving ambiguity Phase 0 of the roadmap", () => {
    const result = generateAssessment({
      ...baseInput,
      steps: ["Then the thing happens."],
    });
    expect(result.mvp[0].title).toMatch(/resolve the ambiguous steps/i);
  });

  it("leaves architecture deliberately incomplete", () => {
    const result = generateAssessment({
      ...baseInput,
      steps: ["Ops copies the spec into the calculator."],
    });
    expect(result.architecture.at(-1)?.name).toBe("Not yet designed");
  });

  it("ignores blank step rows from the form", () => {
    const result = generateAssessment({
      ...baseInput,
      steps: ["Ops copies the spec into the calculator.", "", "   "],
    });
    expect(result.steps).toHaveLength(1);
  });

  it("survives a workflow with no steps at all", () => {
    const result = generateAssessment({ ...baseInput, steps: [] });
    expect(result.steps).toHaveLength(0);
    expect(result.businessCase.estimatedSavings).toMatch(/add workflow steps/i);
  });

  it("is deterministic given the same input, apart from the slug", () => {
    const input = { ...baseInput, steps: ["Ops copies the spec in."] };
    const a = generateAssessment(input);
    const b = generateAssessment(input);
    expect({ ...a, slug: "" }).toEqual({ ...b, slug: "" });
  });
});

describe("slugify", () => {
  it("produces url-safe slugs", () => {
    expect(slugify("Campaign request intake → publish")).toBe(
      "campaign-request-intake-publish"
    );
  });

  it("falls back rather than returning an empty slug", () => {
    expect(slugify("→→→")).toBe("workflow");
    expect(slugify("")).toBe("workflow");
  });
});

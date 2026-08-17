import { describe, it, expect } from "vitest";
import { classifyStep } from "@/lib/classify-step";

/**
 * These are regression tests for the classifier's *judgment*, not just its
 * plumbing. The behaviour under test is: never state a confident route when
 * the input doesn't support one.
 */

describe("classifyStep — single clear signal", () => {
  it("routes mechanical data entry to deterministic", () => {
    const result = classifyStep(
      "Ops copies the campaign name and deadline from Slack into a new Linear ticket."
    );
    expect(result.route).toBe("deterministic");
    expect(result.needsClarification).toBe(false);
  });

  it("routes a manager approval to human", () => {
    const result = classifyStep("The marketing manager reviews the campaign brief.");
    expect(result.route).toBe("human");
    expect(result.needsClarification).toBe(false);
  });

  it("routes drafting work to AI", () => {
    const result = classifyStep("A copywriter drafts the campaign copy from scratch.");
    expect(result.route).toBe("ai");
    expect(result.needsClarification).toBe(false);
  });

  it("matches word stems, not just infinitives", () => {
    // Stakeholders say "reviews"/"approved", never "review"/"approve".
    for (const phrasing of [
      "Compliance approves the label.",
      "Compliance approved the label.",
      "Compliance is approving the label.",
    ]) {
      expect(classifyStep(phrasing).route).toBe("human");
    }
  });
});

describe("classifyStep — ambiguity is surfaced, not resolved", () => {
  /**
   * The original bug. An ordered if/else classifier matched "approv" first and
   * confidently reported "human review" for a step whose actual action is an
   * upload. Both readings are defensible from the text alone, so the only
   * honest output is a flag.
   */
  it("flags 'Approved label is uploaded' instead of guessing", () => {
    const result = classifyStep(
      "Approved label is uploaded to the packaging system."
    );
    expect(result.route).toBe("unclear");
    expect(result.needsClarification).toBe(true);
    expect(result.signals).toContain("human");
    expect(result.signals).toContain("deterministic");
    // The reasoning must name the conflict so a person can act on it.
    expect(result.reasoning).toMatch(/competing signals/i);
  });

  it("never silently returns a confident route when signals conflict", () => {
    const conflicting = [
      "Approved label is uploaded to the packaging system.",
      "The analyst reviews the draft and then copies it into the CMS.",
      "Manager approves the summary the system generated.",
    ];
    for (const description of conflicting) {
      const result = classifyStep(description);
      expect(result.route).toBe("unclear");
      expect(result.signals.length).toBeGreaterThan(1);
    }
  });

  it("reports which terms triggered the conflict", () => {
    const result = classifyStep(
      "Approved label is uploaded to the packaging system."
    );
    expect(result.matchedTerms).toEqual(
      expect.arrayContaining(["uploaded", "approved"])
    );
  });
});

describe("classifyStep — domain false positives", () => {
  /**
   * Each of these was a real misfire from broad stem matching. They are
   * grouped because they share a root cause: a keyword whose *other* sense is
   * common in exactly the workflows this tool is pointed at.
   */
  it("does not read marketing 'copy' as copy-paste work", () => {
    const result = classifyStep(
      "A copywriter drafts the campaign copy from scratch."
    );
    expect(result.route).toBe("ai");
    expect(result.signals).not.toContain("deterministic");
  });

  it("does not read 'important' as a data import", () => {
    const result = classifyStep("The analyst drafts an important summary.");
    expect(result.signals).not.toContain("deterministic");
  });

  it("does not read 'routine' as routing", () => {
    const result = classifyStep("A routine check happens at the end of the week.");
    expect(result.signals).not.toContain("deterministic");
  });

  it("does not read 'responsible' as drafting a response", () => {
    const result = classifyStep("The responsible manager reviews the packet.");
    expect(result.route).toBe("human");
    expect(result.signals).not.toContain("ai");
  });

  it("does not read 'replace' as replying", () => {
    const result = classifyStep("Ops replaces the outdated asset in the folder.");
    expect(result.signals).not.toContain("ai");
  });

  it("does not read 'logistics' or 'login' as logging", () => {
    for (const phrasing of [
      "The logistics team is notified.",
      "The user completes a login.",
    ]) {
      expect(classifyStep(phrasing).signals).not.toContain("deterministic");
    }
  });

  it("still catches the genuine sense of each of those words", () => {
    expect(classifyStep("Ops copies the data into the sheet.").route).toBe(
      "deterministic"
    );
    expect(classifyStep("Ops imports the vendor file.").route).toBe(
      "deterministic"
    );
    expect(classifyStep("The ticket is routed to the right queue.").route).toBe(
      "deterministic"
    );
    expect(classifyStep("The agent replies to the customer.").route).toBe("ai");
    expect(classifyStep("Each outcome is logged for reporting.").route).toBe(
      "deterministic"
    );
  });
});

describe("classifyStep — no signal", () => {
  it("admits when it has nothing to go on", () => {
    const result = classifyStep("Then the thing happens.");
    expect(result.route).toBe("unclear");
    expect(result.needsClarification).toBe(true);
    expect(result.signals).toHaveLength(0);
  });

  it("handles empty input without throwing", () => {
    expect(() => classifyStep("")).not.toThrow();
    expect(classifyStep("").route).toBe("unclear");
  });
});

describe("classifyStep — statefulness", () => {
  it("returns identical results across repeated calls", () => {
    // Guards against the /g regex lastIndex bug, where every second call
    // against the same pattern silently fails to match.
    const input = "Ops uploads the asset to the shared drive.";
    const first = classifyStep(input);
    const second = classifyStep(input);
    const third = classifyStep(input);
    expect(second).toEqual(first);
    expect(third).toEqual(first);
  });
});

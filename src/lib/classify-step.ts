import { RouteType } from "@/lib/types";

/**
 * Keyword-heuristic step classifier.
 *
 * This is deliberately NOT a model call. It exists to structure a first
 * conversation with a stakeholder, and its most important property is that it
 * is honest about what it doesn't know: when a step description contains
 * signals pointing at more than one route, it must say so rather than
 * silently picking whichever pattern happened to be tested first.
 *
 * The motivating failure case: "Approved label is uploaded to the packaging
 * system." An ordered if/else classifier matches "approv" and confidently
 * reports "human review" — but the actual action in that sentence is an
 * upload, which is mechanical. A regex cannot resolve that ambiguity, so the
 * correct output is a flag for clarification, not a confident guess.
 *
 * Patterns are narrow on purpose. Broad stem matching produced false
 * positives that mattered in this domain — "copywriter" and "campaign copy"
 * read as copy-paste work, "important" as a data import, "routine" as
 * routing, "responsible" as drafting a response. Each pattern below is
 * scoped to the sense of the word that actually implies the route.
 */

export type Signal = "deterministic" | "ai" | "human";

const PATTERNS: Record<Signal, RegExp[]> = {
  // Review / approval / judgment language.
  human: [
    /\b(?:review|approv|decid|decision|judg|negotiat|escalat|interview|inspect|walkthrough|complian|verif|confirm|oversee|oversight|audit)\w*/gi,
    /\bsign[-\s]?offs?\b/gi,
    /\blegal\w*/gi,
  ],
  // Generative / classification language.
  ai: [
    /\b(?:draft|summar|classif|categor|translat|generat|analy[sz]|extract|triag|interpret)\w*/gi,
    // "writ" alone would swallow "copywriter"; enumerate the verb forms.
    /\bwrit(?:e|es|ing|ten)\b/gi,
    // "respon" alone matches "responsible".
    /\brespond(?:s|ed|ing)?\b|\bresponses?\b/gi,
    // "repl" alone matches "replace".
    /\brepl(?:y|ies|ied|ying)\b/gi,
    // "tag" alone matches "tagline".
    /\btags?\b|\btagg(?:ed|ing)\b/gi,
  ],
  // Mechanical, rule-based data movement.
  deterministic: [
    /\b(?:upload|download|export|format|renam|sync|transcrib|forward|reconcil|match|schedul|transfer|paste|updat|copie|copying)\w*/gi,
    // Bare "copy" is a noun in a marketing context ("campaign copy"). Only
    // treat it as mechanical when an object follows it.
    /\bcopy\b(?=\s+(?:the|it|them|over|into|these|those|data|files?)\b)/gi,
    /\bcopy[-\s]?paste\w*/gi,
    /\bdata entry\b/gi,
    // "enter" stem matches "enterprise" / "entertainment".
    /\benter(?:s|ed|ing)?\b/gi,
    // "import" stem matches "important".
    /\bimport(?:s|ed|ing)?\b/gi,
    // "rout" stem matches "routine".
    /\broute(?:s|d)?\b|\brouting\b/gi,
    // "log" stem matches "login" / "logistics".
    /\blogs?\b|\blogg(?:ed|ing)\b/gi,
    /\bfil(?:e|es|ed|ing)\b/gi,
    /\blooks?\s+up\b|\blookups?\b/gi,
    /\bcalendar\w*/gi,
  ],
};

const SIGNAL_LABEL: Record<Signal, string> = {
  deterministic: "mechanical/rule-based",
  ai: "generative or classification",
  human: "review/approval judgment",
};

export interface Classification {
  route: RouteType;
  reasoning: string;
  /** Distinct signal categories found in the description. */
  signals: Signal[];
  /** The actual words that matched, for transparency in the UI. */
  matchedTerms: string[];
  /** True when the heuristic could not commit to a single route. */
  needsClarification: boolean;
}

function findMatches(description: string, signal: Signal): string[] {
  const found: string[] = [];
  for (const pattern of PATTERNS[signal]) {
    // Fresh instance per call: shared /g regexes carry lastIndex state.
    const matches = description.match(new RegExp(pattern.source, pattern.flags));
    if (matches) found.push(...matches.map((m) => m.toLowerCase().trim()));
  }
  return Array.from(new Set(found));
}

export function classifyStep(description: string): Classification {
  const matchesBySignal: Record<Signal, string[]> = {
    deterministic: findMatches(description, "deterministic"),
    ai: findMatches(description, "ai"),
    human: findMatches(description, "human"),
  };

  const signals = (Object.keys(matchesBySignal) as Signal[]).filter(
    (s) => matchesBySignal[s].length > 0
  );
  const matchedTerms = signals.flatMap((s) => matchesBySignal[s]);

  // No signal at all — say so plainly.
  if (signals.length === 0) {
    return {
      route: "unclear",
      signals: [],
      matchedTerms: [],
      needsClarification: true,
      reasoning:
        "No recognizable automation signal in this description. Rather than guess, treat this as the first thing to ask about in the follow-up: what actually happens in this step, and who does it?",
    };
  }

  // More than one competing signal — this is the case that matters. Report the
  // conflict instead of resolving it, because a keyword match genuinely cannot.
  if (signals.length > 1) {
    const described = signals
      .map((s) => `${SIGNAL_LABEL[s]} ("${matchesBySignal[s].join('", "')}")`)
      .join(" and ");
    return {
      route: "unclear",
      signals,
      matchedTerms,
      needsClarification: true,
      reasoning:
        `This description contains competing signals — ${described}. ` +
        'That ambiguity is usually real rather than a parsing artifact: a step like "approved file is uploaded" bundles a human decision and a mechanical action into one line. Split it into separate steps with the stakeholder before routing either one.',
    };
  }

  const signal = signals[0];
  const terms = matchesBySignal[signal].map((t) => `"${t}"`).join(", ");

  const reasoningBySignal: Record<Signal, string> = {
    human:
      `Reads as a review/approval judgment call (${terms}) — provisionally flagged to stay human. ` +
      "Judgment calls shouldn't be automated without the process owner explicitly deciding to, so the burden of proof sits on automating it, not on leaving it alone.",
    deterministic:
      `Reads as repetitive, rule-based work (${terms}) — a candidate for deterministic automation rather than AI. ` +
      "Confirm there's no hidden judgment call buried inside it; steps described mechanically sometimes hide an exception the person handles from memory.",
    ai:
      `Reads as generative or classification work (${terms}) — a plausible AI-assist candidate. ` +
      "Before committing: is the output space bounded enough to check quickly, and who reviews it before anything leaves the building?",
  };

  return {
    route: signal,
    signals,
    matchedTerms,
    needsClarification: false,
    reasoning: reasoningBySignal[signal],
  };
}

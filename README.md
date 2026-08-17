# Workflow Copilot

A prototype internal tool for evaluating whether a workflow is worth
redesigning — and, if so, what the redesign should actually look like. Built
as a small companion piece to an application for CookUnity's AI Native
Engineer role.

The tool is not an employee-facing assistant. It's the kind of thing an AI
Native Engineer would use *themselves*, right after a stakeholder interview,
to turn a messy description of "how this works today" into a structured
engineering assessment: bottlenecks, a step-by-step deterministic / AI /
human / unchanged recommendation with reasoning, a business case, risk and
governance notes, a lightweight architecture sketch, and a suggested MVP.

The central design bet: **the tool should not default to recommending AI.**
Four seeded example assessments are included specifically to prove that out
— one is a mixed recommendation, one explicitly recommends *against* AI
involvement, one gives AI a real but tightly bounded role, and one shows
deterministic automation beating AI on a task that looks tempting to
"solve with a model."

## Running it

```bash
npm install
npm run dev
```

Then open http://localhost:3000. No environment variables, no API keys, no
database — everything is mocked. New assessments you create are held in your
browser's `localStorage` only, seeded from the four examples in
`src/data/assessments.ts`.

## Tests

```bash
npm test
```

34 tests covering the step classifier and the assessment generator. They're
worth a look, because they're testing *judgment*, not just plumbing — the
core assertion is that the classifier never states a confident route when the
input doesn't support one.

Two examples of what they lock down:

- `"Approved label is uploaded to the packaging system."` must return
  **needs clarification**, not "human review". An earlier ordered-if/else
  version matched `approv` first and confidently mis-routed a step whose
  actual action is a mechanical upload. Both readings are defensible from the
  text alone, so the only honest output is a flag.
- `"A copywriter drafts the campaign copy from scratch."` must **not** be read
  as copy-paste work. Broad stem matching produced a family of
  domain-specific false positives — `copywriter` and `campaign copy` reading
  as data entry, `important` as a data import, `routine` as routing,
  `responsible` as drafting a response. Each is now pinned by a test.

A tool that recommends regression testing to other teams should have some.

## What's real vs. mocked

- The four example assessments (Marketing, Culinary Ops, CX, Supply Chain
  Finance) are hand-written, not model output — they're the substance this
  prototype is meant to be judged on.
- The "New assessment" flow does **not** call a live model. It runs a small
  local keyword-heuristic classifier (`src/lib/classify-step.ts`) against the
  steps you type in, and is explicit about that: generated assessments are
  marked `Draft`, confidence is pinned to `Low`, steps it can't route
  confidently are marked **needs clarification** rather than guessed at, and
  unresolved steps contribute zero to the savings estimate and suppress the
  ROI figure entirely. Most risk/governance fields say "not enough
  information yet — flag for follow-up" rather than inventing specifics.

  A real version would swap the heuristic for an LLM call, but the property
  being demonstrated — that generated output should visibly flag its own
  limits instead of bluffing, and that ambiguity should be surfaced to a
  human rather than resolved by whichever pattern matched first — doesn't
  depend on which one is doing the generating. If anything it's easier to
  demonstrate honestly with a heuristic, because the failure modes are
  legible and testable.
- The two "preview the interface for this step" buttons (on the Marketing and
  CX assessments) open a small interactive human-in-the-loop mockup — an
  approval/triage queue with mocked AI drafts, flags, and approve /
  request-changes actions. It's meant to show what the *step itself* would
  look like once built, not just describe it in prose.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui component
patterns (hand-assembled locally — this sandbox couldn't reach
`ui.shadcn.com` to run the CLI, so the primitives in `src/components/ui` were
written directly from the same source patterns) · Geist font, bundled
locally via the `geist` npm package. No backend, no auth, no database.

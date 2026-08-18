# Workflow Copilot

A tool for deciding whether a workflow is worth redesigning — and, if it is,
what the redesign should actually look like.

You describe a process the way a stakeholder described it to you. It returns
an engineering assessment: where the bottlenecks are, what each step should
become, what it's worth, what could go wrong, and what to build first.

![Assessment list](docs/01-assessments.png)

## Why

Most "should we automate this?" conversations skip straight to a tool
decision. The interesting work happens earlier — separating the steps that
are genuinely mechanical from the ones that need judgment, and being honest
about which parts of a process are load-bearing precisely *because* a person
does them.

This tool is built around a single constraint: **it must be willing to
recommend against automation.** A tool that always finds a reason to add AI
isn't giving you an assessment, it's giving you a sales pitch.

Every step gets routed to one of four outcomes — deterministic automation,
AI/LLM, human review, or leave unchanged — and each recommendation has to
carry its reasoning.

![An assessment that recommends against AI](docs/02-recommendation-against-ai.png)

The example above is the one that matters most. It's a workflow where the
answer is a structured intake form and a scheduling link, and otherwise
leaving things alone: low volume, high variability, and real regulatory
stakes. The kitchen walkthrough stays manual not because it's hard to
automate but because it's where problems actually get caught.

Four reference assessments ship with the app, deliberately spanning the range
of possible answers:

| Workflow | Outcome |
| --- | --- |
| Campaign request intake | Mixed — automate the handoffs, AI-assist drafting, keep review human |
| Chef partner onboarding | **Recommends against AI** — small deterministic fix, leave the rest |
| Support ticket triage | AI plays a real but bounded role; the biggest win is a plain data fetch |
| Vendor invoice reconciliation | Deterministic beats AI on a task that looks like a model problem |

They're modeled on a meal-delivery marketplace, which is why the sample data
talks about chefs and culinary operations. The seed content lives in
`src/data/`, isolated from everything else.

## What an assessment contains

- **Summary and bottlenecks** — what's actually slow, and why
- **Step-by-step routing** — one of four routes per step, each with reasoning
- **Business case** — current effort, estimated savings, implementation
  effort, and a confidence level that has to justify itself
- **Risk and governance** — security, PII, failure modes, where human
  approval is required, monitoring, regression testing, model evaluation
- **Architecture and MVP** — a component list and a phased rollout, with the
  lowest-risk work sequenced first
- **Assumptions and open questions** — what to take back to the stakeholder

## Recommendations you can look at, not just read

Describing a human-in-the-loop system is easy; the details are where it
succeeds or fails. Steps routed through a review interface link to a working
mockup of that interface — an approval queue showing the AI-generated draft,
why it was flagged, and a structured approve / request-changes action.

![Human-in-the-loop approval queue](docs/03-human-in-the-loop.png)

The flagged item here is the point: the draft contains an unverifiable health
claim and an absolute claim. It reached a person before it reached a
customer, which is the entire argument for putting a queue there.

## The intake flow, and why it says "I don't know"

You can enter a new workflow yourself. The classifier behind it is a local
keyword heuristic — **not** a model call — and its most important property is
that it refuses to state a confident route when the input doesn't support
one.

![Steps flagged as needing clarification](docs/04-needs-clarification.png)

When a step description contains competing signals, it says so and names the
conflict instead of resolving it:

> *"Approved label is uploaded to the packaging system."*
> Competing signals — mechanical/rule-based ("uploaded") and review/approval
> judgment ("approved"). Split it into separate steps with the stakeholder
> before routing either one.

That ambiguity is usually real rather than a parsing artifact — the sentence
genuinely bundles a decision and a mechanical action. An earlier version
matched `approv` first and confidently mis-routed the step to human review.

Unresolved steps then propagate honestly through the rest of the assessment:
they contribute **zero** to the estimated savings, suppress the ROI figure
entirely, and become Phase 0 of the roadmap. Generated assessments are marked
`Draft` with confidence pinned to `Low`, because a draft can't earn a higher
rating than the evidence behind it.

Swapping the heuristic for an LLM call wouldn't change any of this. Surfacing
ambiguity rather than resolving it is a design decision, not a limitation of
the classifier.

## Tests

```bash
npm test
```

34 tests, covering judgment rather than plumbing. The core assertion is the
one above: never state a confident route when the input doesn't support it.

They also pin a family of domain-specific false positives found while
building — `campaign copy` and `copywriter` being read as copy-paste work,
`important` as a data import, `routine` as routing, `responsible` as drafting
a response, `logistics` as logging. Each one was a real misfire from broad
stem matching, and each is now a test.

## Running it

```bash
npm install
npm run dev
```

Open http://localhost:3000.

No environment variables, no API keys, no database, no auth. Assessments you
create are held in `localStorage` and seeded from the four reference examples.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS v4 · shadcn/ui component
patterns · Geist.

Deployed on Vercel.

## Scope

This is a prototype, and honest about it:

- The four reference assessments are hand-written, not generated. They're the
  substance the tool is meant to be judged on.
- The intake classifier is a keyword heuristic, not an LLM. The UI says so
  wherever it matters.
- The human-in-the-loop queues are mocked. Nothing is persisted server-side
  and no external system is integrated.

The point isn't the plumbing — it's the judgment the plumbing is arranged
around.

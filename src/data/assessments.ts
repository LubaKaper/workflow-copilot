import { Assessment } from "@/lib/types";

export const assessments: Assessment[] = [
  // ────────────────────────────────────────────────────────────────
  // 1. Marketing, mixed recommendation
  // ────────────────────────────────────────────────────────────────
  {
    id: "campaign-intake",
    slug: "campaign-request-intake",
    title: "Campaign request intake → publish",
    team: "Marketing",
    stakeholder: "Marketing Ops Lead",
    submittedBy: "L. Kaper",
    createdAt: "2026-08-03",
    version: 2,
    status: "Recommended",
    headlineRoute: "3 deterministic · 1 AI-assisted · 2 human review",
    currentEffort: "~6 hrs / campaign",
    volume: "~40 campaigns / quarter",
    painPoints: [
      "Manual copy-paste from Slack to Linear",
      "Inconsistent task fields",
      "Draft quality varies by writer",
      "No SLA on review cycles",
      "Assets occasionally filed to the wrong folder",
    ],
    summary:
      "Campaign requests arrive as free-text Slack messages, get manually turned into tasks, drafted, reviewed, filed, and published. Most of the friction is in data entry and file handling, not creative judgment. The workflow is a good candidate for a mixed solution: automate the mechanical handoffs, use AI to remove blank-page time on drafts, and keep humans firmly in charge of anything customer-facing.",
    bottlenecks: [
      {
        title: "Slack → Linear is manual data entry",
        description:
          "Ops re-types the same fields (campaign name, channel, deadline, brief) from a Slack message into a new Linear ticket. Zero judgment required, pure transcription.",
      },
      {
        title: "Draft quality depends on who's writing",
        description:
          "No shared starting point, so first-draft quality (and time-to-first-draft) varies widely by writer.",
      },
      {
        title: "Review has no SLA",
        description:
          "Feedback loops happen ad hoc in Slack threads with no owner or turnaround expectation, so campaigns stall unpredictably.",
      },
      {
        title: "Asset filing is inconsistent",
        description:
          "Naming convention and folder destination are rule-based but currently applied by hand, so mistakes are common.",
      },
      {
        title: "No shared status visibility",
        description:
          "Nobody can see what stage a campaign is at without asking in Slack. This is a monitoring gap, not an automation gap.",
      },
    ],
    steps: [
      {
        id: "intake",
        name: "Campaign request received in Slack",
        current: "Free-text message posted to #marketing-requests.",
        route: "deterministic",
        reasoning:
          "A Slack form (Workflow Builder or a small webhook) can capture the same structured fields the ticket needs (campaign name, channel, deadline, brief) and create the Linear task automatically. No reasoning is required here; using an LLM to parse free text would add cost, latency, and a new failure mode for a job that's really a form.",
      },
      {
        id: "draft",
        name: "Content is drafted",
        current: "Copywriter writes campaign copy from scratch.",
        route: "ai",
        reasoning:
          "Generating a first draft from a structured brief is a strong, bounded LLM use case. It removes blank-page time while a human keeps full ownership of brand voice and final language. This should be framed explicitly as 'co-pilot drafts, writer owns the output,' not an autonomous step.",
      },
      {
        id: "review",
        name: "Manager reviews it",
        current: "Ad hoc Slack thread, back-and-forth edits.",
        route: "human",
        reasoning:
          "Brand voice, legal/claims accuracy, and taste aren't tasks to automate away. What should change is the interface, not the owner: give this step a structured approval queue with an SLA, so it doesn't become the new bottleneck once drafting gets faster upstream.",
        hasPreview: true,
      },
      {
        id: "upload",
        name: "Assets are uploaded",
        current: "Designer manually uploads to a shared drive folder.",
        route: "deterministic",
        reasoning:
          "Naming convention and destination path are rule-based (campaign ID, date, channel). A small script can attach metadata and file assets correctly every time, no ambiguity, no model needed.",
      },
      {
        id: "publish",
        name: "Campaign is published",
        current: "Ops manually posts/schedules across channels.",
        route: "deterministic",
        reasoning:
          "Publishing itself is mechanical (API calls to the CMS/social scheduler), but the actual 'go' click should stay a manual approval gate. The highest-leverage place to keep a human in the loop is right before something goes public, not earlier in the pipeline.",
      },
    ],
    businessCase: {
      currentEffort: "6 hrs / campaign × ~40 / quarter ≈ 240 hrs / quarter",
      estimatedSavings:
        "≈2.1 hrs / campaign (intake −20 min, draft assist −90 min, filing −15 min) ≈ 84 hrs / quarter",
      implementationEffort: "Medium",
      expectedRoi:
        "Positive within one quarter on reclaimed hours alone, plus a harder-to-quantify consistency upside from structured intake and review.",
      confidenceLevel: "Medium",
      confidenceBasis:
        "Intake and filing automation are low-risk, tooling-only changes. Draft-assist and review-SLA savings depend on adoption and behavior change, not just shipping the tool.",
    },
    risks: {
      security:
        "Slack and Linear API keys need a least-privilege service account; secrets in a vault, never hardcoded in the workflow script.",
      pii: "Campaign copy occasionally references customer testimonials, so draft-assist prompts should use placeholders, never real customer PII.",
      failureModes: [
        "AI draft hallucinates a nutrition/health claim. Legal/brand review must stay mandatory, with no auto-publish of AI text.",
        "Slack → Linear webhook fails silently. Needs an explicit error surface, not a swallowed exception.",
      ],
      humanApproval:
        "Required before any external-facing draft is finalized, and before publish.",
      monitoring:
        "Intake success rate, draft-acceptance rate (edit distance from AI draft to final), time spent in review stage.",
      regressionTesting:
        "Re-run a golden set of past briefs against the draft prompt on any model or prompt change; check for tone drift.",
      modelEval:
        "Quarterly human quality rubric (clarity, brand voice, accuracy) scored on a random sample of AI drafts.",
    },
    architecture: [
      { name: "Slack Workflow Builder form", kind: "Trigger", description: "Captures structured campaign brief fields." },
      { name: "Intake function (Vercel)", kind: "Service", description: "Webhook → Linear API, creates the task. Deterministic." },
      { name: "Draft service", kind: "Model", description: "Claude API call with a structured brief prompt. Human always reviews output." },
      { name: "Approval queue", kind: "Human touchpoint", description: "Internal UI surfacing draft + diff + approve / request changes." },
      { name: "Asset filer", kind: "Service", description: "Triggered on upload webhook, renames/moves to canonical path." },
      { name: "Event log", kind: "Store", description: "Lightweight table for the monitoring dashboard (Postgres or Snowflake)." },
    ],
    mvp: [
      { phase: "Phase 1 · Weeks 1–2", title: "Intake automation only", description: "Slack → Linear, no AI. Highest ROI-to-effort ratio and a quick trust-building win before anything 'AI' ships." },
      { phase: "Phase 2 · Weeks 3–5", title: "Draft-assist + approval queue", description: "Ship for one campaign type first (e.g. social only), measure draft-acceptance rate." },
      { phase: "Phase 3 · Weeks 6+", title: "Asset filing + monitoring", description: "Automate filing, stand up the status dashboard, expand draft-assist to remaining campaign types." },
    ],
    assumptions: [
      "Does legal/compliance need to review every draft, or only claims-related campaigns?",
      "Confirm the current Linear schema/fields before building the intake field mapping.",
      "Is there an existing brand-voice guide to ground the draft prompt, or does one need to be written first?",
    ],
    versions: [
      { version: 1, date: "2026-07-22", note: "Initial assessment from stakeholder interview." },
      { version: 2, date: "2026-08-03", note: "Revised after follow-up call, added review SLA and publish approval gate." },
    ],
  },

  // ────────────────────────────────────────────────────────────────
  // 2. Culinary Ops, contrarian: AI not recommended
  // ────────────────────────────────────────────────────────────────
  {
    id: "chef-onboarding",
    slug: "chef-partner-onboarding",
    title: "Chef partner onboarding review",
    team: "Culinary Operations",
    stakeholder: "Chef Partnerships Manager",
    submittedBy: "L. Kaper",
    createdAt: "2026-07-28",
    version: 1,
    status: "AI not recommended",
    headlineRoute: "2 deterministic (small) · 3 unchanged",
    currentEffort: "~4 hrs / chef partner",
    volume: "~8–12 new chefs / quarter",
    painPoints: [
      "Every onboarding packet looks different",
      "Certifications are sometimes missed",
      "Requirements vary by state/city",
    ],
    summary:
      "New chef partners submit certifications, recipes, and compliance docs by email; ops and compliance review them, schedule a kitchen walkthrough, and approve. Low volume, high variability, and real legal/food-safety stakes. This is a case where the right answer is a small deterministic fix at intake, and otherwise leaving the process alone. The walkthrough in particular is explicitly where the team catches real problems; it's a feature of the process, not a bottleneck.",
    bottlenecks: [
      {
        title: "Missing documents surface too late",
        description:
          "Because intake is an unstructured email, missing certifications are sometimes only caught during compliance review, not at submission.",
      },
      {
        title: "Scheduling the walkthrough is manual email back-and-forth",
        description:
          "Mechanical coordination overhead, the only other real friction point in the workflow.",
      },
    ],
    steps: [
      {
        id: "packet",
        name: "Packet submission",
        current: "Chef partner emails recipes, certifications, and compliance docs.",
        route: "deterministic",
        reasoning:
          "The one real automation opportunity in this workflow: a structured intake form with a required-document checklist catches missing certs before a human ever has to notice, no AI needed.",
      },
      {
        id: "recipe-review",
        name: "Recipe compliance review",
        current: "Culinary ops reviews recipes for nutritional/format compliance.",
        route: "unchanged",
        reasoning:
          "This intersects with taste, portioning judgment, and CookUnity's own culinary standards, a genuine chef/ops judgment call, not pattern matching. At 8–12 chefs/quarter, an AI review layer wouldn't pay for itself against the risk of a bad miss.",
      },
      {
        id: "compliance-review",
        name: "Certification / health-code review",
        current: "Compliance checks certifications and kitchen inspection docs against local health code.",
        route: "unchanged",
        reasoning:
          "A legal/regulatory judgment call that varies by city and state and carries food-safety liability. Automating this without a compliance owner explicitly signing off on the rubric first is a risk, not a time-saver. A wrong 'looks fine' here is a health-code violation, not a typo.",
      },
      {
        id: "scheduling",
        name: "Walkthrough scheduling",
        current: "Ops coordinates a time over email.",
        route: "deterministic",
        reasoning: "Pure calendar coordination. A scheduling link removes the back-and-forth, no AI needed.",
      },
      {
        id: "walkthrough",
        name: "Kitchen walkthrough",
        current: "In-person or video walkthrough before final approval.",
        route: "unchanged",
        reasoning:
          "The stakeholder was explicit: this is where real problems get caught, and it's a relationship- and trust-building step by design. It's not a bottleneck to remove.",
      },
    ],
    businessCase: {
      currentEffort: "4 hrs / chef × ~8–12 / quarter ≈ 32–48 hrs / quarter",
      estimatedSavings:
        "~30–45 min / chef from the intake form and scheduling link only (~15% of current effort; well under 8 hrs / quarter in absolute terms).",
      implementationEffort: "Small",
      expectedRoi:
        "Low in hours saved, but the intake checklist has real risk-reduction value (catching missing certs before the walkthrough) that matters more here than time saved.",
      confidenceLevel: "High",
      confidenceBasis:
        "This is a low-risk, low-effort tweak with no dependency on model behavior, so it is straightforward to reason about.",
    },
    risks: {
      security: "No new infrastructure introduced; no new attack surface.",
      pii: "Packets contain business licenses and personal certifications. If an intake form is built, docs go into the existing compliant document store, not a new unmanaged bucket.",
      failureModes: [
        "Main risk is scope creep. Pressure to 'just have AI check the certs.' Explicitly not recommended without a compliance owner co-designing and approving the review rubric first.",
      ],
      humanApproval: "Unchanged. Compliance sign-off stays fully human, for all certifications.",
      monitoring: "Missing-document rate at intake, before vs. after the checklist form. That is the one metric worth watching.",
      regressionTesting: "Not applicable, no model in this workflow.",
      modelEval: "Not applicable, no model in this workflow.",
    },
    architecture: [
      { name: "Structured intake form", kind: "Trigger", description: "Notion form or equivalent, with a required-document checklist." },
      { name: "Scheduling link", kind: "Service", description: "Calendly-style link replaces email coordination." },
    ],
    mvp: [
      { phase: "Phase 1 · 1–2 days", title: "Structured intake form", description: "Replace email intake with a form + checklist." },
      { phase: "Phase 2 · parallel", title: "Scheduling link", description: "Low effort, ships alongside Phase 1." },
    ],
    assumptions: [
      "Could jurisdiction-specific requirements become a per-state checklist (still human sign-off, just less 'did we forget to check' risk)? Worth a future conversation with compliance, not a v1 build.",
      "Re-assess this workflow only if chef partner volume grows 3–5x.",
    ],
    versions: [{ version: 1, date: "2026-07-28", note: "Initial assessment from stakeholder interview." }],
  },

  // ────────────────────────────────────────────────────────────────
  // 3. CX, recommended, AI plays a real but bounded role
  // ────────────────────────────────────────────────────────────────
  {
    id: "ticket-triage",
    slug: "support-ticket-triage",
    title: "Support ticket triage & response",
    team: "Customer Experience",
    stakeholder: "CX Team Lead",
    submittedBy: "L. Kaper",
    createdAt: "2026-08-07",
    version: 1,
    status: "Recommended",
    headlineRoute: "3 deterministic · 2 AI-assisted · escalation stays human",
    currentEffort: "~9 min / ticket",
    volume: "~1,800 tickets / month",
    painPoints: [
      "Categorization is inconsistent between agents",
      "Agents pivot between the help desk and a separate admin tool for every ticket",
      "Macro selection is trial-and-error for new agents",
      "Escalation criteria applied inconsistently",
    ],
    summary:
      "Agents manually read, categorize, and look up order details for every ticket before replying with a macro or custom text; sensitive cases get escalated ad hoc. The highest-leverage fix here isn't AI at all. It's removing tool-switching by pulling order data into the ticket view. AI then plays a real, bounded role: consistent categorization and drafting assistance, with a human always sending the final reply.",
    bottlenecks: [
      { title: "Categorization is inconsistent", description: "Different agents tag similar tickets differently, which skews downstream reporting." },
      { title: "Tool-switching on every ticket", description: "Pure friction. Agents leave the help desk to look up order/account details in a separate admin tool, with no judgment involved." },
      { title: "Macro selection is trial-and-error", description: "New agents especially waste time finding the right saved reply among ~40 macros." },
      { title: "Escalation criteria are applied inconsistently", description: "The trigger condition (refund size, safety keywords, repeat tickets) is itself largely rule-based, but currently relies on individual agent judgment to notice." },
    ],
    steps: [
      {
        id: "categorize",
        name: "Ticket categorization & priority",
        current: "Agent manually reads and tags the ticket.",
        route: "ai",
        reasoning:
          "Classifying free text into a fixed taxonomy is a strong, low-risk LLM fit: bounded output space, easy to spot-check, and it directly fixes the inconsistency pain point. The agent can override in one click, so this removes a blank field, not human judgment.",
      },
      {
        id: "lookup",
        name: "Order / account lookup",
        current: "Agent manually searches a separate admin tool.",
        route: "deterministic",
        reasoning:
          "A data fetch, not a reasoning task. Pull the account/order record into the same view automatically the moment a ticket opens. No AI needed, and probably the single highest-leverage fix in this workflow.",
      },
      {
        id: "draft",
        name: "Macro selection / reply drafting",
        current: "Agent picks from ~40 macros or writes a custom reply.",
        route: "ai",
        reasoning:
          "Suggesting the top matching macros or a grounded draft reply (retrieval + drafting from ticket + order context) is a solid production LLM use case, but the agent always reviews and sends. Nothing reaches a customer unreviewed.",
        hasPreview: true,
      },
      {
        id: "escalation",
        name: "Escalation routing",
        current: "Agent judges whether to loop in the team lead.",
        route: "deterministic",
        reasoning:
          "The trigger (refund amount, safety keywords, repeat-ticket count) is rule-based and should fire automatically and consistently. The approval decision itself stays with the team lead; automation only guarantees the right cases reach them.",
      },
      {
        id: "resolution",
        name: "Resolution & tagging",
        current: "Agent manually re-enters tags for reporting.",
        route: "deterministic",
        reasoning: "Tags should derive from the now-consistent category set automatically, not be re-entered by hand.",
      },
    ],
    businessCase: {
      currentEffort: "9 min / ticket × ~1,800 / month ≈ 270 hrs / month",
      estimatedSavings:
        "≈4.5 min / ticket at steady state (lookup −1.5, categorization −1, draft assist −2) ≈ 135 hrs / month after adoption ramps",
      implementationEffort: "Medium-Large",
      expectedRoi:
        "Strong and compounding. This is the highest ticket volume of the workflows assessed this cycle, so monthly savings accumulate quickly once adopted.",
      confidenceLevel: "Medium-High",
      confidenceBasis:
        "Lookup and categorization are well-understood, low-risk automations. Draft-assist has more adoption risk, because savings depend on agents actually trusting and using the suggestions.",
    },
    risks: {
      security: "Ticket data includes account PII and order history, so any LLM calls must go through a provider with a zero-data-retention agreement.",
      pii: "Redact/mask sensitive fields (e.g. payment last-4) before they ever enter a model prompt.",
      failureModes: [
        "Mis-categorization is low-stakes (one-click override).",
        "An AI-drafted reply going out unreviewed on a safety or health complaint is high-stakes. Draft-assist must never auto-send, full stop.",
      ],
      humanApproval: "Required for all escalated tickets and for every AI-drafted reply before it's sent.",
      monitoring: "Category-override rate (classifier accuracy proxy), draft-acceptance/edit-distance rate, escalation false-positive/negative rate as reported by the team lead.",
      regressionTesting: "Fixed eval set of ~150 historical tickets, re-run against agent-assigned ground truth on every prompt or model change.",
      modelEval: "Monthly accuracy review against a human-labeled sample; track cost per ticket as volume scales.",
    },
    architecture: [
      { name: "Help desk webhook", kind: "Trigger", description: "Fires on new ticket creation." },
      { name: "Classification service", kind: "Model", description: "Few-shot LLM classification against the fixed taxonomy." },
      { name: "Unified agent view", kind: "Service", description: "Pulls order/account data via API into the ticket view. Deterministic." },
      { name: "Reply-draft service", kind: "Model", description: "Retrieval-augmented drafting from the macro library + order context." },
      { name: "Escalation rule engine", kind: "Service", description: "Config-driven thresholds, deterministic." },
      { name: "Approval queue", kind: "Human touchpoint", description: "Team-lead review for escalated tickets." },
    ],
    mvp: [
      { phase: "Phase 1 · Weeks 1–2", title: "Order/account auto-lookup", description: "No AI. Immediate friction removal, and it builds trust before anything 'AI' ships." },
      { phase: "Phase 2 · Weeks 3–5", title: "AI categorization", description: "One-click override, measure override rate before expanding scope." },
      { phase: "Phase 3 · Weeks 6–9", title: "Draft-assist + escalation engine", description: "Ship only after Phase 2's classifier is trusted." },
    ],
    assumptions: [
      "Does the help desk platform expose a usable API/webhook for this integration?",
      "Is the current macro library complete and labeled well enough to ground retrieval, or does it need cleanup first?",
      "Confirm data retention / PII posture with legal before selecting an LLM vendor.",
    ],
    versions: [{ version: 1, date: "2026-08-07", note: "Initial assessment from stakeholder interview." }],
  },

  // ────────────────────────────────────────────────────────────────
  // 4. Supply chain / finance, deterministic beats AI
  // ────────────────────────────────────────────────────────────────
  {
    id: "invoice-reconciliation",
    slug: "vendor-invoice-reconciliation",
    title: "Vendor invoice reconciliation",
    team: "Supply Chain Finance",
    stakeholder: "Supply Chain Finance Analyst",
    submittedBy: "L. Kaper",
    createdAt: "2026-08-11",
    version: 1,
    status: "Recommended",
    headlineRoute: "4 deterministic · 1 human · AI plays a minor role",
    currentEffort: "~25 min / invoice",
    volume: "~600 invoices / month",
    painPoints: [
      "Manual line-by-line matching is tedious and error-prone",
      "Discrepancy resolution takes days over email",
      "No consistent record of why an invoice was flagged",
      "Analysts sometimes approve close-enough mismatches to move faster",
    ],
    summary:
      "Analysts manually match every vendor invoice line item against PO and receiving records, flag discrepancies, chase resolution by email, and enter approved invoices into NetSuite. This is close to a textbook deterministic-automation case: matching numbers against thresholds needs to be 100% consistent and auditable, not 'usually right.' The fact that analysts already approve close-enough mismatches under time pressure is itself a sign the manual process is quietly eroding financial controls, a reason to fix this with rules, not a reason to add a model that behaves the same way with better PR.",
    bottlenecks: [
      { title: "Line-item matching is manual", description: "Tedious, repetitive number-matching against PO and receiving data, exactly what rules engines exist for." },
      { title: "Discrepancy resolution is slow", description: "Email back-and-forth with vendors or internal ops takes days per case, with no shared record of the reasoning." },
      { title: "Manual matching silently erodes financial controls", description: "Analysts under time pressure sometimes approve close-enough mismatches, a consistency and audit risk, not just a speed problem." },
    ],
    steps: [
      {
        id: "ingestion",
        name: "Invoice ingestion",
        current: "Vendor sends a PDF or email invoice.",
        route: "deterministic",
        reasoning:
          "Extracting line items from a PDF is a structured-extraction problem. A document-parsing step (which may use a model for OCR/extraction under the hood) converts it to structured data, but its output is validated against a schema, never trusted blindly. This is the only place any model touches this workflow.",
      },
      {
        id: "matching",
        name: "PO / receiving cross-reference",
        current: "Analyst manually matches line items against PO and receiving records.",
        route: "deterministic",
        reasoning:
          "Exact-match and threshold logic against existing Snowflake/ERP data (SKU, quantity, price, tolerance bands). This needs to be 100% consistent and auditable. A rules engine beats an LLM here, because reliability matters more than flexibility.",
      },
      {
        id: "flagging",
        name: "Discrepancy flagging & routing",
        current: "Analyst manually flags and decides who to contact.",
        route: "deterministic",
        reasoning: "Once discrepancies are computed, routing to vendor vs. internal ops is rule-based on discrepancy type.",
      },
      {
        id: "resolution",
        name: "Discrepancy resolution",
        current: "Analyst emails the vendor or internal ops to resolve it.",
        route: "human",
        reasoning:
          "Negotiating with a vendor or chasing an internal receiving error needs relationship judgment and context a system shouldn't own. An AI-drafted first email based on the discrepancy record is a plausible v2 nice-to-have, not core.",
      },
      {
        id: "entry",
        name: "Approval & NetSuite entry",
        current: "Analyst manually enters the approved invoice.",
        route: "deterministic",
        reasoning:
          "Entry itself is mechanical (an API push to NetSuite) once approved. A human sign-off stays required above a configurable dollar threshold, the same 'approval gate before the consequential action' principle as any publish or payment step.",
      },
    ],
    businessCase: {
      currentEffort: "25 min / invoice × ~600 / month ≈ 250 hrs / month",
      estimatedSavings:
        "≈18 of 25 minutes removed on clean-match invoices; conservatively 70% of volume is a clean match ≈ 126 hrs / month reclaimed, with discrepancy cases still human but now consistently flagged instead of manually discovered.",
      implementationEffort: "Medium",
      expectedRoi:
        "High and highly predictable, because the core logic is deterministic and testable, not dependent on model behavior or an adoption curve.",
      confidenceLevel: "High",
      confidenceBasis:
        "Closer to traditional software engineering than an AI project. The main open question is invoice-format variability at parsing time, not model judgment.",
    },
    risks: {
      security: "Financial and vendor payment data. Strict access control on the reconciliation service, and no financial credentials ever enter an LLM prompt.",
      pii: "Vendor contact info only, low sensitivity relative to customer PII, still access-controlled.",
      failureModes: [
        "Silent over-matching (auto-approving something that shouldn't be) is the real danger. Every auto-matched invoice stays in an audit log even when no human touched it.",
        "Parsing errors on malformed PDFs should fail loudly to a manual-review queue, never guess.",
      ],
      humanApproval: "Required for any discrepancy, and for any payment above the configured threshold, regardless of match confidence.",
      monitoring: "Match rate, discrepancy rate by vendor, average resolution time, dollar value flagged vs. auto-approved.",
      regressionTesting: "Fixed set of historical invoices (including partial deliveries, mid-PO price changes, split shipments), re-run on any change to matching logic.",
      modelEval: "Only relevant to the parsing step: track extraction accuracy against a labeled invoice sample. No 'AI judgment' exists in the core reconciliation logic.",
    },
    architecture: [
      { name: "Ingestion service", kind: "Trigger", description: "Email/PDF intake, lightly AI-assisted parsing." },
      { name: "Schema validator", kind: "Service", description: "Rejects malformed extractions to a manual-review queue." },
      { name: "Matching engine", kind: "Service", description: "Deterministic rules against Snowflake PO/receiving data." },
      { name: "Discrepancy router", kind: "Service", description: "Deterministic, routes by discrepancy type." },
      { name: "Resolution workspace", kind: "Human touchpoint", description: "For flagged items only." },
      { name: "NetSuite writer", kind: "Service", description: "Deterministic, approval-gated above threshold." },
      { name: "Audit log", kind: "Store", description: "Records every outcome, matched or not." },
    ],
    mvp: [
      { phase: "Phase 1 · Weeks 1–3", title: "Matching engine", description: "Against already-structured feeds (EDI/portal). Biggest ROI, zero model risk, ships first." },
      { phase: "Phase 2 · Weeks 4–6", title: "PDF/email parsing", description: "For vendors without a structured feed." },
      { phase: "Phase 3 · Weeks 7+", title: "Resolution workspace + auto-entry", description: "NetSuite entry with the approval gate." },
    ],
    assumptions: [
      "What fraction of vendors send structured data (EDI/portal) vs. PDF-only? Determines whether Phase 2 is needed soon.",
      "Confirm NetSuite API access and the existing approval workflow before designing the entry/approval gate.",
    ],
    versions: [{ version: 1, date: "2026-08-11", note: "Initial assessment from stakeholder interview." }],
  },
];

export function getAssessmentBySlug(slug: string): Assessment | undefined {
  return assessments.find((a) => a.slug === slug);
}

export interface PreviewItem {
  id: string;
  title: string;
  meta: string;
  aiOutput: string;
  aiNote: string;
  flags?: string[];
}

export interface HitlPreview {
  title: string;
  description: string;
  queueLabel: string;
  itemLabel: string;
  items: PreviewItem[];
}

export const previews: Record<string, Record<string, HitlPreview>> = {
  "campaign-request-intake": {
    review: {
      title: "Campaign approval queue",
      description:
        "What the manager review step looks like once drafting is AI-assisted — every item shows the AI-generated draft, why it was flagged (if at all), and a structured approve / request-changes action. This is the interface, not the decision-maker, being redesigned.",
      queueLabel: "Awaiting review",
      itemLabel: "campaigns",
      items: [
        {
          id: "cmp-1",
          title: "Back-to-school meal plan — Instagram carousel",
          meta: "Requested by Growth · due in 2 days",
          aiOutput:
            "\"New semester, zero cooking. CookUnity delivers chef-made meals to your door so you can focus on what matters — not what's for dinner.\" Includes 4 supporting slides on plan flexibility, pricing, and delivery zones.",
          aiNote: "First draft generated from the intake brief. No flags — reads within brand voice guidelines.",
        },
        {
          id: "cmp-2",
          title: "Immunity-support bundle — email blast",
          meta: "Requested by Lifecycle Marketing · due in 4 days",
          aiOutput:
            "\"Boost your immunity this season with our doctor-approved meal bundle, clinically proven to reduce illness by 40%.\" Subject line: \"Never get sick again with CookUnity.\"",
          aiNote:
            "Flagged before reaching this queue: unverifiable health claim (\"clinically proven,\" \"40%\") and an absolute claim (\"never get sick again\"). Needs a rewrite pass, not just a language edit.",
          flags: ["Unverified health claim", "Absolute claim — legal risk"],
        },
        {
          id: "cmp-3",
          title: "Referral program relaunch — landing page copy",
          meta: "Requested by Retention · due in 6 days",
          aiOutput:
            "\"Share a plate, save a plate. Give $20, get $20 when your friends try CookUnity.\" Includes hero copy, 3 FAQ entries, and a T&C summary line.",
          aiNote: "First draft generated from the intake brief. No flags — offer terms match what was provided in the brief.",
        },
      ],
    },
  },
  "support-ticket-triage": {
    draft: {
      title: "Ticket reply queue",
      description:
        "The agent's working view once categorization and draft-assist are live — order context is already pulled in, the AI suggests a category and a starting reply, and the agent edits or sends. Nothing leaves this queue without a person choosing to send it.",
      queueLabel: "In queue",
      itemLabel: "tickets",
      items: [
        {
          id: "tkt-1",
          title: "\"My delivery never arrived and I was charged\"",
          meta: "Order #48213 · customer since 2024 · first contact",
          aiOutput:
            "Suggested category: Delivery issue — non-delivery. Draft reply: \"I'm sorry your order didn't arrive — I can see it was marked delivered but I understand that's not what happened. I've issued a full refund of $64.20 and added a credit for the inconvenience...\"",
          aiNote: "Order data auto-loaded from admin system. Category confidence: high (matches 'never arrived' + 'charged' pattern).",
        },
        {
          id: "tkt-2",
          title: "\"Found something in my meal that shouldn't be there\"",
          meta: "Order #51902 · customer since 2022 · 3rd contact this month",
          aiOutput:
            "Suggested category: Food safety concern. Draft reply withheld — routed directly to escalation queue.",
          aiNote:
            "Safety-keyword match triggered automatic escalation before any reply was drafted. This ticket skips draft-assist entirely and goes straight to the team lead.",
          flags: ["Auto-escalated — safety keyword", "Repeat contact (3x)"],
        },
        {
          id: "tkt-3",
          title: "\"Can I pause my subscription for 2 weeks?\"",
          meta: "Order #49675 · customer since 2025 · first contact",
          aiOutput:
            "Suggested category: Account — subscription management. Draft reply: \"Happy to help! I've paused your subscription starting this Friday through the 14th — you won't be charged during that window...\"",
          aiNote: "Category confidence: high. Matches macro #12 (subscription pause) almost exactly.",
        },
      ],
    },
  },
};

export function getPreview(slug: string, stepId: string): HitlPreview | undefined {
  return previews[slug]?.[stepId];
}

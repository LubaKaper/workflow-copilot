"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Sparkles, Trash2, X } from "lucide-react";

import { PageHeader } from "@/components/copilot/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useAssessments } from "@/lib/store";
import { generateAssessment } from "@/lib/generate-assessment";

const TEAMS = [
  "Marketing",
  "Culinary Operations",
  "Customer Experience",
  "Supply Chain Finance",
  "Engineering",
  "People / HR",
  "Other",
];

const EXAMPLE = {
  title: "Weekly nutrition label QA",
  team: "Culinary Operations",
  stakeholder: "Nutrition & Compliance Lead",
  currentEffortHours: 3,
  volume: "~50 new dishes / month",
  steps: [
    "Nutritionist receives a new recipe spec by email from culinary.",
    "Nutritionist manually enters ingredient weights into the label calculation tool.",
    "Nutritionist reviews the calculated label against FDA formatting rules.",
    "Compliance approves the final label before it ships to packaging.",
    "Approved label is uploaded to the packaging system.",
  ],
  painPoints: [
    "Manual data entry from spec to calculator is slow",
    "Formatting checks are repetitive and rule-based",
    "Occasional mismatch between spec and what's entered",
  ],
};

export default function NewAssessmentPage() {
  const router = useRouter();
  const { addAssessment } = useAssessments();

  const [title, setTitle] = React.useState("");
  const [team, setTeam] = React.useState("");
  const [stakeholder, setStakeholder] = React.useState("");
  const [currentEffortHours, setCurrentEffortHours] = React.useState("");
  const [volume, setVolume] = React.useState("");
  const [steps, setSteps] = React.useState<string[]>(["", "", ""]);
  const [painPointInput, setPainPointInput] = React.useState("");
  const [painPoints, setPainPoints] = React.useState<string[]>([]);
  const [submitting, setSubmitting] = React.useState(false);

  const canSubmit = title.trim().length > 0 && steps.some((s) => s.trim().length > 0);

  function loadExample() {
    setTitle(EXAMPLE.title);
    setTeam(EXAMPLE.team);
    setStakeholder(EXAMPLE.stakeholder);
    setCurrentEffortHours(String(EXAMPLE.currentEffortHours));
    setVolume(EXAMPLE.volume);
    setSteps(EXAMPLE.steps);
    setPainPoints(EXAMPLE.painPoints);
  }

  function updateStep(i: number, value: string) {
    setSteps((prev) => prev.map((s, idx) => (idx === i ? value : s)));
  }

  function addStep() {
    setSteps((prev) => [...prev, ""]);
  }

  function removeStep(i: number) {
    setSteps((prev) => prev.filter((_, idx) => idx !== i));
  }

  function addPainPoint() {
    const value = painPointInput.trim();
    if (!value) return;
    setPainPoints((prev) => [...prev, value]);
    setPainPointInput("");
  }

  function removePainPoint(i: number) {
    setPainPoints((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit || submitting) return;
    setSubmitting(true);

    const assessment = generateAssessment({
      title: title.trim(),
      team: team || "Unassigned",
      stakeholder: stakeholder.trim(),
      currentEffortHours: Number(currentEffortHours) || 0,
      volume: volume.trim(),
      steps,
      painPoints,
    });

    // Small, honest delay — this is local heuristic analysis, not a model
    // call, but the UI should still make the "thinking" step visible.
    await new Promise((r) => setTimeout(r, 700));

    addAssessment(assessment);
    router.push(`/assessments/${assessment.slug}`);
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <PageHeader
        eyebrow="New assessment"
        title="Describe the workflow"
        description="Enter what you heard in the stakeholder interview. The more specific the step descriptions, the sharper the draft recommendation — this is a first pass to structure the conversation, not a final answer."
        action={
          <Button type="button" variant="outline" size="sm" onClick={loadExample}>
            <Sparkles className="size-3.5" />
            Load example input
          </Button>
        }
      />

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <Card>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="title">Workflow title</Label>
                <Input
                  id="title"
                  placeholder="e.g. Campaign request intake → publish"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="team">Team</Label>
                <Select value={team} onValueChange={setTeam}>
                  <SelectTrigger id="team" className="w-full">
                    <SelectValue placeholder="Select a team" />
                  </SelectTrigger>
                  <SelectContent>
                    {TEAMS.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="stakeholder">Stakeholder</Label>
                <Input
                  id="stakeholder"
                  placeholder="e.g. CX Team Lead"
                  value={stakeholder}
                  onChange={(e) => setStakeholder(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="effort">Current effort (hrs / instance)</Label>
                <Input
                  id="effort"
                  type="number"
                  min={0}
                  step={0.5}
                  placeholder="e.g. 6"
                  value={currentEffortHours}
                  onChange={(e) => setCurrentEffortHours(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="volume">Volume (optional)</Label>
                <Input
                  id="volume"
                  placeholder="e.g. ~40 / quarter"
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Workflow steps, in order</Label>
              <Button type="button" variant="ghost" size="sm" onClick={addStep}>
                <Plus className="size-3.5" />
                Add step
              </Button>
            </div>
            <div className="space-y-2">
              {steps.map((step, i) => (
                <div key={i} className="flex items-start gap-2">
                  <div className="mt-2 flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-medium text-muted-foreground">
                    {i + 1}
                  </div>
                  <Textarea
                    value={step}
                    onChange={(e) => updateStep(i, e.target.value)}
                    placeholder="Describe this step the way the stakeholder described it — e.g. 'Manager reviews draft and requests edits over Slack.'"
                    className="min-h-9"
                  />
                  {steps.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="mt-0.5 shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={() => removeStep(i)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-3">
            <Label htmlFor="pain-points">Pain points</Label>
            <div className="flex gap-2">
              <Input
                id="pain-points"
                placeholder="e.g. Lots of manual copying between systems"
                value={painPointInput}
                onChange={(e) => setPainPointInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addPainPoint();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addPainPoint}>
                Add
              </Button>
            </div>
            {painPoints.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {painPoints.map((p, i) => (
                  <Badge key={i} variant="secondary" className="gap-1 pr-1 font-normal">
                    {p}
                    <button
                      type="button"
                      onClick={() => removePainPoint(i)}
                      className="rounded-full p-0.5 hover:bg-muted-foreground/20"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-2">
          <Button type="submit" disabled={!canSubmit || submitting}>
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Analyzing workflow…
              </>
            ) : (
              "Run assessment"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

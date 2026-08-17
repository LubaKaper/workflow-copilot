"use client";

import * as React from "react";
import { Assessment } from "@/lib/types";
import { assessments as seedAssessments } from "@/data/assessments";

const STORAGE_KEY = "workflow-copilot:drafts";

interface StoreValue {
  assessments: Assessment[];
  addAssessment: (a: Assessment) => void;
  getBySlug: (slug: string) => Assessment | undefined;
  hydrated: boolean;
}

const StoreContext = React.createContext<StoreValue | null>(null);

export function AssessmentsProvider({ children }: { children: React.ReactNode }) {
  const [drafts, setDrafts] = React.useState<Assessment[]>([]);
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      // Reading localStorage is only possible client-side; this is the
      // standard hydrate-after-mount pattern, not a synchronization loop.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setDrafts(JSON.parse(raw));
    } catch {
      // ignore malformed storage
    }
    setHydrated(true);
  }, []);

  const addAssessment = React.useCallback((a: Assessment) => {
    setDrafts((prev) => {
      const next = [a, ...prev];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // storage may be unavailable — draft still works for this session
      }
      return next;
    });
  }, []);

  const all = React.useMemo(() => [...drafts, ...seedAssessments], [drafts]);

  const getBySlug = React.useCallback(
    (slug: string) => all.find((a) => a.slug === slug),
    [all]
  );

  return (
    <StoreContext.Provider value={{ assessments: all, addAssessment, getBySlug, hydrated }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useAssessments() {
  const ctx = React.useContext(StoreContext);
  if (!ctx) throw new Error("useAssessments must be used within AssessmentsProvider");
  return ctx;
}

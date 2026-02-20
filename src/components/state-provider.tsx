"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { STATES, DEFAULT_STATE, loadStateQuestions, type MCQQuestion, type StateInfo } from "@/data/states";

interface StateContextValue {
  currentState: StateInfo;
  questions: MCQQuestion[];
  loading: boolean;
  setStateSlug: (slug: string) => void;
}

const StateContext = createContext<StateContextValue | null>(null);

export function StateProvider({ children }: { children: ReactNode }) {
  const [slug, setSlugRaw] = useState<string>(DEFAULT_STATE);
  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("dmv-state");
    if (saved && STATES.some((s) => s.slug === saved)) {
      setSlugRaw(saved);
    }
  }, []);

  const currentState = STATES.find((s) => s.slug === slug) || STATES.find((s) => s.slug === DEFAULT_STATE)!;

  const setStateSlug = useCallback((newSlug: string) => {
    setSlugRaw(newSlug);
    localStorage.setItem("dmv-state", newSlug);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    loadStateQuestions(slug).then((data) => {
      if (!cancelled) {
        setQuestions(data);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [slug]);

  return (
    <StateContext.Provider value={{ currentState, questions, loading, setStateSlug }}>
      {children}
    </StateContext.Provider>
  );
}

export function useStateContext() {
  const ctx = useContext(StateContext);
  if (!ctx) throw new Error("useStateContext must be used within StateProvider");
  return ctx;
}

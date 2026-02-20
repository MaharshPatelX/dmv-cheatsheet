"use client";

import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import Navbar from "@/components/navbar";
import {
  Star,
  Shuffle,
  RotateCcw,
  Search,
  CheckCircle2,
  Info,
  List,
  Layers,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { useStateContext } from "@/components/state-provider";
import type { MCQQuestion } from "@/data/states";

type ViewMode = "list" | "card";

export default function LearnPage() {
  const { questions: allQuestions, loading } = useStateContext();
  const [starred, setStarred] = useState<Set<number>>(new Set());
  const [starredOnly, setStarredOnly] = useState(false);
  const [shuffled, setShuffled] = useState(false);
  const [shuffleOrder, setShuffleOrder] = useState<number[]>([]);
  const [view, setView] = useState<ViewMode>("card");
  const [visibleIndex, setVisibleIndex] = useState(0);
  const [editingIdx, setEditingIdx] = useState(false);
  const [idxInput, setIdxInput] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const jumpInputRef = useRef<HTMLInputElement>(null);
  const [cardIndex, setCardIndex] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem("dmv-card-index");
    if (saved) setCardIndex(parseInt(saved, 10));
  }, []);

  useEffect(() => {
    setCardIndex(0);
    setStarred(new Set());
    setStarredOnly(false);
    setShuffled(false);
    setShuffleOrder([]);
  }, [allQuestions]);

  useEffect(() => {
    localStorage.setItem("dmv-card-index", String(cardIndex));
  }, [cardIndex]);

  const filtered = useMemo(() => {
    let indices =
      shuffled && shuffleOrder.length
        ? shuffleOrder
        : allQuestions.map((_, i) => i);

    if (starredOnly) {
      indices = indices.filter((i) => starred.has(i));
    }

    return indices;
  }, [starredOnly, starred, shuffled, shuffleOrder]);

  useEffect(() => {
    if (view !== "list" || !listRef.current) return;
    const handleScroll = () => {
      const cards = listRef.current?.children;
      if (!cards) return;
      const scrollTop = window.scrollY + 150;
      let idx = 0;
      for (let i = 0; i < cards.length; i++) {
        const el = cards[i] as HTMLElement;
        if (el.offsetTop <= scrollTop) idx = i;
        else break;
      }
      setVisibleIndex(idx);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [view, filtered.length]);

  const toggleStar = useCallback((idx: number) => {
    setStarred((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }, []);

  const handleShuffle = () => {
    const order = allQuestions.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    setShuffleOrder(order);
    setShuffled(true);
    setCardIndex(0);
  };

  const scrollToIndex = useCallback((idx: number) => {
    if (view === "list" && listRef.current) {
      const child = listRef.current.children[idx] as HTMLElement | undefined;
      if (child) {
        const top = child.getBoundingClientRect().top + window.scrollY - 130;
        window.scrollTo({ top, behavior: "smooth" });
      }
    } else if (view === "card") {
      setCardIndex(idx);
    }
  }, [view]);

  const handleJumpSubmit = () => {
    const num = parseInt(idxInput, 10);
    if (!isNaN(num) && num >= 1 && num <= filtered.length) {
      scrollToIndex(num - 1);
    }
    setEditingIdx(false);
  };

  useEffect(() => {
    if (editingIdx) jumpInputRef.current?.focus();
  }, [editingIdx]);

  const handleReset = () => {
    setShuffled(false);
    setShuffleOrder([]);
    setStarredOnly(false);
    setCardIndex(0);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (view === "card") {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          setCardIndex((p) => Math.min(p + 1, filtered.length - 1));
        }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          setCardIndex((p) => Math.max(p - 1, 0));
        }
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [view, filtered.length]);

  useEffect(() => {
    setCardIndex(0);
  }, [filtered.length]);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="bg-glow"></div>
      <Navbar />

      <header className="sticky top-12 z-40 bg-background/80 backdrop-blur-2xl border-b border-border/60">
        <div className="mx-auto max-w-[1200px] px-6 py-2.5">
          <div className="flex items-center gap-3">
            {/* View toggle */}
            <div className="flex items-center rounded-lg bg-muted/60 p-0.5">
              <button
                onClick={() => setView("list")}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-all duration-200 ${
                  view === "list"
                    ? "bg-card text-foreground shadow-sm shadow-black/20"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <List className="h-3.5 w-3.5" strokeWidth={1.5} />
                List
              </button>
              <button
                onClick={() => setView("card")}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-all duration-200 ${
                  view === "card"
                    ? "bg-card text-foreground shadow-sm shadow-black/20"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Layers className="h-3.5 w-3.5" strokeWidth={1.5} />
                Cards
              </button>
            </div>

            <div className="h-3.5 w-px bg-border/60" />

            <div className="flex items-center gap-0.5">
              <ToolbarBtn
                active={starredOnly}
                onClick={() => {
                  setStarredOnly(!starredOnly);
                  setCardIndex(0);
                }}
                icon={<Star className="h-3.5 w-3.5" strokeWidth={1.5} />}
                label={`Starred (${starred.size})`}
              />
              <ToolbarBtn
                onClick={handleShuffle}
                icon={<Shuffle className="h-3.5 w-3.5" strokeWidth={1.5} />}
                label="Shuffle"
              />
              <ToolbarBtn
                onClick={handleReset}
                icon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />}
                label="Reset"
              />
            </div>

            {editingIdx ? (
              <form
                onSubmit={(e) => { e.preventDefault(); handleJumpSubmit(); }}
                className="ml-auto flex items-center gap-1"
              >
                <input
                  ref={jumpInputRef}
                  type="number"
                  min={1}
                  max={filtered.length}
                  value={idxInput}
                  onChange={(e) => setIdxInput(e.target.value)}
                  onBlur={handleJumpSubmit}
                  className="h-6 w-14 rounded-md border border-border bg-muted/50 px-1.5 text-center text-[11px] font-medium tabular-nums text-foreground outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/20"
                />
                <span className="text-[11px] text-muted-foreground">/ {filtered.length.toLocaleString()}</span>
              </form>
            ) : (
              <button
                onClick={() => {
                  const current = view === "card" ? cardIndex + 1 : Math.min(visibleIndex + 1, filtered.length);
                  setIdxInput(String(current));
                  setEditingIdx(true);
                }}
                className="ml-auto flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                title="Click to jump to a question"
              >
                <span className="text-foreground">{view === "card" ? cardIndex + 1 : Math.min(visibleIndex + 1, filtered.length)}</span>
                <span className="opacity-40">/</span>
                <span>{filtered.length.toLocaleString()}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-8 relative z-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-40 text-center animate-fade-in">
            <Loader2 className="mb-4 h-8 w-8 text-muted-foreground animate-spin" strokeWidth={1.5} />
            <p className="text-[15px] font-medium text-muted-foreground">
              Loading questions...
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 text-center animate-fade-in">
            <Search className="mb-4 h-8 w-8 text-[#444]" strokeWidth={1.5} />
            <p className="text-[15px] font-medium text-[#888]">
              No questions found.
            </p>
          </div>
        ) : view === "list" ? (
          <ListView
            allQuestions={allQuestions}
            filtered={filtered}
            starred={starred}
            toggleStar={toggleStar}
            listRef={listRef}
          />
        ) : (
          <CardView
            allQuestions={allQuestions}
            filtered={filtered}
            cardIndex={cardIndex}
            setCardIndex={setCardIndex}
            starred={starred}
            toggleStar={toggleStar}
          />
        )}
        <div className="h-32" />
      </main>
    </div>
  );
}

function ListView({
  allQuestions,
  filtered,
  starred,
  toggleStar,
  listRef,
}: {
  allQuestions: MCQQuestion[];
  filtered: number[];
  starred: Set<number>;
  toggleStar: (idx: number) => void;
  listRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div ref={listRef} className="space-y-4">
      {filtered.map((qIdx) => {
        const item = allQuestions[qIdx];
        if (!item.question) return null;
        const isStar = starred.has(qIdx);

        return (
          <div
            key={item.id}
            className="group relative overflow-hidden rounded-lg border border-border bg-card p-5 transition-colors duration-200 hover:border-muted-foreground/30 hover:bg-muted/30"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-muted text-[10px] font-medium text-muted-foreground mt-0.5">
                {item.id}
              </span>
              <div className="flex-1">
                <p className="text-[14px] font-medium leading-[1.5] text-foreground mb-4">
                  {item.question}
                </p>
                
                <div className="space-y-3">
                  <div className="relative pl-3">
                    <div className="absolute left-0 top-0 bottom-0 w-[2px] rounded-full bg-success/60"></div>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-success/80 mb-0.5">
                      Answer
                    </p>
                    <p className="text-[13px] leading-relaxed text-foreground">
                      {item.answer}
                    </p>
                  </div>

                  <div className="relative pl-3">
                    <div className="absolute left-0 top-0 bottom-0 w-[2px] rounded-full bg-muted-foreground/30"></div>
                    <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-0.5">
                      Explanation
                    </p>
                    <p className="text-[13px] leading-relaxed text-muted-foreground/80">
                      {item.explanation}
                    </p>
                  </div>
                </div>
              </div>
              
              <button
                onClick={() => toggleStar(qIdx)}
                className={`mt-0.5 shrink-0 rounded-md p-1 transition-all duration-200 ${
                  isStar
                    ? "text-primary"
                    : "text-transparent group-hover:text-muted-foreground hover:bg-muted"
                }`}
              >
                <Star className={`h-4 w-4 ${isStar ? "fill-current" : ""}`} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function CardView({
  allQuestions,
  filtered,
  cardIndex,
  setCardIndex,
  starred,
  toggleStar,
}: {
  allQuestions: MCQQuestion[];
  filtered: number[];
  cardIndex: number;
  setCardIndex: (v: number | ((p: number) => number)) => void;
  starred: Set<number>;
  toggleStar: (idx: number) => void;
}) {
  const safeIndex = Math.min(cardIndex, filtered.length - 1);
  const qIdx = filtered[safeIndex];
  const item = allQuestions[qIdx];
  const isStar = starred.has(qIdx);

  if (!item) return null;

  return (
    <div className="flex flex-col items-center pt-8 animate-fade-in">
      {/* Card */}
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl border border-border bg-card p-12 transition-all duration-300">
        {/* Subtle glass reflection */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.1] to-transparent" />

        <div className="relative z-10">
          <div className="mb-10 flex items-center gap-4">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-black">
              {item.id}
            </span>
            <h2 className="flex-1 text-[20px] md:text-[24px] font-medium leading-[1.4] tracking-tight text-white">
              {item.question}
            </h2>
            <button
              onClick={() => toggleStar(qIdx)}
              className={`shrink-0 rounded-md p-1.5 transition-all duration-200 ${
                isStar
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Star className={`h-4 w-4 ${isStar ? "fill-current" : ""}`} strokeWidth={1.5} />
            </button>
          </div>

          <div className="space-y-6 max-w-2xl mx-auto">
            <div className="relative pl-5">
              <div className="absolute left-0 top-0 bottom-0 w-1 rounded-full bg-success/50"></div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-success/70">
                Answer
              </p>
              <p className="text-[16px] leading-relaxed text-foreground">
                {item.answer}
              </p>
            </div>

            <div className="relative pl-5">
              <div className="absolute left-0 top-0 bottom-0 w-1 rounded-full bg-white/10"></div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-[#666]">
                Explanation
              </p>
              <p className="text-[15px] leading-relaxed text-[#999]">
                {item.explanation}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="mt-10 flex items-center justify-between w-full max-w-3xl">
        <button
          disabled={safeIndex <= 0}
          onClick={() => setCardIndex((p) => Math.max(p - 1, 0))}
          className="group flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-5 text-[12px] font-medium text-muted-foreground transition-all duration-200 hover:border-muted-foreground/30 hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:pointer-events-none"
        >
          <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={1.5} />
          Previous
        </button>

        <div className="flex items-center gap-1.5 text-muted-foreground font-mono text-[10px] tracking-widest">
          <kbd className="rounded bg-muted px-1 py-0.5">&larr;</kbd> NAV <kbd className="rounded bg-muted px-1 py-0.5">&rarr;</kbd>
        </div>

        <button
          disabled={safeIndex >= filtered.length - 1}
          onClick={() => setCardIndex((p) => Math.min(p + 1, filtered.length - 1))}
          className="group flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-5 text-[12px] font-medium text-muted-foreground transition-all duration-200 hover:border-muted-foreground/30 hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:pointer-events-none"
        >
          Next
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

function ToolbarBtn({
  active,
  onClick,
  icon,
  label,
}: {
  active?: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12px] font-medium transition-all duration-200 ${
        active
          ? "bg-white text-black"
          : "text-[#888] hover:bg-white/[0.04] hover:text-white"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

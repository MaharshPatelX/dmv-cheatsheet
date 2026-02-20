"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import Navbar from "@/components/navbar";
import {
  ClipboardCheck,
  Clock,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trophy,
  AlertTriangle,
  Info,
  Play,
  Timer,
  TimerOff,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useStateContext } from "@/components/state-provider";
import type { MCQQuestion } from "@/data/states";

const PASS_PERCENT = 80;
const EXAM_DURATION_MINUTES = 30;

type ExamState = "setup" | "active" | "review";

interface ExamAnswer {
  questionIdx: number;
  selected: number | null;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleOptions(q: MCQQuestion): { options: string[]; correctIdx: number } {
  const correctAnswer = q.options[q.correct];
  const shuffled = shuffleArray(q.options);
  return {
    options: shuffled,
    correctIdx: shuffled.indexOf(correctAnswer),
  };
}

export default function ExamPage() {
  const { questions: allQuestions, loading } = useStateContext();
  const EXAM_SIZE = Math.min(30, allQuestions.length);

  const [examState, setExamState] = useState<ExamState>("setup");
  const [timerEnabled, setTimerEnabled] = useState(true);
  const [examQuestions, setExamQuestions] = useState<MCQQuestion[]>([]);
  const [shuffledOptions, setShuffledOptions] = useState<
    { options: string[]; correctIdx: number }[]
  >([]);
  const [answers, setAnswers] = useState<ExamAnswer[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION_MINUTES * 60);
  const [reviewFilter, setReviewFilter] = useState<"all" | "wrong" | "correct">("all");
  const [confirmModal, setConfirmModal] = useState<{
    message: string;
    onConfirm: () => void;
  } | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setExamState("setup");
    setExamQuestions([]);
    setShuffledOptions([]);
    setAnswers([]);
    setCurrentQ(0);
  }, [allQuestions]);

  const startExam = useCallback(() => {
    const size = Math.min(30, allQuestions.length);
    const picked = shuffleArray(allQuestions).slice(0, size);
    const shuffled = picked.map(shuffleOptions);
    setExamQuestions(picked);
    setShuffledOptions(shuffled);
    setAnswers(picked.map((_, i) => ({ questionIdx: i, selected: null })));
    setCurrentQ(0);
    setTimeLeft(EXAM_DURATION_MINUTES * 60);
    setExamState("active");
  }, [allQuestions]);

  const submitExam = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setExamState("review");
  }, []);

  useEffect(() => {
    if (examState === "active" && timerEnabled) {
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) { submitExam(); return 0; }
          return t - 1;
        });
      }, 1000);
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }
  }, [examState, timerEnabled, submitExam]);

  const selectAnswer = (optionIdx: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentQ] = { ...next[currentQ], selected: optionIdx };
      return next;
    });
  };

  const score = useMemo(() => {
    let correct = 0;
    answers.forEach((a, i) => {
      if (a.selected === shuffledOptions[i]?.correctIdx) correct++;
    });
    return correct;
  }, [answers, shuffledOptions]);

  const answeredCount = answers.filter((a) => a.selected !== null).length;
  const totalQ = examQuestions.length;
  const passed = totalQ > 0 ? (score / totalQ) * 100 >= PASS_PERCENT : false;

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    if (examState !== "active") return;
    const numOptions = shuffledOptions[currentQ]?.options.length ?? 4;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setCurrentQ((p) => Math.min(p + 1, examQuestions.length - 1));
      else if (e.key === "ArrowLeft") setCurrentQ((p) => Math.max(p - 1, 0));
      else if (e.key >= "1" && e.key <= String(numOptions)) selectAnswer(parseInt(e.key) - 1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [examState, currentQ, examQuestions.length, shuffledOptions]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background relative overflow-hidden">
        <div className="bg-glow"></div>
        <Navbar />
        <div className="flex flex-col items-center justify-center py-40 animate-fade-in">
          <Loader2 className="mb-4 h-8 w-8 text-muted-foreground animate-spin" strokeWidth={1.5} />
          <p className="text-[15px] font-medium text-muted-foreground">Loading questions...</p>
        </div>
      </div>
    );
  }

  if (examState === "setup") {
    return (
      <div className="min-h-screen bg-background relative overflow-hidden">
        <div className="bg-glow"></div>
        <Navbar />
        <SetupScreen timerEnabled={timerEnabled} setTimerEnabled={setTimerEnabled} startExam={startExam} examSize={EXAM_SIZE} />
      </div>
    );
  }

  if (examState === "review") {
    return (
      <div className="min-h-screen bg-background relative overflow-hidden">
        <div className="bg-glow"></div>
        <Navbar />
        <ReviewScreen
          examQuestions={examQuestions}
          shuffledOptions={shuffledOptions}
          answers={answers}
          score={score}
          passed={passed}
          reviewFilter={reviewFilter}
          setReviewFilter={setReviewFilter}
          onRetryAll={startExam}
          onExit={() => setExamState("setup")}
        />
      </div>
    );
  }

  const q = examQuestions[currentQ];
  const opts = shuffledOptions[currentQ];
  const selected = answers[currentQ]?.selected;

  if (!q || !opts) return null;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="bg-glow"></div>
      
      {/* Top bar */}
      <div className="sticky top-0 z-40 bg-background/80 backdrop-blur-2xl border-b border-border">
        <div className="mx-auto max-w-[1200px] px-6 py-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-[13px] font-semibold tabular-nums tracking-tight text-foreground">
                {currentQ + 1}
                <span className="text-muted-foreground font-normal"> / {totalQ}</span>
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">
                {answeredCount} answered
              </span>
            </div>

            <div className="flex items-center gap-4">
              {timerEnabled && (
                <div className={`flex items-center gap-1.5 text-[12px] font-mono font-medium ${
                  timeLeft < 300 ? "text-red-400" : "text-muted-foreground"
                }`}>
                  <Clock className="h-3 w-3" strokeWidth={2} />
                  {formatTime(timeLeft)}
                </div>
              )}
              <div className="h-3.5 w-px bg-border/60" />
              <button
                onClick={() => setConfirmModal({
                  message: "Exit exam? Your progress will be lost.",
                  onConfirm: () => {
                    if (timerRef.current) clearInterval(timerRef.current);
                    setExamState("setup");
                    setConfirmModal(null);
                  },
                })}
                className="px-2 py-1 text-[12px] font-medium text-muted-foreground transition-all duration-200 hover:text-foreground"
              >
                Exit
              </button>
              <button
                onClick={() => {
                  const unanswered = answers.filter((a) => a.selected === null).length;
                  const msg = unanswered > 0
                    ? `You have ${unanswered} unanswered question${unanswered > 1 ? "s" : ""}. Submit anyway?`
                    : "Submit your exam?";
                  setConfirmModal({ message: msg, onConfirm: () => { submitExam(); setConfirmModal(null); } });
                }}
                className="rounded bg-foreground px-3 py-1 text-[12px] font-medium text-background transition-all duration-200 hover:bg-foreground/90"
              >
                Submit
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex gap-[2px]">
            {Array.from({ length: totalQ }).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentQ(i)}
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                  i === currentQ
                    ? "bg-foreground"
                    : answers[i]?.selected !== null
                    ? "bg-primary"
                    : "bg-muted"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Question card */}
      <main className="mx-auto max-w-[1200px] px-6 py-12 animate-fade-in relative z-10">
        <div className="relative mx-auto max-w-3xl overflow-hidden rounded-xl border border-border bg-card p-8 shadow-xl">
          <div className="relative z-10">
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded bg-muted/60 text-[10px] font-bold text-muted-foreground">
                {currentQ + 1}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                Question {currentQ + 1} of {totalQ}
              </span>
            </div>

            <h2 className="mb-10 text-[18px] md:text-[20px] font-medium leading-[1.6] text-foreground">
              {q.question}
            </h2>

            <div className="flex flex-col gap-3">
              {opts.options.map((option, i) => {
                const isSelected = selected === i;
                const letter = String.fromCharCode(65 + i);

                return (
                  <button
                    key={i}
                    onClick={() => selectAnswer(i)}
                    className={`group relative flex items-center gap-4 rounded-md border border-transparent px-4 py-3.5 text-left transition-all duration-200 ${
                      isSelected
                        ? "bg-muted"
                        : "bg-transparent hover:bg-muted/50"
                    }`}
                  >
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded text-[11px] font-medium transition-all duration-200 ${
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground group-hover:text-foreground"
                    }`}>
                      {letter}
                    </span>
                    <span className={`text-[13px] leading-snug transition-colors duration-200 ${
                      isSelected ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                    }`}>
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="mx-auto max-w-3xl mt-8 flex items-center justify-between">
          <button
            disabled={currentQ <= 0}
            onClick={() => setCurrentQ((p) => p - 1)}
            className="group flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-5 text-[12px] font-medium text-muted-foreground transition-all duration-200 hover:border-muted-foreground/30 hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={1.5} />
            Previous
          </button>

          <div className="flex items-center gap-1.5 text-muted-foreground font-mono text-[10px] tracking-widest hidden sm:flex">
            <kbd className="rounded bg-muted px-1 py-0.5">1-{opts.options.length}</kbd> SELECT <span className="mx-1 opacity-30">|</span> <kbd className="rounded bg-muted px-1 py-0.5">&larr;</kbd> <kbd className="rounded bg-muted px-1 py-0.5">&rarr;</kbd> NAV
          </div>

          {currentQ < totalQ - 1 ? (
            <button
              onClick={() => setCurrentQ((p) => p + 1)}
              className="group flex h-10 items-center gap-2 rounded-lg border border-border bg-card px-5 text-[12px] font-medium text-muted-foreground transition-all duration-200 hover:border-muted-foreground/30 hover:bg-muted hover:text-foreground"
            >
              Next
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} />
            </button>
          ) : (
            <button
              onClick={() => {
                const unanswered = answers.filter((a) => a.selected === null).length;
                const msg = unanswered > 0
                  ? `You have ${unanswered} unanswered question${unanswered > 1 ? "s" : ""}. Submit anyway?`
                  : "Submit your exam?";
                setConfirmModal({ message: msg, onConfirm: () => { submitExam(); setConfirmModal(null); } });
              }}
              className="group flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-[12px] font-bold text-primary-foreground transition-all duration-200 hover:bg-primary/90"
            >
              Finish
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" strokeWidth={1.5} />
            </button>
          )}
        </div>

        {/* Question dots */}
        <div className="mx-auto max-w-3xl mt-8 flex flex-wrap justify-center gap-1.5">
          {Array.from({ length: totalQ }).map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentQ(i)}
              className={`flex h-7 w-7 items-center justify-center rounded text-[10px] font-medium transition-all duration-200 ${
                i === currentQ
                  ? "bg-primary text-primary-foreground"
                  : answers[i]?.selected !== null
                  ? "bg-muted text-muted-foreground"
                  : "bg-transparent text-muted-foreground/50 hover:bg-muted/30"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </main>

      {/* Confirm modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="mx-4 w-full max-w-sm rounded-2xl border border-white/[0.1] bg-[#0a0a0a] p-8 shadow-2xl">
            <p className="text-[16px] font-medium leading-relaxed text-white">
              {confirmModal.message}
            </p>
            <div className="mt-8 flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="rounded-md px-4 py-2 text-[13px] font-medium text-[#888] transition-all duration-200 hover:bg-white/[0.05] hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="rounded-md bg-white px-5 py-2 text-[13px] font-bold text-black transition-all duration-200 hover:bg-white/90"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SetupScreen({
  timerEnabled,
  setTimerEnabled,
  startExam,
  examSize,
}: {
  timerEnabled: boolean;
  setTimerEnabled: (v: boolean) => void;
  startExam: () => void;
  examSize: number;
}) {
  const EXAM_SIZE = examSize;
  const { currentState } = useStateContext();
  return (
    <div className="flex min-h-[calc(100vh-56px)] flex-col items-center justify-center px-6 animate-fade-in relative z-10">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <h1 className="text-[28px] font-semibold tracking-tight text-foreground">
            Mock DMV Exam
          </h1>
          <p className="mt-2 text-[14px] text-muted-foreground">
            {currentState.name} Driving Permit Test Simulation
          </p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-8">
          <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
          
          <div className="relative z-10 space-y-2 mb-8">
            <div className="flex items-center gap-5 rounded-xl border border-white/[0.04] bg-white/[0.01] px-5 py-4">
              <ClipboardCheck className="h-5 w-5 shrink-0 text-[#888]" strokeWidth={1.5} />
              <div>
                <p className="text-[14px] font-medium text-white">{EXAM_SIZE} Questions</p>
                <p className="text-[12px] text-[#666]">Randomly selected from pool</p>
              </div>
            </div>
            <div className="flex items-center gap-5 rounded-xl border border-white/[0.04] bg-white/[0.01] px-5 py-4">
              <Trophy className="h-5 w-5 shrink-0 text-[#888]" strokeWidth={1.5} />
              <div>
                <p className="text-[14px] font-medium text-white">{PASS_PERCENT}% to Pass</p>
                <p className="text-[12px] text-[#666]">
                  Need {Math.ceil(EXAM_SIZE * PASS_PERCENT / 100)} out of {EXAM_SIZE} correct
                </p>
              </div>
            </div>
            <div className="flex items-center gap-5 rounded-xl border border-white/[0.04] bg-white/[0.01] px-5 py-4">
              <Clock className="h-5 w-5 shrink-0 text-[#888]" strokeWidth={1.5} />
              <div>
                <p className="text-[14px] font-medium text-white">{EXAM_DURATION_MINUTES} Minutes</p>
                <p className="text-[12px] text-[#666]">Auto-submits when time runs out</p>
              </div>
            </div>
          </div>

          <div className="relative z-10 mb-8 flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-5 py-4">
            <div className="flex items-center gap-3">
              {timerEnabled ? (
                <Timer className="h-5 w-5 text-white" strokeWidth={1.5} />
              ) : (
                <TimerOff className="h-5 w-5 text-[#555]" strokeWidth={1.5} />
              )}
              <span className="text-[14px] font-medium text-white">Timer</span>
            </div>
            <button
              onClick={() => setTimerEnabled(!timerEnabled)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-300 ${
                timerEnabled ? "bg-white" : "bg-white/[0.1]"
              }`}
            >
              <span className={`inline-block h-4 w-4 rounded-full bg-black shadow-md transition-transform duration-300 ${
                timerEnabled ? "translate-x-6" : "translate-x-1"
              }`} />
            </button>
          </div>

          <button
            onClick={startExam}
            className="relative z-10 flex w-full items-center justify-center gap-2.5 rounded-xl bg-white py-4 text-[14px] font-bold text-black transition-all duration-300 hover:bg-white/90"
          >
            <Play className="h-4 w-4" fill="currentColor" />
            Start Exam
          </button>
        </div>
      </div>
    </div>
  );
}

function ReviewScreen({
  examQuestions,
  shuffledOptions,
  answers,
  score,
  passed,
  reviewFilter,
  setReviewFilter,
  onRetryAll,
  onExit,
}: {
  examQuestions: MCQQuestion[];
  shuffledOptions: { options: string[]; correctIdx: number }[];
  answers: ExamAnswer[];
  score: number;
  passed: boolean;
  reviewFilter: "all" | "wrong" | "correct";
  setReviewFilter: (v: "all" | "wrong" | "correct") => void;
  onRetryAll: () => void;
  onExit: () => void;
}) {
  const total = examQuestions.length;
  const percent = Math.round((score / total) * 100);
  const wrong = total - score;

  const filteredIndices = useMemo(() => {
    return Array.from({ length: total })
      .map((_, i) => i)
      .filter((i) => {
        const isCorrect = answers[i]?.selected === shuffledOptions[i]?.correctIdx;
        if (reviewFilter === "wrong") return !isCorrect;
        if (reviewFilter === "correct") return isCorrect;
        return true;
      });
  }, [total, answers, shuffledOptions, reviewFilter]);

  return (
    <div className="min-h-screen bg-background relative z-10">
      <main className="mx-auto max-w-[800px] px-6 py-12 animate-fade-in">
        {/* Score card */}
        <div className="mb-10 rounded-2xl border border-border bg-card p-10 text-center shadow-xl">
          <h1 className="text-[48px] font-bold tracking-tight text-foreground mb-1">
            {percent}%
          </h1>
          <p className="text-[16px] font-medium text-muted-foreground mb-6">
            {passed ? "You Passed" : "Keep Studying"}
          </p>
          <div className="flex items-center justify-center gap-4 text-[11px] font-mono tracking-widest uppercase text-muted-foreground">
            <span>{score} Correct</span>
            <span className="opacity-30">|</span>
            <span>{wrong} Wrong</span>
          </div>

          <div className="mt-8 flex justify-center gap-3">
            <button
              onClick={onExit}
              className="flex h-10 items-center gap-2 rounded-full border border-muted-foreground/30 bg-transparent px-6 text-[12px] font-medium text-muted-foreground transition-all duration-200 hover:border-muted-foreground/50 hover:text-foreground"
            >
              Exit
            </button>
            <button
              onClick={onRetryAll}
              className="flex h-10 items-center gap-2 rounded-full bg-foreground px-6 text-[12px] font-bold text-background transition-all duration-200 hover:bg-foreground/90"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
              New Exam
            </button>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="mb-8 flex items-center justify-center gap-2">
          {(["all", "wrong", "correct"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setReviewFilter(f)}
              className={`rounded-full px-5 py-2 text-[12px] font-medium transition-all duration-200 ${
                reviewFilter === f
                  ? "bg-foreground text-background"
                  : "border border-border bg-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              {f === "all" ? `All (${total})` : f === "wrong" ? `Wrong (${wrong})` : `Correct (${score})`}
            </button>
          ))}
        </div>

        {/* Questions review */}
        <div className="space-y-4">
          {filteredIndices.map((i) => {
            const q = examQuestions[i];
            const opts = shuffledOptions[i];
            const userAnswer = answers[i]?.selected;
            const isCorrect = userAnswer === opts.correctIdx;

            return (
              <div
                key={i}
                className="rounded-xl border border-border bg-card p-6 transition-colors duration-200 hover:border-muted-foreground/30"
              >
                <div className="mb-5 flex items-start gap-3">
                  <span className={`mt-0.5 flex shrink-0 items-center justify-center ${
                    isCorrect ? "text-success" : "text-red-500"
                  }`}>
                    {isCorrect ? <CheckCircle2 className="h-4 w-4" strokeWidth={2} /> : <XCircle className="h-4 w-4" strokeWidth={2} />}
                  </span>
                  <p className="text-[14px] font-medium leading-relaxed text-foreground">
                    {q.question}
                  </p>
                </div>

                <div className="ml-7 flex flex-col gap-2">
                  {opts.options.map((opt, oi) => {
                    const isUserPick = userAnswer === oi;
                    const isRight = oi === opts.correctIdx;

                    let textStyle = "text-muted-foreground/60";
                    let dotStyle = "border-border bg-transparent";
                    
                    if (isRight) {
                      textStyle = "text-foreground font-medium";
                      dotStyle = "border-success bg-success";
                    } else if (isUserPick && !isRight) {
                      textStyle = "text-red-500/70 line-through";
                      dotStyle = "border-red-500 bg-red-500";
                    } else if (isUserPick && isRight) {
                      dotStyle = "border-success bg-success";
                    }

                    return (
                      <div key={oi} className={`flex items-start gap-3 text-[13px] ${textStyle}`}>
                        <div className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full border ${dotStyle}`} />
                        <span className="leading-snug">{opt}</span>
                      </div>
                    );
                  })}
                </div>

                {!isCorrect && (
                  <div className="ml-7 mt-5 border-l-[2px] border-border pl-4">
                    <p className="mb-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      Explanation
                    </p>
                    <p className="text-[13px] leading-relaxed text-muted-foreground/80">
                      {q.explanation}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="h-20" />
      </main>
    </div>
  );
}

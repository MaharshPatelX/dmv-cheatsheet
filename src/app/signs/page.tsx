"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import Image from "next/image";
import Navbar from "@/components/navbar";
import { Search, Filter, X, ChevronLeft, ChevronRight } from "lucide-react";
import signsData from "@/data/roadsigns.json";

interface RoadSign {
  id: number;
  name: string;
  category: string;
  categoryDescription: string;
  image: string;
}

const allSigns: RoadSign[] = signsData as RoadSign[];

const uniqueSigns = allSigns.filter(
  (sign, idx, arr) => arr.findIndex((s) => s.image === sign.image) === idx
);

const CATEGORIES = [
  "All",
  ...Array.from(new Set(uniqueSigns.map((s) => s.category))),
];

export default function SignsPage() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filtered = useMemo(() => {
    return uniqueSigns.filter((sign) => {
      const matchesCategory =
        activeCategory === "All" || sign.category === activeCategory;
      const matchesSearch =
        !search || sign.name.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  const categoryDescription = useMemo(() => {
    if (activeCategory === "All") return null;
    return uniqueSigns.find((s) => s.category === activeCategory)
      ?.categoryDescription;
  }, [activeCategory]);

  const goNext = useCallback(() => {
    setLightboxIdx((prev) =>
      prev !== null && prev < filtered.length - 1 ? prev + 1 : prev
    );
  }, [filtered.length]);

  const goPrev = useCallback(() => {
    setLightboxIdx((prev) =>
      prev !== null && prev > 0 ? prev - 1 : prev
    );
  }, []);

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "Escape") closeLightbox();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxIdx, goNext, goPrev, closeLightbox]);

  useEffect(() => {
    if (lightboxIdx !== null) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [lightboxIdx]);

  const lightboxSign = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="bg-glow"></div>
      <Navbar />

      <header className="sticky top-12 z-40 bg-background/80 backdrop-blur-2xl border-b border-border/60">
        <div className="mx-auto max-w-[1200px] px-6 py-2.5">
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 rounded-lg bg-muted/40 px-3 py-1.5 flex-1 min-w-[180px] max-w-xs">
              <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0" strokeWidth={1.5} />
              <input
                type="text"
                placeholder="Search signs..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="bg-transparent text-[12px] text-foreground placeholder:text-muted-foreground outline-none w-full"
              />
            </div>

            <div className="h-3.5 w-px bg-border/60 hidden sm:block" />

            <div className="flex items-center gap-1 flex-wrap">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-md px-3 py-1.5 text-[11px] font-medium transition-all duration-200 ${
                    activeCategory === cat
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <span className="ml-auto text-[11px] font-medium tabular-nums text-muted-foreground">
              {filtered.length} signs
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-8 relative z-10">
        {categoryDescription && (
          <div className="mb-8 rounded-xl border border-border/60 bg-card/50 px-6 py-4">
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              {categoryDescription}
            </p>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-40 text-center animate-fade-in">
            <Filter className="mb-4 h-8 w-8 text-[#444]" strokeWidth={1.5} />
            <p className="text-[15px] font-medium text-[#888]">
              No signs found.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filtered.map((sign, idx) => (
              <div
                key={sign.id}
                onClick={() => setLightboxIdx(idx)}
                className="group relative flex flex-col items-center rounded-2xl border border-border bg-card p-8 transition-all duration-200 hover:border-muted-foreground/30 hover:bg-muted/30 cursor-pointer"
              >
                <div className="relative mb-6 flex h-40 w-40 items-center justify-center">
                  <Image
                    src={`/road-signs/${sign.image}`}
                    alt={sign.name}
                    width={160}
                    height={160}
                    className="object-contain transition-transform duration-200 group-hover:scale-110"
                  />
                </div>
                <p className="text-center text-[15px] font-medium leading-snug text-foreground">
                  {sign.name}
                </p>
                <span className="mt-2.5 text-center text-[11px] font-medium uppercase tracking-wider text-muted-foreground/60">
                  {sign.category.replace(" Signs", "")}
                </span>
              </div>
            ))}
          </div>
        )}
        <div className="h-32" />
      </main>

      {lightboxSign && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-fade-in"
          onClick={closeLightbox}
        >
          <button
            onClick={(e) => { e.stopPropagation(); closeLightbox(); }}
            className="absolute top-6 right-6 rounded-full p-2 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-6 w-6" strokeWidth={1.5} />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); goPrev(); }}
            disabled={lightboxIdx <= 0}
            className="absolute left-4 md:left-8 rounded-full p-3 text-white/60 transition-all hover:bg-white/10 hover:text-white disabled:opacity-20 disabled:pointer-events-none"
          >
            <ChevronLeft className="h-8 w-8" strokeWidth={1.5} />
          </button>

          <div
            className="flex flex-col items-center gap-8 px-16"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-[50vh] w-[80vw] max-w-[500px] items-center justify-center">
              <Image
                src={`/road-signs/${lightboxSign.image}`}
                alt={lightboxSign.name}
                width={500}
                height={500}
                className="object-contain drop-shadow-2xl w-full h-full"
              />
            </div>
            <div className="text-center">
              <p className="text-[22px] md:text-[28px] font-semibold text-white">
                {lightboxSign.name}
              </p>
              <p className="mt-2 text-[13px] font-medium uppercase tracking-widest text-white/40">
                {lightboxSign.category}
              </p>
              <p className="mt-1 text-[12px] font-mono text-white/30">
                {lightboxIdx + 1} / {filtered.length}
              </p>
            </div>
          </div>

          <button
            onClick={(e) => { e.stopPropagation(); goNext(); }}
            disabled={lightboxIdx >= filtered.length - 1}
            className="absolute right-4 md:right-8 rounded-full p-3 text-white/60 transition-all hover:bg-white/10 hover:text-white disabled:opacity-20 disabled:pointer-events-none"
          >
            <ChevronRight className="h-8 w-8" strokeWidth={1.5} />
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { BookOpen, ClipboardCheck, ChevronDown, MapPin, TriangleAlert } from "lucide-react";
import { useStateContext } from "@/components/state-provider";
import { STATES } from "@/data/states";

const NAV_ITEMS = [
  { href: "/", label: "Learn", icon: BookOpen },
  { href: "/exam", label: "Exam", icon: ClipboardCheck },
  { href: "/signs", label: "Signs", icon: TriangleAlert },
];

export default function Navbar() {
  const pathname = usePathname();
  const { currentState, setStateSlug } = useStateContext();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  const filteredStates = STATES.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.abbr.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-2xl border-b border-border/60">
      <div className="mx-auto flex h-12 max-w-[1200px] items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[14px] font-semibold tracking-tight text-foreground">
                {currentState.abbr} DMV
              </span>
              <span className="text-[11px] font-medium text-primary">
                2026
              </span>
            </div>
          </Link>

          <div ref={dropdownRef} className="relative">
            <button
              onClick={() => setOpen(!open)}
              className="flex items-center gap-1.5 rounded-md border border-border/60 bg-muted/40 px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-all duration-200 hover:bg-muted hover:text-foreground"
            >
              <MapPin className="h-3 w-3" strokeWidth={1.5} />
              {currentState.name}
              <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${open ? "rotate-180" : ""}`} strokeWidth={1.5} />
            </button>

            {open && (
              <div className="absolute left-0 top-full mt-1.5 w-64 rounded-xl border border-border bg-card shadow-2xl shadow-black/40 animate-fade-in overflow-hidden z-[100]">
                <div className="p-2 border-b border-border/60">
                  <input
                    ref={searchRef}
                    type="text"
                    placeholder="Search state..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-md bg-muted/50 px-3 py-1.5 text-[12px] text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary/30"
                  />
                </div>
                <div className="max-h-72 overflow-y-auto p-1">
                  {filteredStates.map((s) => (
                    <button
                      key={s.slug}
                      onClick={() => {
                        setStateSlug(s.slug);
                        setOpen(false);
                        setSearch("");
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[12px] transition-all duration-150 ${
                        s.slug === currentState.slug
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                    >
                      <span className="w-6 text-center text-[10px] font-mono font-medium opacity-60">
                        {s.abbr}
                      </span>
                      {s.name}
                    </button>
                  ))}
                  {filteredStates.length === 0 && (
                    <p className="px-3 py-4 text-center text-[12px] text-muted-foreground">
                      No states found
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-all duration-200 ${
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.5} />
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

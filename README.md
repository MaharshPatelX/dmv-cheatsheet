# DMV Cheat Sheet 2026

A study app for the DMV driving permit & license exam — **all 50 US states + DC** — built with Next.js, Tailwind CSS, and Lucide icons. Dark theme inspired by Cursor IDE.

## Features

### State Selector
- **51 states/territories** — switch between any US state from the navbar dropdown
- **Searchable** — filter by state name or abbreviation
- **Persistent** — remembers your selected state across sessions

### Learn Page (`/`)
- Questions with answers and explanations displayed inline
- **List view** — scroll through all questions with answers/explanations always visible
- **Card view** — flashcard-style, one question at a time with arrow key navigation
- **Star/bookmark** questions for later review
- **Shuffle** to randomize question order
- **Jump to any question** — click the counter to type a number and jump directly
- **Persistent position** — card view remembers where you left off across refreshes

### Exam Page (`/exam`)
- **30 random MCQ questions** from the selected state's question pool
- **3-4 options per question**, shuffled every attempt
- **Optional 30-minute timer** with auto-submit
- **Keyboard shortcuts** — number keys to select, arrow keys to navigate
- **80% pass threshold** (24/30 correct)
- **Score screen** with pass/fail result
- **Review all answers** — filter by All / Wrong / Correct, with explanations for wrong answers

### Road Signs Page (`/signs`)
- **108 unique road signs** with locally stored SVG images
- **3 categories** — Warning Signs, Regulatory Signs, Guide/Informational Signs
- **Search & filter** by name or category
- **Lightbox gallery** — click any sign to view full size, swipe with arrow keys

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **Lucide React** (icons)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Learn page (list + card view)
│   ├── exam/
│   │   └── page.tsx          # Exam page (MCQ test)
│   ├── signs/
│   │   └── page.tsx          # Road signs gallery
│   ├── layout.tsx            # Root layout + StateProvider
│   └── globals.css           # Dark theme + Tailwind config
├── components/
│   ├── navbar.tsx            # Navigation bar + state selector
│   └── state-provider.tsx    # React context for state selection
├── data/
│   ├── states/
│   │   ├── index.ts          # State list, types, lazy-loading
│   │   ├── texas.json        # Texas questions
│   │   ├── california.json   # California questions
│   │   └── ... (51 state files)
│   └── roadsigns.json        # 108 road signs metadata
├── lib/
│   └── utils.ts              # cn() utility
public/
└── road-signs/               # 108 SVG road sign images
```

## Data Format

### State question files (`states/*.json`)
```json
{
  "id": 1,
  "question": "What does a flashing red light mean?",
  "answer": "Stop completely and yield",
  "options": ["Speed up", "Stop completely and yield", "Slow down"],
  "correct": 1,
  "explanation": "A flashing red light means you must stop..."
}
```

### Road signs (`roadsigns.json`)
```json
{
  "id": 1,
  "name": "Stop sign",
  "category": "Regulatory Signs",
  "categoryDescription": "Regulatory signs inform drivers of...",
  "image": "stop-sign.svg",
  "imageUrl": "https://permittestpractice.com/road-signs-icons/stop-sign.svg"
}
```

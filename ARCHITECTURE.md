# Architecture

## Data Flow (Plain-English Input to Shareable Report)

```mermaid
flowchart TD
  U["Visitor"] -->|"Plain-English text (<=1500 chars)"| IB["IntakeBox (src/components/IntakeBox.tsx)"]
  IB -->|"POST /api/intake"| API["/api/intake (rate limit 5/hr, cap 500/day, 10s timeout)"]
  API -->|"GEMINI_API_KEY (server-only)"| GEM["Gemini 2.0 Flash (JSON-only)"]
  GEM -->|"Validated by IntakeResultSchema"| RS["ReviewScreen (inferred fields highlighted)"]
  API -->|"On any failure"| WF["WorkloadForm (manual fallback + localStorage)"]
  RS -->|"User confirms"| ENG["optimizeWorkload() (src/lib/engine.ts)"]
  WF -->|"User submits"| ENG
  ENG -->|"Deterministic report"| RV["ResultsView + LeverChart"]
  RV -->|"Optional email AFTER results"| SRF["SaveReportForm -> POST /api/leads"]
  SRF -->|"saveReport() + saveLead()"| SB["Supabase (reports & leads, RLS on)"]
  SRF -->|"Transactional email"| RES["Resend API"]
  SB -->|"Public slug (no PII)"| PUB["/r/[slug] + opengraph-image.tsx"]
```

## Stack Reasoning
- **TODO:** Explain why Next.js App Router, TypeScript strict, Zod, Recharts, Supabase, Resend, and Gemini were chosen.

## How LLM Cost and Latency Are Bounded
- **TODO:** Document the 1,500-char limit, 5/hr per-IP rate limit, 500/day global cap (`<$5/day`), and 10-second timeout with manual fallback.

## What Changes at 10,000 Reports/Day
- **TODO:** Describe moving in-memory rate limiting (`src/lib/rate-limit.ts`) to Redis/Upstash, caching, and database indexing/archival.

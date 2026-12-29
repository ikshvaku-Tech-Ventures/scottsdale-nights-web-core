# Scottsdale Nights — Website Concept

A design concept for [Scottsdale Nights](https://scottsdalenights.com), Old Town Scottsdale's lifestyle concierge since 2009.

**Live:** the GitHub Pages URL for this repo (Settings → Pages).

## Highlights
- **The List**: a hairline "velvet rope" entry; guests give a name and the night parts along it.
- **Personal invite links**: `?guest=Sarah&party=8&evening=bachelorette` greets a guest by name, sets party size, and pre-selects their evening itinerary.
- **Concierge (Unified Host Desk)**: a monochrome Ink & Bone slide-over uniting:
  - **Concierge chat** (`src/lux/ConciergeDrawer.tsx` + `src/concierge/conciergeEngine.ts`) grounded in `WEEKLY_EVENTS`, `VENUES`, and `TABLE_TIERS` — parses party size, men/women split, day, occasion, and venues; steers around sold-out rooms; offers the `$150 per guest` hosted table for parties of 4 or fewer; and escalates high-value, custom-signage/hold, hosted-table, and minimum-negotiation requests to Gem Ray.
  - **Live Voice** (`src/lux/LiveVoiceView.tsx` + `src/concierge/voiceEngine.ts`) — browser-native mic amplitude visualizer (`AudioContext` + `AnalyserNode`) with live `SpeechRecognition` transcription, `speechSynthesis` replies, `Mute`, `Switch to chat`, `End`, and a `Sample prompt` fallback when speech APIs are unavailable.
  - **The Evening & Blueprint Floorplan** (`src/lux/BlueprintFloorplan.tsx`) — chronological itinerary, hosted-table matchmaking for small groups, shareable group invite links, and a 4-zone monochrome seating blueprint calculating exact per-guest minimums.
  - **Host Ledger & Android Companion** (`src/concierge/hostSync.ts` + `src/lux/HostMobilePage.tsx`) — live `House Availability` counts synced to the hero `Tonight` line and Concierge steering, pre-filled `sms:` handoff defaulting to demo line `+1 (682) 559-2389` (toggleable to `(480) 772-7613`), and cross-device real-time pairing via `?host=gem&room=<CODE>` over `ntfy.sh` SSE + `BroadcastChannel`.
- **Zero-secret GitHub Pages design**: no API keys are stored in the repository or built into `./dist`. The `Host` view includes an optional `sessionStorage`-only field if you want to paste a Gemini key for a single browser tab.
- **Tonight**: the real weekly lineup, resolved against the visitor's clock (live / doors-in status, or live ledger availability when tracked).
- First-party Scottsdale Nights footage and photography only, with an editorial colour grade.
- Minimal reservation panel (text or email to the host desk) and a searchable index of 110+ partner venues.

## Run locally & test
```bash
npm install
npm test          # Vitest unit & sync integration tests
npx tsc --noEmit  # Strict TypeScript check
npm run build     # Static production bundle in ./dist
npm run dev       # Local dev server
```

## Live 1-on-1 demo (Laptop + Android)
1. Open the GitHub Pages site on your laptop and click **Concierge → Host**.
2. Copy the **Android Host link** (`?host=gem&room=<CODE>`) and open it on your Android phone.
3. On the laptop, tap **Talk to Concierge** (or use the chat/evening planner) to trigger an enquiry — watch it arrive on your phone in real time.
4. Reply on your phone as **Gem Ray** to stream the message directly into the laptop Concierge thread, or toggle **CAKE / Riot House / Casa Amigos** table counts to watch the hero line and AI steering update live.
5. Pre-filled **Open in SMS** buttons default to `+1 (682) 559-2389` and can be toggled to Gem's line `(480) 772-7613` inside `Host`.

## Deploy
Pushing to `main` builds and publishes to GitHub Pages via `.github/workflows/deploy.yml`.
In the repo: **Settings → Pages → Source: GitHub Actions**.

## Adding Instagram reels
Export reels from @scottsdalenights as MP4s into `public/media/ig/` and list them in
`INSTAGRAM_REELS` in `src/data/snMedia.ts`.

---
Concept mockup. All brand assets belong to Scottsdale Nights.


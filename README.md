# Scottsdale Nights — Website Concept

A design concept for [Scottsdale Nights](https://scottsdalenights.com), Old Town Scottsdale's lifestyle concierge since 2009.

**Live:** the GitHub Pages URL for this repo (Settings → Pages).

## Highlights
- **The List**: a hairline "velvet rope" entry; guests give a name and the night parts along it.
- **Personal invite links**: `?guest=Sarah&party=8` greets a guest by name and personalises the site.
- **Tonight**: the real weekly lineup, resolved against the visitor's clock (live / doors-in status).
- First-party Scottsdale Nights footage and photography only, with an editorial colour grade.
- Minimal reservation panel (text or email to the host desk) and a searchable index of 110+ partner venues.

## Run locally
```bash
npm install
npm run dev
```

## Deploy
Pushing to `main` builds and publishes to GitHub Pages via `.github/workflows/deploy.yml`.
In the repo: **Settings → Pages → Source: GitHub Actions**.

## Adding Instagram reels
Export reels from @scottsdalenights as MP4s into `public/media/ig/` and list them in
`INSTAGRAM_REELS` in `src/data/snMedia.ts`.

---
Concept mockup. All brand assets belong to Scottsdale Nights.


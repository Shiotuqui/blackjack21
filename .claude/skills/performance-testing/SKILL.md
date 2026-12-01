---
name: performance-testing
description: "Measure load and runtime performance: Lighthouse, animation frame rate, simulation speed, bundle size. Used by Quinn (qa-engineer)."
---

# Performance testing

| Check | Target | How |
|---|---|---|
| Lighthouse performance / a11y | ≥ 90 / ≥ 95 | `npx lighthouse <url> --preset=desktop` and mobile, headless Chromium (`--chrome-flags="--headless --no-sandbox"`, `CHROME_PATH=/opt/pw-browsers/chromium` if needed) |
| Initial JS | ≤ 200 KB gzip | `vite build` report |
| Dealing animation | ~60 fps, no long tasks > 50ms | Playwright + `PerformanceObserver('longtask')` with 4× CPU throttle via CDP |
| Simulation | 100k hands < 10 s | timed worker run |
Report numbers and the environment used.

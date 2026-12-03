# Changelog

All notable changes to the FitCheck web project will be documented in this file.

## [Unreleased]

### Changed
- Expanded `web/src/data/seedData.ts` with 16 Pakistani eastern-modern closet pieces (chikankari kurta, pishwas, linen co-ord, organza angrakha, block-print kurti & tulip shalwar, raw-silk shirt & culottes, kaftan, cotton-net kalidar, khussay, kolhapuris, potli, jhumkas), 9 outfit combos across Uni/Café Day/Formal, and 8 Pakistani fashion inspo ideas (no pant-shirt outfits).
- Bumped `STORAGE_KEY` to `fitcheck_studio_v2` in `web/src/hooks/useFitCheckStore.ts` so the expanded wardrobe loads automatically.

### Added
- Added root `.gitignore` excluding `node_modules/`, `web/dist/`, Android/Gradle build artifacts, `video/screenshots/`, and `video/*.mp4`.
- Populated `README.md` with project overview, directory layout, setup instructions, and a Proprietary / Closed Source notice.
- Added custom **Style Advisor** (`web/src/utils/styleAdvisor.ts`, `TodayView.tsx`) allowing users to enter any place/occasion and weather to get a wardrobe match or a tailored Pakistani eastern-modern **"Buy This Style"** recommendation (with colour palette swatches, silhouette, fabric, footwear, accessories, and one-tap Save to Inspo).
- Added **Track** tab (`TrackView.tsx`, 5-tab `BottomNav.tsx`) with **Weekly Summary** (last 7 days wears, unique fits, top occasion), **Most-Worn vs Never-Worn** breakdown, and **Wear History** timeline (`wearHistory` in `useFitCheckStore.ts`).
- Converted `web/` into a native Android project using Capacitor (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`) in `android/` (via `android.path: '../android'` in `web/capacitor.config.ts`, `appId: com.nimra.fitcheck`).
- Added `video/capture-screenshots.mjs` (Playwright headless Chrome at 390×844) and `video/render.mjs` using Node.js (`@napi-rs/canvas`) and `ffmpeg` to render an 80-second (1m 20s, 1280x720 @ 30fps, video-only H.264) showcase (`video/fitcheck-showcase.mp4`) featuring kinetic typography, terminal/code motion, real mobile UI screenshots, and wardrobe data charts.
- Created a new mobile-first React + TypeScript + Vite + Tailwind CSS v4 web application in `web/` based on the features in `Android-old/`.
- Implemented an Obsidian Editorial Studio dark theme (`#0B0B0D` canvas, `#141418` surfaces, `#FF4D2A` Signal Vermilion accent) with self-hosted `@fontsource/space-grotesk`, `@fontsource/plus-jakarta-sans`, and `@fontsource/jetbrains-mono` fonts.
- Implemented persistent `localStorage` state (`useFitCheckStore`) seeded with the 6 closet items, 4 fits, and 4 inspo ideas from `Android-old/SeedData`.
- Built 4 mobile-first views with a floating frosted-glass bottom navigation dock (`TodayView`, `ClosetView`, `FitsView`, `InspoView`) and spring-animated bottom-sheet modals (`AddClosetModal`, `AddFitModal`, `AddInspoModal`).
- Added occasion-based outfit suggestions with shuffle rotation, a 7-day "Don't repeat this week" wear tracker (`Wear Today`), category/occasion filters, live colour swatches, and client-side image compression for fit photo uploads.
- Added assert-based unit tests for suggestion, filtering, colour swatch, and 7-day repeat logic (`web/src/utils/fitcheckLogic.test.ts`).

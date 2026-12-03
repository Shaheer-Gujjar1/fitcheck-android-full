# Project Memories

- **Repository Layout:** `Android-old/` is kept intact strictly as the feature reference. The React web clone lives in `web/`, Capacitor's native Android project lives in `android/`, and the Node.js + `ffmpeg` promo video generator lives in `video/`.
- **Capacitor Android:** Configured in `web/capacitor.config.ts` (`appId: com.nimra.fitcheck`, `webDir: dist`, `android.path: '../android'`). Run `npm run build && npx cap sync android` inside `web/` after web edits.
- **Persistence:** `web/src/hooks/useFitCheckStore.ts` persists `closet`, `fits`, `inspo`, and `wearHistory` in `localStorage` under `fitcheck_studio_v3`, seeding from `web/src/data/seedData.ts` on first run.
- **Image Uploads:** Fit photos are resized/compressed client-side to JPEG data URLs (max 900px) in `web/src/utils/imageHelper.ts` to fit safely within `localStorage` limits.
- **Video Renderer:** `video/capture-screenshots.mjs` captures 5 real mobile screenshots (`390x844` @ 2x DPR) via headless Chrome, and `video/render.mjs` streams 2400 RGBA frames (80s @ 30fps, 1280x720) directly to `ffmpeg` (`-an`, `libx264`, `yuv420p`) to produce `video/fitcheck-showcase.mp4`.
- **Verification:** `npm run build`, `npm run lint`, and `node --experimental-strip-types src/utils/fitcheckLogic.test.ts` run inside `web/`.

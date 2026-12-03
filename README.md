# FitCheck — OOTD & Closet Studio

FitCheck is a mobile-first wardrobe, outfit-of-the-day (OOTD), and style advisor application tailored for Pakistani eastern-modern fashion.

## License & Visibility
**Proprietary / Closed Source — All Rights Reserved.**  
This repository and all associated source code, assets, and documentation are private and confidential. Unauthorized copying, distribution, or modification is prohibited.

## Repository Structure
- `web/` — React + TypeScript + Vite + Tailwind CSS v4 mobile-first web application
- `android/` — Native Android project generated and synced via Capacitor (`com.nimra.fitcheck`)
- `video/` — Node.js + `ffmpeg` showcase video generator script (`render.mjs`)
- `Android-old/` — Legacy Kotlin/XML Android prototype kept for reference

## Local Development
```bash
# Run web app
cd web
npm install
npm run dev

# Build web app & sync Capacitor Android
npm run build
npx cap sync android
```

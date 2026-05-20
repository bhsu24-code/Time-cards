# Work Hours Tracker

A Progressive Web App (PWA) for extracting work hours from timecard photos on your iPhone.

## Features

- **Photo capture** — take a photo or pick from your library
- **Auto-detection** — blue background → ✈️ LAC Avionics; white background → 📦 UPS
- **OCR extraction** — reads date and daily total automatically
- **Base-60 time math** — correct hour/minute arithmetic (no decimal rounding)
- **Weekly report** — grouped by ISO workweek (ending Sunday), per job
- **Deduplication** — re-uploading the same day/job is silently skipped
- **Offline capable** — works after first load via service worker

## Supported Timecard Formats

| Source | Background | Date Format | Looks for |
|--------|-----------|-------------|-----------|
| LAC Avionics | Blue | `MM/DD/YY` | `TOTAL` label |
| UPS | White | `MONTH DD, YYYY` | `Daily Total` label |

## Install on iPhone

1. Open the live URL in **Safari** (Chrome/Firefox won't allow installation)
2. Tap the **Share** button → **Add to Home Screen**
3. Name it **Work Hours** → tap **Add**

It will appear on your home screen and launch full-screen like a native app.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Deploy to GitHub Pages

1. Push this repo to GitHub
2. Go to **Settings → Pages** and set **Source** to **GitHub Actions**
3. Any push to `main` will automatically build and deploy

Your app will be live at `https://<your-username>.github.io/time-cards/`

## Tech Stack

- React 18 + Vite
- Tesseract.js (in-browser OCR)
- Canvas API (background color detection)
- localStorage (persistence + deduplication)
- Service Worker (offline support)

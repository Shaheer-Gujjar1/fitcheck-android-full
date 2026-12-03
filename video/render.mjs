import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// Register self-hosted fonts from web/node_modules/@fontsource
const FONT_PATHS = [
  ['SpaceGrotesk', 'web/node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2'],
  ['SpaceGrotesk', 'web/node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-500-normal.woff2'],
  ['PlusJakarta', 'web/node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff2'],
  ['PlusJakarta', 'web/node_modules/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff2'],
  ['JetBrainsMono', 'web/node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'],
  ['JetBrainsMono', 'web/node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2'],
];

for (const [family, relPath] of FONT_PATHS) {
  const abs = path.join(ROOT, relPath);
  if (fs.existsSync(abs)) {
    GlobalFonts.registerFromPath(abs, family);
  }
}

const WIDTH = 1280;
const HEIGHT = 720;
const FPS = 30;
const DURATION_SEC = 80; // 1 minute 20 seconds
const TOTAL_FRAMES = FPS * DURATION_SEC; // 2400 frames
const OUTPUT_PATH = path.join(__dirname, 'fitcheck-showcase.mp4');

// Color palette matching FitCheck Obsidian Studio
const C = {
  bg: '#0B0B0D',
  surface: '#141418',
  elevated: '#1C1C22',
  border: 'rgba(255, 255, 255, 0.10)',
  borderSoft: 'rgba(255, 255, 255, 0.06)',
  text: '#F4F4F6',
  muted: '#9898A3',
  dim: '#52525B',
  accent: '#FF4D2A',
  accentSoft: 'rgba(255, 77, 42, 0.14)',
  emerald: '#34D399',
  emeraldSoft: 'rgba(52, 211, 153, 0.14)',
  gold: '#F59E0B',
  pink: '#F472B6',
  olive: '#65A30D',
};

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeOutBack = (t) => {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const progress = (t, start, dur) => clamp01((t - start) / dur);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawGridBackground(ctx, t) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const step = 64;
  const driftX = (t * 8) % step;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
  ctx.lineWidth = 1;
  for (let x = -step + driftX; x < WIDTH + step; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }
  for (let y = 0; y < HEIGHT; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }

  const grad = ctx.createRadialGradient(WIDTH * 0.85, HEIGHT * 0.15, 20, WIDTH * 0.85, HEIGHT * 0.15, 420);
  grad.addColorStop(0, 'rgba(255, 77, 42, 0.09)');
  grad.addColorStop(1, 'rgba(255, 77, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function drawHUD(ctx, t, sceneLabel) {
  ctx.save();
  ctx.fillStyle = C.accent;
  ctx.beginPath();
  ctx.arc(48, 36, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = C.text;
  ctx.font = '700 16px SpaceGrotesk, sans-serif';
  ctx.fillText('FITCHECK STUDIO', 64, 42);

  ctx.fillStyle = C.muted;
  ctx.font = '400 13px JetBrainsMono, monospace';
  const sceneText = sceneLabel.toUpperCase();
  ctx.fillText(sceneText, WIDTH - 48 - ctx.measureText(sceneText).width, 41);

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(48, HEIGHT - 28, WIDTH - 96, 3);
  ctx.fillStyle = C.accent;
  ctx.fillRect(48, HEIGHT - 28, (WIDTH - 96) * clamp01(t / DURATION_SEC), 3);

  ctx.fillStyle = C.muted;
  ctx.font = '400 12px JetBrainsMono, monospace';
  const secs = Math.floor(t).toString().padStart(2, '0');
  const tc = `00:${secs} / 01:20`;
  ctx.fillText(tc, 48, HEIGHT - 38);
  ctx.restore();
}

// SCENE 1 (0 - 14s): Kinetic Typography
function drawScene1(ctx, t) {
  const fadeOut = 1 - easeOutCubic(progress(t, 13.2, 0.8));
  ctx.save();
  ctx.globalAlpha = fadeOut;

  if (t < 5.0) {
    const p1 = easeOutCubic(progress(t, 0.3, 0.7));
    const p2 = easeOutCubic(progress(t, 0.9, 0.7));
    const outA = 1 - easeOutCubic(progress(t, 4.0, 0.7));
    ctx.save();
    ctx.globalAlpha *= outA;

    ctx.fillStyle = C.accent;
    ctx.font = '500 15px JetBrainsMono, monospace';
    ctx.fillText('01 // THE DAILY QUESTION', 110, 230 + (1 - p1) * 20);

    ctx.fillStyle = C.text;
    ctx.font = '700 84px SpaceGrotesk, sans-serif';
    ctx.fillText('AAJ KYA', 106, 325 + (1 - p1) * 40);
    ctx.fillStyle = C.accent;
    ctx.fillText('PEHNUN?', 106, 420 + (1 - p2) * 40);

    ctx.fillStyle = C.muted;
    ctx.font = '400 22px PlusJakarta, sans-serif';
    ctx.fillText('Pakistani eastern-modern wardrobe, organized.', 110, 480 + (1 - p2) * 25);
    ctx.restore();
  }

  if (t >= 4.2) {
    const inB = easeOutBack(progress(t, 4.3, 0.9));
    const subB = easeOutCubic(progress(t, 5.2, 0.8));
    const tagB = easeOutCubic(progress(t, 6.2, 0.8));

    ctx.save();
    ctx.translate(WIDTH / 2, HEIGHT / 2 - 30);
    ctx.scale(0.88 + 0.12 * inB, 0.88 + 0.12 * inB);
    ctx.globalAlpha *= clamp01(inB);

    ctx.textAlign = 'center';
    ctx.fillStyle = C.text;
    ctx.font = '700 124px SpaceGrotesk, sans-serif';
    ctx.fillText('FITCHECK', 0, 0);

    ctx.fillStyle = C.accent;
    ctx.fillRect(-190 * subB, 22, 380 * subB, 5);

    ctx.fillStyle = C.muted;
    ctx.font = '500 24px PlusJakarta, sans-serif';
    ctx.globalAlpha *= subB;
    ctx.fillText('OOTD & CLOSET STUDIO  •  PAKISTANI EASTERN-MODERN', 0, 74);

    ctx.globalAlpha *= tagB;
    const pills = ['CHIKANKARI', 'CO-ORD SETS', 'ANGRAKHA', 'RAW SILK', 'PISHWAS', 'KHUSSAY'];
    const offset = ((t - 6.0) * 65) % 900;
    ctx.font = '500 14px JetBrainsMono, monospace';
    pills.forEach((label, i) => {
      const px = -420 + ((i * 195 - offset + 1170) % 1170) - 100;
      roundRect(ctx, px, 115, 165, 36, 10);
      ctx.fillStyle = C.surface;
      ctx.fill();
      ctx.strokeStyle = C.border;
      ctx.stroke();
      ctx.fillStyle = i % 2 === 0 ? C.text : C.accent;
      ctx.fillText(label, px + 82, 138);
    });

    ctx.restore();
  }

  ctx.restore();
}

// SCENE 2 (14 - 32s): Terminal & Code-Driven Motion (Web Studio & Logic)
function drawScene2(ctx, t) {
  const localT = t - 14;
  const enter = easeOutCubic(progress(localT, 0, 0.7));
  const exit = 1 - easeOutCubic(progress(localT, 17.2, 0.8));

  ctx.save();
  ctx.globalAlpha = enter * exit;

  ctx.fillStyle = C.accent;
  ctx.font = '500 14px JetBrainsMono, monospace';
  ctx.fillText('02 // CODE-DRIVEN WARDROBE ENGINE', 48, 102);
  ctx.fillStyle = C.text;
  ctx.font = '700 38px SpaceGrotesk, sans-serif';
  ctx.fillText('Built for Speed, Persistence & Style', 48, 148);

  const termX = 48;
  const termY = 180 + (1 - enter) * 24;
  const termW = 600;
  const termH = 440;

  roundRect(ctx, termX, termY, termW, termH, 16);
  ctx.fillStyle = C.surface;
  ctx.fill();
  ctx.strokeStyle = C.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = C.elevated;
  roundRect(ctx, termX, termY, termW, 40, [16, 16, 0, 0]);
  ctx.fill();
  ['#FF5F56', '#FFBD2E', '#27C93F'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(termX + 22 + i * 20, termY + 20, 5.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = C.muted;
  ctx.font = '400 12px JetBrainsMono, monospace';
  ctx.fillText('fitcheck-studio: ~/web', termX + 95, termY + 24);

  const lines = [
    { start: 0.5, text: '$ npm run build', color: C.text },
    { start: 2.2, text: '✓ tsc -b && vite build (4999 modules)', color: C.emerald },
    { start: 3.6, text: '$ npm run lint', color: C.text },
    { start: 5.0, text: '✓ oxlint: 0 errors on 18 files', color: C.emerald },
    { start: 6.4, text: '$ node src/utils/fitcheckLogic.test.ts', color: C.text },
    { start: 8.2, text: '✓ Occasion rotation & 7-day guard passed', color: C.emerald },
    { start: 9.8, text: '$ load seedData --pakistani-eastern-modern', color: C.text },
    { start: 11.4, text: '→ 16 Closet Pieces · 9 Fits · 8 Inspo Boards', color: C.accent },
    { start: 13.0, text: '→ LocalStorage persistence active', color: C.muted },
  ];

  ctx.font = '400 14px JetBrainsMono, monospace';
  lines.forEach((line, idx) => {
    if (localT < line.start) return;
    const typedLen = Math.floor((localT - line.start) * 45);
    const shown = line.text.startsWith('$') ? line.text.slice(0, typedLen) : line.text;
    ctx.fillStyle = line.color;
    ctx.fillText(shown, termX + 24, termY + 82 + idx * 36);
  });

  if (Math.floor(localT * 2.5) % 2 === 0) {
    ctx.fillStyle = C.accent;
    ctx.fillRect(termX + 24, termY + 82 + 9 * 36 - 12, 9, 16);
  }

  const codeX = 676;
  const codeY = 180 + (1 - enter) * 32;
  const codeW = 556;
  const codeH = 440;

  roundRect(ctx, codeX, codeY, codeW, codeH, 16);
  ctx.fillStyle = C.surface;
  ctx.fill();
  ctx.strokeStyle = C.border;
  ctx.stroke();

  ctx.fillStyle = C.elevated;
  roundRect(ctx, codeX, codeY, codeW, 40, [16, 16, 0, 0]);
  ctx.fill();
  ctx.fillStyle = C.accent;
  ctx.font = '500 12px JetBrainsMono, monospace';
  ctx.fillText('src/utils/fitcheckLogic.ts', codeX + 20, codeY + 24);

  const codeSnippet = [
    ['export function ', C.accent, 'pickSuggestedFit(', C.text, 'fits, occasion) {', C.muted],
    ['  const match = fits.filter(', C.muted],
    ['    f => f.occasion === occasion', C.text],
    ['  );', C.muted],
    ['  const wornThisWeek = ', C.muted, 'wasWornThisWeek(', C.emerald, 'fit);', C.muted],
    ['  return { fit, wornThisWeek };', C.text],
    ['}', C.muted],
  ];

  ctx.font = '400 14px JetBrainsMono, monospace';
  codeSnippet.forEach((tokens, rowIdx) => {
    const reveal = progress(localT, 2.0 + rowIdx * 0.5, 0.5);
    if (reveal <= 0) return;
    let cx = codeX + 24;
    const cy = codeY + 82 + rowIdx * 30;
    ctx.save();
    ctx.globalAlpha *= reveal;
    for (let i = 0; i < tokens.length; i += 2) {
      const str = tokens[i];
      const col = tokens[i + 1];
      ctx.fillStyle = col;
      ctx.fillText(str, cx, cy);
      cx += ctx.measureText(str).width;
    }
    ctx.restore();
  });

  const barProg = easeOutCubic(progress(localT, 7.0, 4.0));
  roundRect(ctx, codeX + 24, codeY + 310, codeW - 48, 102, 12);
  ctx.fillStyle = C.elevated;
  ctx.fill();
  ctx.strokeStyle = C.borderSoft;
  ctx.stroke();

  ctx.fillStyle = C.muted;
  ctx.font = '500 12px JetBrainsMono, monospace';
  ctx.fillText('TEST SUITE & PRODUCTION BUILD', codeX + 42, codeY + 338);
  ctx.fillStyle = C.text;
  ctx.font = '700 22px SpaceGrotesk, sans-serif';
  ctx.fillText(`${Math.round(barProg * 100)}% VERIFIED`, codeX + 42, codeY + 370);

  roundRect(ctx, codeX + 42, codeY + 386, codeW - 84, 8, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  roundRect(ctx, codeX + 42, codeY + 386, (codeW - 84) * barProg, 8, 4);
  ctx.fillStyle = C.emerald;
  ctx.fill();

  ctx.restore();
}

// SCENE 3 (32 - 50s): REAL Mobile App Screenshots inside Phone Frame
function drawScene3(ctx, t, shots) {
  const localT = t - 32;
  const enter = easeOutCubic(progress(localT, 0, 0.7));
  const exit = 1 - easeOutCubic(progress(localT, 17.2, 0.8));

  ctx.save();
  ctx.globalAlpha = enter * exit;

  const slides = [
    {
      img: shots.todayUni,
      label: 'TODAY · UNI SUGGESTION',
      title: 'Breezy chikankari uni look',
      desc: 'One-tap occasion picker with 7-day repeat guard.',
    },
    {
      img: shots.todayFormal,
      label: 'TODAY · FORMAL LOOKBOOK',
      title: 'Sham-e-Sufi pishwas',
      desc: 'Shuffle through logged formal & dholki outfits.',
    },
    {
      img: shots.closet,
      label: 'CLOSET · 16 PIECES',
      title: 'Organized by Category & Colour',
      desc: 'Chikankari, linen co-ords, khussay, potlis & jhumkas.',
    },
    {
      img: shots.fits,
      label: 'MY FITS · OOTD LOG',
      title: 'Photo & Vibe Archive',
      desc: 'Filter by Uni, Café Day, or Formal with weather tags.',
    },
    {
      img: shots.inspo,
      label: 'INSPO · 8 MOODBOARDS',
      title: 'Riwayati + Modern Fusion',
      desc: 'Pin styling notes and log a fit directly from any vibe.',
    },
  ];

  const slotDur = 18 / slides.length; // 3.6s per real screenshot
  const activeIdx = Math.min(slides.length - 1, Math.floor(localT / slotDur));
  const slotT = localT - activeIdx * slotDur;
  const slideFade = easeOutCubic(progress(slotT, 0, 0.35));

  // Phone Frame on Left (390:844 aspect ratio -> 266x576)
  const phoneW = 266;
  const phoneH = 576;
  const phoneX = 110;
  const phoneY = 84 + (1 - enter) * 26;

  // Soft shadow behind phone
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  roundRect(ctx, phoneX - 8, phoneY - 8, phoneW + 16, phoneH + 16, 38);
  ctx.fillStyle = '#070709';
  ctx.fill();
  ctx.restore();

  // Draw real screenshot clipped to rounded screen
  ctx.save();
  roundRect(ctx, phoneX, phoneY, phoneW, phoneH, 30);
  ctx.clip();
  if (activeIdx > 0) {
    ctx.drawImage(slides[activeIdx - 1].img, phoneX, phoneY, phoneW, phoneH);
  }
  ctx.globalAlpha *= slideFade;
  ctx.drawImage(slides[activeIdx].img, phoneX, phoneY, phoneW, phoneH);
  ctx.restore();

  // Phone bezel stroke
  roundRect(ctx, phoneX - 6, phoneY - 6, phoneW + 12, phoneH + 12, 35);
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Right Side: Editorial Callout + Active Screen Details + Stepper
  const rx = 456;
  ctx.fillStyle = C.accent;
  ctx.font = '500 14px JetBrainsMono, monospace';
  ctx.fillText('03 // LIVE MOBILE-FIRST INTERFACE', rx, 128);

  ctx.fillStyle = C.text;
  ctx.font = '700 42px SpaceGrotesk, sans-serif';
  ctx.fillText('Real App Walkthrough', rx, 178);

  // Active slide card
  const activeSlide = slides[activeIdx];
  roundRect(ctx, rx, 220, 760, 210, 20);
  ctx.fillStyle = C.surface;
  ctx.fill();
  ctx.strokeStyle = C.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.save();
  ctx.globalAlpha *= slideFade;
  ctx.fillStyle = C.accent;
  ctx.font = '500 13px JetBrainsMono, monospace';
  ctx.fillText(activeSlide.label, rx + 32, 266);

  ctx.fillStyle = C.text;
  ctx.font = '700 30px SpaceGrotesk, sans-serif';
  ctx.fillText(activeSlide.title, rx + 32, 314);

  ctx.fillStyle = C.muted;
  ctx.font = '400 18px PlusJakarta, sans-serif';
  ctx.fillText(activeSlide.desc, rx + 32, 356);

  ctx.fillStyle = C.emerald;
  ctx.font = '500 13px JetBrainsMono, monospace';
  ctx.fillText('● CAPTURED FROM LIVE WEB APP (390×844 MOBILE VIEWPORT)', rx + 32, 398);
  ctx.restore();

  // Screen selector stepper pills
  slides.forEach((s, i) => {
    const px = rx + i * 154;
    const py = 468;
    const isCur = i === activeIdx;
    roundRect(ctx, px, py, 142, 46, 12);
    ctx.fillStyle = isCur ? C.accent : C.surface;
    ctx.fill();
    ctx.strokeStyle = isCur ? C.accent : C.border;
    ctx.stroke();
    ctx.fillStyle = isCur ? C.bg : C.muted;
    ctx.font = '600 12px JetBrainsMono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`0${i + 1} ${s.label.split(' ')[0]}`, px + 71, py + 28);
  });
  ctx.textAlign = 'left';

  // Pakistani combo highlights strip
  roundRect(ctx, rx, 540, 760, 96, 16);
  ctx.fillStyle = C.elevated;
  ctx.fill();
  ctx.strokeStyle = C.borderSoft;
  ctx.stroke();
  ctx.fillStyle = C.muted;
  ctx.font = '500 12px JetBrainsMono, monospace';
  ctx.fillText('FEATURED PAKISTANI EASTERN-MODERN ROTATION', rx + 28, 572);
  ctx.fillStyle = C.text;
  ctx.font = '600 16px PlusJakarta, sans-serif';
  ctx.fillText('Chikankari Kurta  ·  Sage Linen Co-ord  ·  Organza Angrakha  ·  Black Pishwas', rx + 28, 606);

  ctx.restore();
}

// SCENE 4 (50 - 68s): Data Charts & Wardrobe Analytics
function drawScene4(ctx, t) {
  const localT = t - 50;
  const enter = easeOutCubic(progress(localT, 0, 0.7));
  const exit = 1 - easeOutCubic(progress(localT, 17.2, 0.8));

  ctx.save();
  ctx.globalAlpha = enter * exit;

  ctx.fillStyle = C.accent;
  ctx.font = '500 14px JetBrainsMono, monospace';
  ctx.fillText('04 // WARDROBE DATA & ANALYTICS', 48, 102);
  ctx.fillStyle = C.text;
  ctx.font = '700 38px SpaceGrotesk, sans-serif';
  ctx.fillText('Closet Composition & Repeat Guard', 48, 148);

  roundRect(ctx, 48, 184, 580, 430, 20);
  ctx.fillStyle = C.surface;
  ctx.fill();
  ctx.strokeStyle = C.border;
  ctx.stroke();

  ctx.fillStyle = C.text;
  ctx.font = '700 20px SpaceGrotesk, sans-serif';
  ctx.fillText('Closet Pieces by Category', 80, 226);
  ctx.fillStyle = C.muted;
  ctx.font = '400 13px JetBrainsMono, monospace';
  ctx.fillText('TOTAL: 16 ARCHIVED ITEMS', 80, 248);

  const bars = [
    { label: 'Dress', count: 8, color: C.accent },
    { label: 'Shoes', count: 3, color: C.text },
    { label: 'Accessories', count: 3, color: C.emerald },
    { label: 'Bag', count: 2, color: C.gold },
  ];

  const barAnim = easeOutCubic(progress(localT, 0.8, 2.2));
  const maxBarH = 240;
  bars.forEach((b, i) => {
    const bx = 96 + i * 124;
    const bh = (b.count / 8) * maxBarH * barAnim;
    const by = 530 - bh;

    roundRect(ctx, bx, 290, 72, maxBarH, 10);
    ctx.fillStyle = C.elevated;
    ctx.fill();

    roundRect(ctx, bx, by, 72, bh, 10);
    ctx.fillStyle = b.color;
    ctx.fill();

    ctx.fillStyle = C.text;
    ctx.font = '700 18px SpaceGrotesk, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(b.count * barAnim)}`, bx + 36, by - 12);

    ctx.fillStyle = C.muted;
    ctx.font = '500 13px JetBrainsMono, monospace';
    ctx.fillText(b.label, bx + 36, 562);
  });
  ctx.textAlign = 'left';

  roundRect(ctx, 656, 184, 576, 224, 20);
  ctx.fillStyle = C.surface;
  ctx.fill();
  ctx.strokeStyle = C.border;
  ctx.stroke();

  ctx.fillStyle = C.text;
  ctx.font = '700 20px SpaceGrotesk, sans-serif';
  ctx.fillText('Logged Fits by Occasion', 688, 224);

  const sweep = easeOutCubic(progress(localT, 1.4, 2.4));
  const cx = 772;
  const cy = 314;
  const radius = 58;
  const segments = [
    { label: 'Uni (3 fits)', color: C.accent, frac: 1 / 3 },
    { label: 'Café Day (3 fits)', color: C.emerald, frac: 1 / 3 },
    { label: 'Formal (3 fits)', color: C.text, frac: 1 / 3 },
  ];

  let startAngle = -Math.PI / 2;
  segments.forEach((seg, i) => {
    const segAngle = seg.frac * Math.PI * 2 * sweep;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, startAngle + segAngle - 0.06);
    ctx.strokeStyle = seg.color;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.stroke();
    startAngle += seg.frac * Math.PI * 2 * sweep;

    ctx.fillStyle = seg.color;
    ctx.fillRect(880, 272 + i * 36, 12, 12);
    ctx.fillStyle = C.text;
    ctx.font = '500 14px PlusJakarta, sans-serif';
    ctx.fillText(seg.label, 904, 283 + i * 36);
  });

  ctx.fillStyle = C.text;
  ctx.font = '700 22px SpaceGrotesk, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('9', cx, cy + 7);
  ctx.textAlign = 'left';

  roundRect(ctx, 656, 430, 576, 184, 20);
  ctx.fillStyle = C.surface;
  ctx.fill();
  ctx.strokeStyle = C.border;
  ctx.stroke();

  ctx.fillStyle = C.text;
  ctx.font = '700 18px SpaceGrotesk, sans-serif';
  ctx.fillText("7-Day 'Don't Repeat' Window", 688, 470);
  ctx.fillStyle = C.muted;
  ctx.font = '400 13px PlusJakarta, sans-serif';
  ctx.fillText('Automatically flags fits worn within the last 7 days.', 688, 494);

  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  days.forEach((day, i) => {
    const dp = easeOutCubic(progress(localT, 3.0 + i * 0.25, 0.5));
    const dx = 688 + i * 74;
    const dy = 520;
    ctx.save();
    ctx.globalAlpha *= dp;
    roundRect(ctx, dx, dy, 62, 66, 12);
    ctx.fillStyle = i === 6 ? C.accentSoft : C.elevated;
    ctx.fill();
    ctx.strokeStyle = i === 6 ? C.accent : C.borderSoft;
    ctx.stroke();

    ctx.fillStyle = i === 6 ? C.accent : C.muted;
    ctx.font = '600 11px JetBrainsMono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(day, dx + 31, dy + 25);

    ctx.fillStyle = i === 6 ? C.accent : C.emerald;
    ctx.font = '700 12px PlusJakarta, sans-serif';
    ctx.fillText(i === 6 ? 'TODAY' : 'FRESH', dx + 31, dy + 49);
    ctx.restore();
  });
  ctx.textAlign = 'left';

  ctx.restore();
}

// SCENE 5 (68 - 80s): Finale Architectural Lockup
function drawScene5(ctx, t) {
  const localT = t - 68;
  const enter = easeOutCubic(progress(localT, 0, 0.9));
  const pillIn = easeOutCubic(progress(localT, 1.4, 0.8));

  ctx.save();
  ctx.globalAlpha = enter;
  ctx.textAlign = 'center';

  ctx.fillStyle = C.accent;
  ctx.font = '500 14px JetBrainsMono, monospace';
  ctx.fillText('WARDROBE  →  OOTD  →  INSPO', WIDTH / 2, 240);

  ctx.fillStyle = C.text;
  ctx.font = '700 108px SpaceGrotesk, sans-serif';
  ctx.fillText('FITCHECK', WIDTH / 2, 345 + (1 - enter) * 20);

  ctx.fillStyle = C.muted;
  ctx.font = '500 24px PlusJakarta, sans-serif';
  ctx.fillText('Mobile-First Pakistani OOTD & Closet Studio', WIDTH / 2, 400);

  ctx.save();
  ctx.globalAlpha *= pillIn;
  const stats = ['16 CLOSET PIECES', '9 EASTERN-MODERN FITS', '8 INSPO BOARDS', '7-DAY REPEAT GUARD'];
  const totalW = stats.length * 230 + (stats.length - 1) * 16;
  const startX = (WIDTH - totalW) / 2;
  stats.forEach((s, i) => {
    const sx = startX + i * 246;
    roundRect(ctx, sx, 456, 230, 44, 12);
    ctx.fillStyle = C.surface;
    ctx.fill();
    ctx.strokeStyle = i === 3 ? C.accent : C.border;
    ctx.stroke();
    ctx.fillStyle = i === 3 ? C.accent : C.text;
    ctx.font = '500 13px JetBrainsMono, monospace';
    ctx.fillText(s, sx + 115, 483);
  });
  ctx.restore();

  ctx.restore();
}

async function main() {
  const shotsDir = path.join(__dirname, 'screenshots');
  const shots = {
    todayUni: await loadImage(path.join(shotsDir, 'today-uni.png')),
    todayFormal: await loadImage(path.join(shotsDir, 'today-formal.png')),
    closet: await loadImage(path.join(shotsDir, 'closet.png')),
    fits: await loadImage(path.join(shotsDir, 'fits.png')),
    inspo: await loadImage(path.join(shotsDir, 'inspo.png')),
  };

  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext('2d');

  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-y',
      '-f', 'rawvideo',
      '-pix_fmt', 'rgba',
      '-s', `${WIDTH}x${HEIGHT}`,
      '-r', String(FPS),
      '-i', '-',
      '-an',
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-preset', 'medium',
      '-crf', '18',
      OUTPUT_PATH,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] }
  );

  for (let frame = 0; frame < TOTAL_FRAMES; frame++) {
    const t = frame / FPS;
    drawGridBackground(ctx, t);

    let sceneLabel = '01 / KINETIC INTRO';
    if (t < 14) {
      drawScene1(ctx, t);
    } else if (t < 32) {
      sceneLabel = '02 / CODE & BUILD';
      drawScene2(ctx, t);
    } else if (t < 50) {
      sceneLabel = '03 / REAL UI WALKTHROUGH';
      drawScene3(ctx, t, shots);
    } else if (t < 68) {
      sceneLabel = '04 / DATA CHARTS';
      drawScene4(ctx, t);
    } else {
      sceneLabel = '05 / FITCHECK STUDIO';
      drawScene5(ctx, t);
    }

    drawHUD(ctx, t, sceneLabel);

    const rawBuffer = canvas.data();
    if (!ffmpeg.stdin.write(rawBuffer)) {
      await new Promise((resolve) => ffmpeg.stdin.once('drain', resolve));
    }
  }

  ffmpeg.stdin.end();

  await new Promise((resolve, reject) => {
    ffmpeg.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}`));
    });
  });

  console.log(`Rendered ${TOTAL_FRAMES} frames (${DURATION_SEC}s, video-only) -> ${OUTPUT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

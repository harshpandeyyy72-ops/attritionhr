import { useEffect, useRef, useState } from 'react';

interface OpeningSequenceProps {
  onComplete: () => void;
  reducedMotion: boolean;
}

interface DotParticle {
  gx: number;
  gy: number;
  tx: number;
  ty: number;
  baseColor: string;
  isLeaver: boolean;
  fallDelay: number;
  fallVx: number;
  fallVy: number;
  radius: number;
}

const FACE_IMAGE_URL = '/src/assets/images/face_only_1797010725703.jpg';
const LEAVER_RATIO = 317 / 1200; // ~26.42%

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function OpeningSequence({ onComplete, reducedMotion }: OpeningSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completedRef = useRef(false);
  const [phase, setPhase] = useState<'gather' | 'depart' | 'reveal'>('gather');

  const handleSkip = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  useEffect(() => {
    if (reducedMotion) {
      handleSkip();
      return;
    }

    const onKeyDown = () => {
      handleSkip();
    };
    window.addEventListener('keydown', onKeyDown, { once: true });
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let cancelled = false;
    let dots: DotParticle[] = [];

    const setupCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    const buildDotsFromImage = (img: HTMLImageElement | null, w: number, h: number) => {
      const sampleSize = 72;
      const off = document.createElement('canvas');
      off.width = sampleSize;
      off.height = sampleSize;
      const octx = off.getContext('2d');

      const portraitSize = Math.min(w * 0.44, h * 0.62, 420);
      const cx = w * 0.5;
      const cy = h * 0.5;

      const sampledPoints: Array<{ tx: number; ty: number; color: string }> = [];

      if (img && octx) {
        octx.drawImage(img, 0, 0, sampleSize, sampleSize);
        const imgData = octx.getImageData(0, 0, sampleSize, sampleSize).data;

        for (let row = 0; row < sampleSize; row += 2) {
          for (let col = 0; col < sampleSize; col += 2) {
            const idx = (row * sampleSize + col) * 4;
            const r = imgData[idx];
            const g = imgData[idx + 1];
            const b = imgData[idx + 2];
            const lum = 0.299 * r + 0.587 * g + 0.114 * b;

            // Keep portrait structure where pixel has luminance above dark studio background
            // plus subtle silhouette outline
            const dx = (col - sampleSize * 0.5) / (sampleSize * 0.5);
            const dy = (row - sampleSize * 0.48) / (sampleSize * 0.5);
            const inOval = dx * dx * 1.35 + dy * dy * 0.95 < 0.78;

            if (lum > 22 || (inOval && lum > 10)) {
              // Blend pixel color with warm deep teal/ink palette so dots read crisply on cream
              const blendR = Math.round(r * 0.48 + 15 * 0.52);
              const blendG = Math.round(g * 0.48 + 118 * 0.52);
              const blendB = Math.round(b * 0.48 + 110 * 0.52);
              const tx = cx - portraitSize / 2 + (col / sampleSize) * portraitSize;
              const ty = cy - portraitSize / 2 + (row / sampleSize) * portraitSize;
              sampledPoints.push({
                tx,
                ty,
                color: `rgb(${blendR}, ${blendG}, ${blendB})`,
              });
            }
          }
        }
      }

      // Fallback procedural face dots if image is unavailable
      if (sampledPoints.length < 150) {
        for (let row = 0; row < 36; row++) {
          for (let col = 0; col < 36; col++) {
            const dx = (col - 18) / 14;
            const dy = (row - 17) / 16;
            if (dx * dx + dy * dy <= 1) {
              const tx = cx - portraitSize / 2 + (col / 36) * portraitSize;
              const ty = cy - portraitSize / 2 + (row / 36) * portraitSize;
              sampledPoints.push({ tx, ty, color: '#0F766E' });
            }
          }
        }
      }

      const total = sampledPoints.length;
      const cols = Math.ceil(Math.sqrt(total * (w / h)));
      const rows = Math.ceil(total / cols);
      const cellW = w / Math.max(1, cols);
      const cellH = h / Math.max(1, rows);

      const leaverTarget = Math.round(total * LEAVER_RATIO);
      const indices = Array.from({ length: total }, (_, i) => i);
      // Deterministic scatter of ~26.42% leaver dots
      for (let i = indices.length - 1; i > 0; i--) {
        const j = (i * 2654435761) % (i + 1);
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      const leaverSet = new Set(indices.slice(0, leaverTarget));

      dots = sampledPoints.map((pt, i) => {
        const gCol = i % cols;
        const gRow = Math.floor(i / cols);
        const isLeaver = leaverSet.has(i);
        return {
          gx: cellW * (gCol + 0.5),
          gy: cellH * (gRow + 0.5),
          tx: pt.tx,
          ty: pt.ty,
          baseColor: pt.color,
          isLeaver,
          fallDelay: ((i * 17) % 100) / 100 * 0.45,
          fallVx: (((i * 29) % 40) - 20) * 1.4,
          fallVy: 160 + ((i * 43) % 180),
          radius: Math.max(2.1, Math.min(3.6, portraitSize / 115)),
        };
      });
    };

    const startAnimation = (img: HTMLImageElement | null) => {
      if (cancelled) return;
      const { w, h } = setupCanvasSize();
      buildDotsFromImage(img, w, h);

      const startTime = performance.now();
      let currentPhase: 'gather' | 'depart' | 'reveal' = 'gather';

      const tick = (now: number) => {
        if (cancelled || completedRef.current) return;
        const elapsed = (now - startTime) / 1000;

        // Timeline (~5.4s total):
        // 0.0 -> 0.35s: full-screen teal dot grid holds briefly
        // 0.35 -> 2.35s: dots ease into face portrait (2.0s)
        // 2.55 -> 3.85s: ~1 in 4 dots turn terracotta (#C2410C) and fall away
        // 3.85 -> 5.35s: remaining face slides aside left, revealing Stayline title & subtitle
        // 5.55s: auto-complete into Slide 1

        if (elapsed >= 2.55 && currentPhase === 'gather') {
          currentPhase = 'depart';
          setPhase('depart');
        }
        if (elapsed >= 3.85 && currentPhase !== 'reveal') {
          currentPhase = 'reveal';
          setPhase('reveal');
        }
        if (elapsed >= 5.75) {
          handleSkip();
          return;
        }

        const cw = canvas.clientWidth || window.innerWidth;
        const ch = canvas.clientHeight || window.innerHeight;

        ctx.fillStyle = '#F7F4EC';
        ctx.fillRect(0, 0, cw, ch);

        const gatherProgress = Math.max(0, Math.min(1, (elapsed - 0.35) / 2.0));
        const gatherEase = easeInOutCubic(gatherProgress);

        const slideAsideProgress = Math.max(0, Math.min(1, (elapsed - 3.85) / 0.95));
        const slideAsideOffset = easeOutCubic(slideAsideProgress) * (cw > 768 ? -cw * 0.24 : -cw * 0.85);

        for (let i = 0; i < dots.length; i++) {
          const d = dots[i];
          let x = d.gx + (d.tx - d.gx) * gatherEase + slideAsideOffset;
          let y = d.gy + (d.ty - d.gy) * gatherEase;
          let alpha = 1;
          let color = gatherProgress < 0.25 ? '#0F766E' : d.baseColor;

          if (d.isLeaver && elapsed >= 2.55) {
            const departT = Math.max(0, elapsed - 2.55 - d.fallDelay);
            if (departT > 0) {
              color = '#C2410C';
              x += d.fallVx * departT;
              y += d.fallVy * departT * departT + 48 * departT;
              alpha = Math.max(0, 1 - departT / 1.05);
            } else {
              // Transition to terracotta right before falling
              const tintT = Math.min(1, (elapsed - 2.45) / 0.25);
              if (tintT > 0) color = '#C2410C';
            }
          }

          if (alpha <= 0.01) continue;

          ctx.globalAlpha = alpha * (currentPhase === 'reveal' && cw <= 768 ? 0.35 : 0.92);
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, d.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        rafId = requestAnimationFrame(tick);
      };

      rafId = requestAnimationFrame(tick);
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => startAnimation(img);
    img.onerror = () => startAnimation(null);
    img.src = FACE_IMAGE_URL;

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <div
      data-testid="opening-sequence"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#F7F4EC] text-[#1E2330] overflow-hidden"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      <div className="absolute top-6 right-6 z-20 flex items-center gap-3">
        <span className="hidden sm:inline text-xs text-[#4E5666]">
          Press any key or skip
        </span>
        <button
          type="button"
          onClick={handleSkip}
          className="min-h-[44px] px-5 py-2 rounded-xl border border-[#E2DBD0] bg-[#FFFFFF] text-sm font-medium text-[#1E2330] hover:bg-[#EFEAE0] active:scale-[0.98] transition-all focus-ring whitespace-nowrap"
        >
          Skip
        </button>
      </div>

      {/* Title reveal slides in after remaining face slides aside */}
      <div
        className={`relative z-10 max-w-xl px-6 md:ml-[26%] transition-all duration-700 ${
          phase === 'reveal'
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div className="rounded-2xl border border-[#E2DBD0] bg-[#FFFFFF]/95 p-8 shadow-sm">
          <p className="text-xs font-medium tracking-widest uppercase text-[#0F766E] mb-3">
            Editorial Workforce Atlas
          </p>
          <h1 className="font-display text-5xl sm:text-6xl font-semibold tracking-tight text-[#1E2330] leading-[1.05]">
            Stayline
          </h1>
          <p className="font-display text-xl sm:text-2xl text-[#C2410C] mt-2">
            Attrition Story Atlas
          </p>
          <p className="mt-4 text-base text-[#4E5666] leading-relaxed">
            Who is leaving, why, and what HR should do first.
          </p>
          <div className="mt-6 flex items-center gap-4">
            <button
              type="button"
              onClick={handleSkip}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0F766E] text-sm font-medium text-white hover:bg-[#0D625B] active:scale-[0.98] transition-all focus-ring whitespace-nowrap"
            >
              Open Story Deck
            </button>
            <span className="text-xs text-[#4E5666] font-num">
              1,200 records · 12 chapters
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

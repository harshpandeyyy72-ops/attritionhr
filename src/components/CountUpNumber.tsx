import { useEffect, useRef, useState } from 'react';

interface CountUpNumberProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  reducedMotion: boolean;
}

export function CountUpNumber({
  value,
  decimals = 0,
  prefix = '',
  suffix = '',
  reducedMotion,
}: CountUpNumberProps) {
  const [display, setDisplay] = useState<number>(reducedMotion ? value : 0);
  const previousRef = useRef<number>(reducedMotion ? value : 0);

  useEffect(() => {
    if (reducedMotion) {
      previousRef.current = value;
      setDisplay(value);
      return;
    }

    let rafId = 0;
    const duration = 360; // Smooth 200-400ms value morphing
    const startVal = previousRef.current;
    let startTime: number | null = null;

    const tick = (now: number) => {
      if (startTime === null) {
        startTime = now;
      }
      const progress = Math.max(0, Math.min(1, (now - startTime) / duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (value - startVal) * eased;
      previousRef.current = current;
      setDisplay(current);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        previousRef.current = value;
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [value, reducedMotion]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString();

  return (
    <span className="font-num tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

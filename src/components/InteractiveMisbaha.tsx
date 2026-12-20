import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatArabicNumber,
  getFinishSpec,
  getShapeSpec,
  getSizeSpec,
  getVelvetSpec,
} from '../data/misbahaCatalog';
import { MisbahaConfig } from '../types/misbaha';
import { BeadShapeSvg, GoldSvgDefs, ImamAndTasselSvg } from './BeadGeometry';

interface InteractiveMisbahaProps {
  config: MisbahaConfig;
  count: number;
  target: number;
  round: number;
  activeDhikrText: string;
  activeDhikrMeaning: string;
  onAdvance: () => void;
  onUndo: () => void;
  onReset: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  pulseKey: number;
}

interface Point {
  x: number;
  y: number;
  angle: number; // tangent angle in degrees for orienting bead along cord
}

/**
 * Generates an evenly spaced parametric closed teardrop-oval loop using arc-length resampling.
 * Bottom point (t=0) anchors cleanly at the golden Imam (المئذنة).
 */
function buildArcLengthTable(rx: number, ry: number, cx: number, cy: number, samples = 720) {
  const pts: { x: number; y: number; s: number }[] = [];
  let total = 0;

  for (let i = 0; i <= samples; i++) {
    const theta = (i / samples) * Math.PI * 2;
    // Start at bottom (theta = 0 => sin(0)=0, cos(0)=1)
    // Gentle teardrop narrowing near bottom (Imam junction)
    const pinch = 1 - 0.14 * Math.pow(Math.max(0, Math.cos(theta)), 1.6);
    const x = cx + Math.sin(theta) * rx * pinch;
    const y = cy + Math.cos(theta) * ry;

    if (i > 0) {
      const prev = pts[i - 1];
      total += Math.hypot(x - prev.x, y - prev.y);
    }
    pts.push({ x, y, s: total });
  }

  return { pts, total };
}

function sampleLoop(
  table: { pts: { x: number; y: number; s: number }[]; total: number },
  u: number
): Point {
  const wrapped = ((u % 1) + 1) % 1;
  const targetS = wrapped * table.total;
  const { pts } = table;

  // Binary search for segment
  let lo = 0;
  let hi = pts.length - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].s <= targetS) lo = mid;
    else hi = mid;
  }

  const p0 = pts[lo];
  const p1 = pts[hi];
  const segLen = Math.max(0.0001, p1.s - p0.s);
  const t = (targetS - p0.s) / segLen;

  const x = p0.x + (p1.x - p0.x) * t;
  const y = p0.y + (p1.y - p0.y) * t;
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  // Bead Y-axis follows tangent vector of cord
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI - 90;

  return { x, y, angle };
}

export const InteractiveMisbaha: React.FC<InteractiveMisbahaProps> = ({
  config,
  count,
  target,
  round,
  activeDhikrText,
  activeDhikrMeaning,
  onAdvance,
  onUndo,
  onReset,
  soundEnabled,
  onToggleSound,
  pulseKey,
}) => {
  const finish = getFinishSpec(config.finish);
  const shape = getShapeSpec(config.shape);
  const size = getSizeSpec(config.size);
  const velvet = getVelvetSpec(config.velvet);

  // Smooth spring-sliding offset along the loop (tracks count smoothly)
  const [slideOffset, setSlideOffset] = useState(count);
  const [swayDeg, setSwayDeg] = useState(0);
  const [glintOpacity, setGlintOpacity] = useState(0);

  const animTargetRef = useRef(count);
  const animCurrentRef = useRef(count);
  const swayVelRef = useRef(0);
  const swayPosRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const draggedRef = useRef(false);

  // Update spring target whenever count changes
  useEffect(() => {
    const delta = count - animTargetRef.current;
    animTargetRef.current = count;
    if (delta !== 0) {
      swayVelRef.current += (delta > 0 ? 1 : -1) * 42;
      setGlintOpacity(1);
    }
    if (rafRef.current === null) {
      let last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;

        // Smooth bead advance interpolation
        const diff = animTargetRef.current - animCurrentRef.current;
        if (Math.abs(diff) > 0.002) {
          animCurrentRef.current += diff * Math.min(1, dt * 15);
          setSlideOffset(animCurrentRef.current);
        } else {
          animCurrentRef.current = animTargetRef.current;
          setSlideOffset(animTargetRef.current);
        }

        // Damped pendulum physics for golden tassel
        const k = 28; // spring stiffness
        const c = 4.2; // damping
        const acc = -k * swayPosRef.current - c * swayVelRef.current;
        swayVelRef.current += acc * dt;
        swayPosRef.current += swayVelRef.current * dt;
        setSwayDeg(swayPosRef.current);

        if (Math.abs(diff) > 0.002 || Math.abs(swayPosRef.current) > 0.08 || Math.abs(swayVelRef.current) > 0.08) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setSwayDeg(0);
          rafRef.current = null;
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [count, pulseKey]);

  // Fade glint quickly
  useEffect(() => {
    if (glintOpacity === 0) return;
    const t = window.setTimeout(() => setGlintOpacity(0), 220);
    return () => window.clearTimeout(t);
  }, [glintOpacity]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Compute loop geometry based on bead count & size
  const svgWidth = 440;
  const svgHeight = 560;
  const cx = svgWidth / 2;
  const cy = 228;

  const isLargeStrand = config.beadCount >= 99;
  const rx = isLargeStrand ? 176 : config.beadCount === 45 ? 158 : config.beadCount === 11 ? 102 : 146;
  const ry = isLargeStrand ? 196 : config.beadCount === 45 ? 178 : config.beadCount === 11 ? 124 : 168;

  const loopTable = useMemo(() => buildArcLengthTable(rx, ry, cx, cy), [rx, ry, cx, cy]);

  // Compute total visual items (beads + 2 dividers for 33/45/99/100)
  const dividerInterval = useMemo(() => {
    if (config.beadCount === 33) return 11;
    if (config.beadCount === 45) return 15;
    if (config.beadCount === 99) return 33;
    if (config.beadCount === 100) return 33;
    return 0;
  }, [config.beadCount]);

  // Compute bead radius automatically so strand fits harmoniously with zero clipping
  const baseBeadRadius = useMemo(() => {
    const gapForImam = 0.085;
    const usableArc = loopTable.total * (1 - gapForImam);
    const totalSlots = config.beadCount + (dividerInterval > 0 ? 2 : 0);
    const maxSpacing = usableArc / totalSlots;
    const idealFromArc = maxSpacing / (2.06 * shape.aspectRatio);
    const desiredBase =
      config.beadCount === 11 ? 21 : config.beadCount <= 33 ? 13.8 : config.beadCount === 45 ? 11.4 : 6.4;
    const scaled = desiredBase * size.radiusScale;
    return Math.min(scaled, idealFromArc * 1.16);
  }, [loopTable.total, config.beadCount, dividerInterval, shape.aspectRatio, size.radiusScale]);

  const items = useMemo(() => {
    const list: { key: string; isDivider: boolean; beadIndex: number }[] = [];
    for (let i = 1; i <= config.beadCount; i++) {
      list.push({ key: `b-${i}`, isDivider: false, beadIndex: i });
      if (dividerInterval > 0 && (i === dividerInterval || i === dividerInterval * 2) && i < config.beadCount) {
        list.push({ key: `d-${i}`, isDivider: true, beadIndex: i });
      }
    }
    return list;
  }, [config.beadCount, dividerInterval]);

  // Build cord path string for silky continuous golden string
  const cordPath = useMemo(() => {
    return loopTable.pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
  }, [loopTable]);

  // Compute exact positions for all beads with smooth sliding gap around Imam
  const renderedBeads = useMemo(() => {
    const n = items.length;
    const imamGap = 0.092; // Arc portion reserved around bottom Imam
    const span = 1 - imamGap;
    const step = span / (n + 0.25);

    const fractionalSlide = ((slideOffset % n) + n) % n;

    return items.map((item, idx) => {
      // Shift every bead smoothly along the loop
      const shiftedIdx = (idx + fractionalSlide) % n;
      const u = imamGap / 2 + 0.008 + shiftedIdx * step;
      const pos = sampleLoop(loopTable, u);
      const isRightSideActive = idx === (n - (Math.floor(fractionalSlide) % n) - 1 + n) % n;

      return {
        ...item,
        x: pos.x,
        y: pos.y,
        angle: pos.angle,
        isActive: isRightSideActive && count > 0,
      };
    });
  }, [items, slideOffset, loopTable, count]);

  // Pointer drag / tap gesture handling
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartYRef.current = e.clientY;
    draggedRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const dy = e.clientY - dragStartYRef.current;
    if (Math.abs(dy) > 36 && !draggedRef.current) {
      draggedRef.current = true;
      if (dy > 0) {
        onAdvance();
      } else {
        onUndo();
      }
      dragStartYRef.current = e.clientY;
    }
  };

  const handlePointerUp = () => {
    dragStartYRef.current = null;
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    onAdvance();
  };

  const imamAnchorY = cy + ry - 4;
  const progressRatio = target > 0 ? Math.min(1, (count % target === 0 && count > 0 ? target : count % target) / target) : 0;
  const displayCountInRound = count > 0 && count % target === 0 ? target : count % target;

  return (
    <div className="relative flex flex-col items-center justify-between h-full w-full select-none">
      {/* Top Dhikr Calligraphy & Minimal Info */}
      <div className="w-full text-center px-4 pt-3 pb-1 z-10">
        <h1
          className={`font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-snug tracking-tight ${
            velvet.isLight ? 'gold-title-dark' : 'gold-title'
          }`}
          style={{ textWrap: 'balance' }}
        >
          {activeDhikrText}
        </h1>
        <p className="text-xs sm:text-sm mt-1.5" style={{ color: velvet.textMuted }}>
          {activeDhikrMeaning}
        </p>
      </div>

      {/* Main Tactile Interactive Golden Misbaha Stage */}
      <div
        role="button"
        tabIndex={0}
        aria-label="اضغط للتسبيح وتمرير حبة ذهبية"
        onClick={handleStageClick}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') {
            e.preventDefault();
            onAdvance();
          } else if (e.key === 'ArrowUp' || e.key === 'Backspace') {
            e.preventDefault();
            onUndo();
          }
        }}
        className="relative w-full max-w-[460px] flex-1 min-h-[380px] max-h-[560px] flex items-center justify-center cursor-pointer focus-visible:outline-2 rounded-3xl active:scale-[0.992] transition-transform duration-150"
        style={{ touchAction: 'manipulation' }}
      >
        {/* Soft radial spotlight behind the gold strand */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle at 50% 42%, ${finish.highlight}${
              velvet.isLight ? '22' : '16'
            } 0%, transparent 62%)`,
            opacity: glintOpacity > 0 ? 1 : 0.65,
          }}
        />

        {/* Center live numeric counter nested calmly inside the golden loop */}
        <div
          className="pointer-events-none absolute flex flex-col items-center justify-center"
          style={{ top: '39%', left: '50%', transform: 'translate(-50%, -50%)' }}
        >
          <span
            className="font-numeric text-5xl sm:text-6xl font-semibold leading-none tracking-tight transition-transform duration-150"
            style={{
              color: velvet.textPrimary,
              transform: glintOpacity > 0 ? 'scale(1.06)' : 'scale(1)',
            }}
          >
            {formatArabicNumber(displayCountInRound)}
          </span>
          <div className="mt-2 flex items-center gap-2 text-xs sm:text-sm font-medium" style={{ color: velvet.textMuted }}>
            <span>من {formatArabicNumber(target)}</span>
            <span aria-hidden="true">·</span>
            <span>الدورة {formatArabicNumber(round)}</span>
          </div>
          {/* Thin hairline progress arc bar */}
          <div
            className="mt-3 w-24 h-1 rounded-full overflow-hidden"
            style={{ backgroundColor: velvet.isLight ? 'rgba(130,99,28,0.16)' : 'rgba(255,248,224,0.1)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${progressRatio * 100}%`,
                background: finish.swatchGradient,
              }}
            />
          </div>
        </div>

        {/* High-craft SVG Misbaha */}
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-full max-w-[440px] max-h-[550px] overflow-visible"
          aria-hidden="true"
        >
          <GoldSvgDefs prefix="stage" finish={finish} />

          {/* Grounded velvet drop shadow layer */}
          <g opacity={velvet.isLight ? 0.24 : 0.45} filter="url(#stage-drop-shadow)">
            <path d={cordPath} fill="none" stroke={`url(#stage-cord-grad)`} strokeWidth={2.8} />
          </g>

          {/* Silk golden cord highlight */}
          <path
            d={cordPath}
            fill="none"
            stroke={finish.cordHighlight}
            strokeWidth={1}
            strokeOpacity={0.55}
            strokeDasharray="3 5"
          />

          {/* Sculpted Gold Beads along the parametric loop */}
          <g filter="url(#stage-drop-shadow)">
            {renderedBeads.map((bead) => (
              <g
                key={bead.key}
                transform={`translate(${bead.x.toFixed(2)}, ${bead.y.toFixed(2)}) rotate(${bead.angle.toFixed(1)})`}
              >
                <BeadShapeSvg
                  prefix="stage"
                  shape={config.shape}
                  radius={bead.isDivider ? baseBeadRadius * 0.92 : baseBeadRadius}
                  finish={finish}
                  isDivider={bead.isDivider}
                  isActive={bead.isActive && glintOpacity > 0}
                />
              </g>
            ))}
          </g>

          {/* Golden Imam (المئذنة) & Tassel / Karkousha (الشرابة) anchored at bottom */}
          <g
            transform={`translate(${cx}, ${imamAnchorY})`}
            filter="url(#stage-drop-shadow)"
          >
            <ImamAndTasselSvg
              prefix="stage"
              finish={finish}
              tassel={config.tassel}
              scale={config.beadCount === 11 ? 1.08 : 1.0}
              swayDeg={swayDeg}
            />
          </g>
        </svg>
      </div>

      {/* Subtle Bottom Action Strip (Clean Ergonomic Thumb Controls) */}
      <div className="w-full flex flex-col items-center gap-3 pb-3 px-4 z-10">
        <div
          className="flex items-center gap-2 text-xs"
          style={{ color: velvet.textMuted }}
        >
          <span>{finish.name}</span>
          <span aria-hidden="true">·</span>
          <span>{shape.name}</span>
          <span aria-hidden="true">·</span>
          <span>{size.mm}</span>
          <span aria-hidden="true">·</span>
          <span>{formatArabicNumber(config.beadCount)} خرزة</span>
        </div>

        <div className="flex items-center justify-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onAdvance}
            className="min-h-[44px] px-7 py-2.5 rounded-full text-sm font-semibold transition-transform duration-150 active:scale-95 cursor-pointer whitespace-nowrap shrink-0"
            style={{
              background: finish.swatchGradient,
              color: finish.id === 'white' ? '#1E170A' : '#181103',
              boxShadow: velvet.isLight
                ? '0 6px 20px rgba(154,111,22,0.28)'
                : '0 6px 24px rgba(212,175,55,0.22)',
            }}
          >
            تسبيح
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={count === 0}
            className="min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            style={{
              backgroundColor: velvet.controlBg,
              color: velvet.textSecondary,
              border: `1px solid ${velvet.border}`,
            }}
          >
            تراجع
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={count === 0}
            className="min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
            style={{
              backgroundColor: velvet.controlBg,
              color: velvet.textSecondary,
              border: `1px solid ${velvet.border}`,
            }}
          >
            تصفير
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}
            className="min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
            style={{
              backgroundColor: soundEnabled ? velvet.controlActiveBg : velvet.controlBg,
              color: soundEnabled ? velvet.accent : velvet.textMuted,
              border: `1px solid ${soundEnabled ? velvet.accent + '55' : velvet.border}`,
            }}
          >
            {soundEnabled ? 'الصوت: مفعّل' : 'الصوت: صامت'}
          </button>
        </div>

        <p className="text-[11px] hidden sm:block" style={{ color: velvet.textMuted }}>
          اضغط على المسبحة أو اسحب للأسفل أو اضغط مفتاح المسافة للتسبيح
        </p>
      </div>
    </div>
  );
};

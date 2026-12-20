import React, { useId, useMemo } from 'react';
import { getFinishSpec, getShapeSpec, getSizeSpec } from '../data/misbahaCatalog';
import { MisbahaConfig } from '../types/misbaha';
import { BeadShapeSvg, GoldSvgDefs, ImamAndTasselSvg } from './BeadGeometry';

interface MiniatureMisbahaProps {
  config: MisbahaConfig;
  className?: string;
}

/**
 * Clean static procedural SVG miniature matching a preset's exact gold finish, shape, size, count, and tassel.
 */
export const MiniatureMisbaha: React.FC<MiniatureMisbahaProps> = ({ config, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const finish = getFinishSpec(config.finish);
  const shape = getShapeSpec(config.shape);
  const size = getSizeSpec(config.size);

  const displayCount = Math.min(config.beadCount, 24);
  const cx = 100;
  const cy = 78;
  const rx = 52;
  const ry = 58;

  const beads = useMemo(() => {
    const gap = 0.14;
    const span = 1 - gap;
    const list: { x: number; y: number; angle: number; isDivider: boolean }[] = [];
    for (let i = 0; i < displayCount; i++) {
      const u = gap / 2 + (i / (displayCount - 1)) * span;
      const theta = u * Math.PI * 2;
      const pinch = 1 - 0.12 * Math.pow(Math.max(0, Math.cos(theta)), 1.5);
      const x = cx + Math.sin(theta) * rx * pinch;
      const y = cy + Math.cos(theta) * ry;
      const dx = Math.cos(theta) * rx * pinch;
      const dy = -Math.sin(theta) * ry;
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
      const isDivider = displayCount >= 18 && (i === Math.floor(displayCount / 3) || i === Math.floor((displayCount * 2) / 3));
      list.push({ x, y, angle, isDivider });
    }
    return list;
  }, [displayCount]);

  const beadRadius = Math.min(
    (displayCount <= 11 ? 9.2 : 6.4) * (0.85 + size.radiusScale * 0.25),
    10.5 / Math.max(1, shape.aspectRatio * 0.85)
  );

  return (
    <svg viewBox="0 0 200 220" className={`w-full h-full ${className}`} aria-hidden="true">
      <GoldSvgDefs prefix={`mini-${uid}`} finish={finish} />

      {/* Subtle golden cord loop */}
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx * 0.96}
        ry={ry}
        fill="none"
        stroke={`url(#mini-${uid}-cord-grad)`}
        strokeWidth={1.6}
        opacity={0.85}
      />

      {/* Sculpted gold beads */}
      <g filter={`url(#mini-${uid}-drop-shadow)`}>
        {beads.map((b, i) => (
          <g
            key={i}
            transform={`translate(${b.x.toFixed(1)}, ${b.y.toFixed(1)}) rotate(${b.angle.toFixed(1)})`}
          >
            <BeadShapeSvg
              prefix={`mini-${uid}`}
              shape={config.shape}
              radius={b.isDivider ? beadRadius * 0.86 : beadRadius}
              finish={finish}
              isDivider={b.isDivider}
            />
          </g>
        ))}
      </g>

      {/* Imam and tassel */}
      <g transform={`translate(${cx}, ${cy + ry - 2})`} filter={`url(#mini-${uid}-drop-shadow)`}>
        <ImamAndTasselSvg prefix={`mini-${uid}`} finish={finish} tassel={config.tassel} scale={0.68} />
      </g>
    </svg>
  );
};

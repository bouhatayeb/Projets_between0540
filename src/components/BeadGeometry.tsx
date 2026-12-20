import React from 'react';
import { BeadShapeId, GoldFinishSpec, TasselStyleId } from '../types/misbaha';

interface GoldDefsProps {
  prefix: string;
  finish: GoldFinishSpec;
}

/**
 * Reusable SVG metallic gradients, specular glints, satin grain, and filigree overlay definitions.
 */
export const GoldSvgDefs: React.FC<GoldDefsProps> = ({ prefix, finish }) => {
  const radId = `${prefix}-bead-rad`;
  const rimId = `${prefix}-bead-rim`;
  const linId = `${prefix}-gold-lin`;
  const facetLight = `${prefix}-facet-light`;
  const facetDark = `${prefix}-facet-dark`;
  const imamId = `${prefix}-imam-grad`;
  const cordId = `${prefix}-cord-grad`;
  const shadowId = `${prefix}-drop-shadow`;
  const filigreePatternId = `${prefix}-filigree-pat`;
  const satinFilterId = `${prefix}-satin-filter`;

  return (
    <defs>
      {/* Primary spherical / volumetric gold shading */}
      <radialGradient id={radId} cx="34%" cy="28%" r="72%" fx="28%" fy="24%">
        <stop offset="0%" stopColor={finish.specular} stopOpacity={finish.isMatte ? 0.78 : 1} />
        <stop offset="18%" stopColor={finish.highlight} stopOpacity="1" />
        <stop offset="48%" stopColor={finish.mid} stopOpacity="1" />
        <stop offset="80%" stopColor={finish.deep} stopOpacity="1" />
        <stop offset="100%" stopColor={finish.shadow} stopOpacity="1" />
      </radialGradient>

      {/* Subtle warm bounced rim reflection */}
      <radialGradient id={rimId} cx="72%" cy="80%" r="55%">
        <stop offset="0%" stopColor={finish.rim} stopOpacity={finish.isMatte ? 0.25 : 0.45} />
        <stop offset="100%" stopColor={finish.rim} stopOpacity="0" />
      </radialGradient>

      {/* Linear gold gradient for imam, collars, and metallic tassels */}
      <linearGradient id={linId} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={finish.shadow} />
        <stop offset="22%" stopColor={finish.mid} />
        <stop offset="42%" stopColor={finish.specular} />
        <stop offset="56%" stopColor={finish.highlight} />
        <stop offset="78%" stopColor={finish.deep} />
        <stop offset="100%" stopColor={finish.shadow} />
      </linearGradient>

      <linearGradient id={imamId} x1="15%" y1="0%" x2="85%" y2="0%">
        <stop offset="0%" stopColor={finish.shadow} />
        <stop offset="24%" stopColor={finish.deep} />
        <stop offset="42%" stopColor={finish.specular} />
        <stop offset="58%" stopColor={finish.highlight} />
        <stop offset="80%" stopColor={finish.mid} />
        <stop offset="100%" stopColor={finish.shadow} />
      </linearGradient>

      <linearGradient id={facetLight} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={finish.specular} stopOpacity="0.92" />
        <stop offset="100%" stopColor={finish.highlight} stopOpacity="0.3" />
      </linearGradient>

      <linearGradient id={facetDark} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={finish.deep} stopOpacity="0.58" />
        <stop offset="100%" stopColor={finish.shadow} stopOpacity="0.88" />
      </linearGradient>

      <linearGradient id={cordId} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={finish.cordHighlight} />
        <stop offset="50%" stopColor={finish.cord} />
        <stop offset="100%" stopColor={finish.shadow} />
      </linearGradient>

      {/* Soft grounded drop shadow */}
      <filter id={shadowId} x="-40%" y="-40%" width="180%" height="180%">
        <feDropShadow dx="0" dy="3.2" stdDeviation="2.8" floodColor="#000000" floodOpacity="0.48" />
      </filter>

      {/* Delicate brushed satin micro-grain for matte gold */}
      {finish.isMatte && (
        <filter id={satinFilterId} x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="noise" />
          <feColorMatrix
            type="matrix"
            values="0 0 0 0 0.9  0 0 0 0 0.78  0 0 0 0 0.45  0 0 0 0.14 0"
            in="noise"
            result="goldNoise"
          />
          <feComposite operator="atop" in="goldNoise" in2="SourceGraphic" />
        </filter>
      )}

      {/* Intricate Islamic geometric filigree lattice pattern */}
      <pattern id={filigreePatternId} width="8" height="8" patternUnits="userSpaceOnUse">
        <path
          d="M4 0 L8 4 L4 8 L0 4 Z"
          fill="none"
          stroke={finish.shadow}
          strokeOpacity="0.55"
          strokeWidth="0.7"
        />
        <circle cx="4" cy="4" r="1.2" fill="none" stroke={finish.specular} strokeOpacity="0.55" strokeWidth="0.5" />
      </pattern>
    </defs>
  );
};

interface BeadShapeProps {
  prefix: string;
  shape: BeadShapeId;
  radius: number;
  finish: GoldFinishSpec;
  isDivider?: boolean;
  isActive?: boolean;
}

/**
 * Renders an individual sculpted gold bead centered at (0,0) with cord axis aligned vertically (Y axis).
 */
export const BeadShapeSvg: React.FC<BeadShapeProps> = ({
  prefix,
  shape,
  radius,
  finish,
  isDivider = false,
  isActive = false,
}) => {
  const radId = `url(#${prefix}-bead-rad)`;
  const rimId = `url(#${prefix}-bead-rim)`;
  const linId = `url(#${prefix}-gold-lin)`;
  const facetL = `url(#${prefix}-facet-light)`;
  const facetD = `url(#${prefix}-facet-dark)`;
  const filigreePat = `url(#${prefix}-filigree-pat)`;

  const r = radius;

  // Golden spacer/divider disc (الفاصل)
  if (isDivider) {
    return (
      <g>
        <ellipse cx={0} cy={-r * 0.62} rx={r * 0.56} ry={r * 0.18} fill={linId} />
        <rect
          x={-r * 0.72}
          y={-r * 0.36}
          width={r * 1.44}
          height={r * 0.72}
          rx={r * 0.36}
          fill={linId}
          stroke={finish.shadow}
          strokeWidth={0.6}
          strokeOpacity={0.5}
        />
        <ellipse cx={0} cy={r * 0.62} rx={r * 0.56} ry={r * 0.18} fill={linId} />
        {/* Delicate center ring */}
        <line
          x1={-r * 0.7}
          y1={0}
          x2={r * 0.7}
          y2={0}
          stroke={finish.specular}
          strokeWidth={0.9}
          strokeOpacity={0.75}
        />
      </g>
    );
  }

  const specularOpacity = finish.isMatte ? 0.35 : 0.88;

  const renderShapeBody = () => {
    switch (shape) {
      case 'round':
        return (
          <g>
            <circle cx={0} cy={0} r={r} fill={radId} stroke={finish.shadow} strokeOpacity={0.35} strokeWidth={0.6} />
            <circle cx={0} cy={0} r={r * 0.96} fill={rimId} />
            {finish.isFiligree && (
              <circle cx={0} cy={0} r={r * 0.88} fill={filigreePat} opacity={0.75} />
            )}
            {/* Gold hole collar caps */}
            <ellipse cx={0} cy={-r * 0.94} rx={r * 0.24} ry={r * 0.08} fill={finish.deep} />
            <ellipse cx={0} cy={r * 0.94} rx={r * 0.24} ry={r * 0.08} fill={finish.shadow} />
            {/* Specular crescent highlight */}
            <ellipse
              cx={-r * 0.32}
              cy={-r * 0.34}
              rx={r * 0.26}
              ry={r * 0.14}
              transform={`rotate(-32 ${-r * 0.32} ${-r * 0.34})`}
              fill={finish.specular}
              opacity={specularOpacity}
            />
            {!finish.isMatte && (
              <circle cx={-r * 0.18} cy={-r * 0.45} r={r * 0.07} fill="#FFFFFF" opacity={0.9} />
            )}
          </g>
        );

      case 'oval': {
        const rx = r * 0.82;
        const ry = r * 1.18;
        return (
          <g>
            <ellipse
              cx={0}
              cy={0}
              rx={rx}
              ry={ry}
              fill={radId}
              stroke={finish.shadow}
              strokeOpacity={0.35}
              strokeWidth={0.6}
            />
            <ellipse cx={0} cy={0} rx={rx * 0.95} ry={ry * 0.95} fill={rimId} />
            {finish.isFiligree && <ellipse cx={0} cy={0} rx={rx * 0.84} ry={ry * 0.88} fill={filigreePat} opacity={0.75} />}
            <ellipse cx={0} cy={-ry * 0.96} rx={rx * 0.3} ry={r * 0.08} fill={finish.deep} />
            <ellipse cx={0} cy={ry * 0.96} rx={rx * 0.3} ry={r * 0.08} fill={finish.shadow} />
            <ellipse
              cx={-rx * 0.34}
              cy={-ry * 0.26}
              rx={rx * 0.18}
              ry={ry * 0.36}
              transform={`rotate(-12 ${-rx * 0.34} ${-ry * 0.26})`}
              fill={finish.specular}
              opacity={specularOpacity * 0.92}
            />
            {!finish.isMatte && (
              <ellipse cx={-rx * 0.32} cy={-ry * 0.48} rx={rx * 0.08} ry={ry * 0.08} fill="#FFFFFF" opacity={0.85} />
            )}
          </g>
        );
      }

      case 'barrel': {
        const w = r * 0.86;
        const h = r * 1.02;
        const d = `M ${-w * 0.65} ${-h}
          L ${w * 0.65} ${-h}
          Q ${w * 1.08} ${-h * 0.72} ${w * 1.08} 0
          Q ${w * 1.08} ${h * 0.72} ${w * 0.65} ${h}
          L ${-w * 0.65} ${h}
          Q ${-w * 1.08} ${h * 0.72} ${-w * 1.08} 0
          Q ${-w * 1.08} ${-h * 0.72} ${-w * 0.65} ${-h} Z`;
        return (
          <g>
            <path d={d} fill={linId} stroke={finish.shadow} strokeOpacity={0.4} strokeWidth={0.6} />
            {finish.isFiligree && <path d={d} fill={filigreePat} opacity={0.68} />}
            {/* Chamfered rim bands */}
            <line
              x1={-w * 0.88}
              y1={-h * 0.66}
              x2={w * 0.88}
              y2={-h * 0.66}
              stroke={finish.shadow}
              strokeOpacity={0.45}
              strokeWidth={0.85}
            />
            <line
              x1={-w * 0.88}
              y1={-h * 0.6}
              x2={w * 0.88}
              y2={-h * 0.6}
              stroke={finish.specular}
              strokeOpacity={0.55}
              strokeWidth={0.6}
            />
            <line
              x1={-w * 0.88}
              y1={h * 0.66}
              x2={w * 0.88}
              y2={h * 0.66}
              stroke={finish.shadow}
              strokeOpacity={0.45}
              strokeWidth={0.85}
            />
            {/* Vertical light streak */}
            <rect
              x={-w * 0.34}
              y={-h * 0.78}
              width={w * 0.24}
              height={h * 1.56}
              rx={w * 0.12}
              fill={finish.specular}
              opacity={finish.isMatte ? 0.28 : 0.72}
            />
          </g>
        );
      }

      case 'faceted': {
        const w = r * 0.98;
        const h = r * 1.04;
        const outer = `M 0 ${-h} L ${w * 0.62} ${-h * 0.66} L ${w} 0 L ${w * 0.62} ${h * 0.66} L 0 ${h} L ${-w * 0.62} ${h * 0.66} L ${-w} 0 L ${-w * 0.62} ${-h * 0.66} Z`;
        return (
          <g>
            <path d={outer} fill={radId} stroke={finish.shadow} strokeOpacity={0.42} strokeWidth={0.65} />
            {/* Crisp diamond facets */}
            <polygon
              points={`0,${-h} ${-w * 0.62},${-h * 0.66} ${-w * 0.22},${-h * 0.24} 0,${-h * 0.38}`}
              fill={facetL}
            />
            <polygon
              points={`${-w * 0.62},${-h * 0.66} ${-w},0 ${-w * 0.42},0 ${-w * 0.22},${-h * 0.24}`}
              fill={finish.specular}
              opacity={finish.isMatte ? 0.3 : 0.68}
            />
            <polygon
              points={`0,${-h * 0.38} ${w * 0.42},0 0,${h * 0.38} ${-w * 0.42},0`}
              fill={facetL}
              opacity={0.72}
            />
            <polygon
              points={`${w},0 ${w * 0.62},${h * 0.66} ${w * 0.22},${h * 0.24} ${w * 0.42},0`}
              fill={facetD}
            />
            <polygon
              points={`0,${h} ${w * 0.62},${h * 0.66} ${w * 0.22},${h * 0.24} 0,${h * 0.38}`}
              fill={facetD}
              opacity={0.9}
            />
            <polygon
              points={`0,${h} ${-w * 0.62},${h * 0.66} ${-w * 0.22},${h * 0.24} 0,${h * 0.38}`}
              fill={finish.mid}
              opacity={0.4}
            />
            {finish.isFiligree && <path d={outer} fill={filigreePat} opacity={0.48} />}
            <path
              d={`M ${-w * 0.42} 0 L 0 ${-h * 0.38} L ${w * 0.42} 0 L 0 ${h * 0.38} Z`}
              fill="none"
              stroke={finish.specular}
              strokeOpacity={0.62}
              strokeWidth={0.55}
            />
          </g>
        );
      }

      case 'ribbed': {
        const rx = r * 0.96;
        const ry = r * 1.02;
        return (
          <g>
            <ellipse
              cx={0}
              cy={0}
              rx={rx}
              ry={ry}
              fill={radId}
              stroke={finish.shadow}
              strokeOpacity={0.42}
              strokeWidth={0.6}
            />
            {finish.isFiligree && <ellipse cx={0} cy={0} rx={rx * 0.92} ry={ry * 0.92} fill={filigreePat} opacity={0.52} />}
            {/* Sculpted Ottoman vertical flutes / ribs */}
            {[-0.58, -0.28, 0, 0.28, 0.58].map((offset) => (
              <g key={offset}>
                <path
                  d={`M ${rx * offset * 0.45} ${-ry * 0.95} Q ${rx * offset * 1.18} 0 ${rx * offset * 0.45} ${ry * 0.95}`}
                  fill="none"
                  stroke={finish.shadow}
                  strokeOpacity={0.48}
                  strokeWidth={Math.max(0.7, r * 0.085)}
                />
                <path
                  d={`M ${rx * offset * 0.45 - r * 0.07} ${-ry * 0.9} Q ${rx * offset * 1.18 - r * 0.08} 0 ${rx * offset * 0.45 - r * 0.07} ${ry * 0.9}`}
                  fill="none"
                  stroke={finish.specular}
                  strokeOpacity={finish.isMatte ? 0.28 : 0.62}
                  strokeWidth={Math.max(0.55, r * 0.055)}
                />
              </g>
            ))}
            {/* Ornamental collar caps */}
            <ellipse cx={0} cy={-ry * 0.92} rx={rx * 0.34} ry={r * 0.12} fill={linId} />
            <ellipse cx={0} cy={ry * 0.92} rx={rx * 0.34} ry={r * 0.12} fill={linId} />
          </g>
        );
      }

      case 'teardrop': {
        const w = r * 0.95;
        const h = r * 1.18;
        const d = `M 0 ${-h}
          C ${w * 0.45} ${-h * 0.45}, ${w * 1.05} ${h * 0.05}, ${w * 0.92} ${h * 0.58}
          C ${w * 0.8} ${h * 0.96}, ${w * 0.35} ${h * 1.02}, 0 ${h * 1.02}
          C ${-w * 0.35} ${h * 1.02}, ${-w * 0.8} ${h * 0.96}, ${-w * 0.92} ${h * 0.58}
          C ${-w * 1.05} ${h * 0.05}, ${-w * 0.45} ${-h * 0.45}, 0 ${-h} Z`;
        return (
          <g>
            <path d={d} fill={radId} stroke={finish.shadow} strokeOpacity={0.36} strokeWidth={0.6} />
            <path d={d} fill={rimId} />
            {finish.isFiligree && <path d={d} fill={filigreePat} opacity={0.72} />}
            <path
              d={`M ${-w * 0.15} ${-h * 0.48} C ${-w * 0.45} ${-h * 0.08}, ${-w * 0.62} ${h * 0.25}, ${-w * 0.46} ${h * 0.54}`}
              fill="none"
              stroke={finish.specular}
              strokeWidth={r * 0.2}
              strokeLinecap="round"
              opacity={specularOpacity * 0.82}
            />
            {!finish.isMatte && (
              <circle cx={-w * 0.32} cy={h * 0.12} r={r * 0.09} fill="#FFFFFF" opacity={0.85} />
            )}
          </g>
        );
      }
    }
  };

  return (
    <g>
      {renderShapeBody()}
      {/* Subtle active bead highlight aura */}
      {isActive && (
        <circle
          cx={0}
          cy={0}
          r={r * 1.38}
          fill="none"
          stroke={finish.specular}
          strokeOpacity={0.55}
          strokeWidth={1.1}
        />
      )}
    </g>
  );
};

interface ImamAndTasselProps {
  prefix: string;
  finish: GoldFinishSpec;
  tassel: TasselStyleId;
  scale?: number;
  swayDeg?: number;
}

/**
 * Renders the ornate sculpted golden Imam (المئذنة) and selectable Tassel (الشرابة/الكركوشة).
 */
export const ImamAndTasselSvg: React.FC<ImamAndTasselProps> = ({
  prefix,
  finish,
  tassel,
  scale = 1,
  swayDeg = 0,
}) => {
  const imamGrad = `url(#${prefix}-imam-grad)`;
  const linGrad = `url(#${prefix}-gold-lin)`;

  return (
    <g transform={`scale(${scale})`}>
      {/* Ornate Golden Imam / Minaret (المئذنة) */}
      <g>
        {/* Top connector cap */}
        <ellipse cx={0} cy={-3} rx={7} ry={3} fill={linGrad} />
        {/* Flared sculpted minaret shaft */}
        <path
          d="M -5.5 -2
             C -7 8, -11 16, -9 24
             L -6.5 26
             C -8.5 34, -10.5 42, -5.5 49
             L -7 52
             L 7 52
             L 5.5 49
             C 10.5 42, 8.5 34, 6.5 26
             L 9 24
             C 11 16, 7 8, 5.5 -2 Z"
          fill={imamGrad}
          stroke={finish.shadow}
          strokeWidth={0.75}
          strokeOpacity={0.55}
        />
        {/* Decorative collar rings */}
        <ellipse cx={0} cy={12} rx={8.4} ry={2.2} fill={linGrad} stroke={finish.shadow} strokeWidth={0.45} />
        <ellipse cx={0} cy={25} rx={8.6} ry={2.4} fill={linGrad} stroke={finish.shadow} strokeWidth={0.45} />
        <ellipse cx={0} cy={52} rx={7.8} ry={2.4} fill={linGrad} stroke={finish.shadow} strokeWidth={0.5} />
        {/* Crisp vertical glint */}
        <line x1={-2.5} y1={2} x2={-2.2} y2={47} stroke={finish.specular} strokeWidth={1.3} strokeOpacity={0.62} />
      </g>

      {/* Swaying Tassel / Karkousha assembly */}
      <g transform={`translate(0, 54) rotate(${swayDeg})`}>
        {/* Connector knot sphere */}
        <circle cx={0} cy={4} r={4.6} fill={`url(#${prefix}-bead-rad)`} stroke={finish.shadow} strokeWidth={0.5} />
        <line x1={0} y1={8} x2={0} y2={16} stroke={linGrad} strokeWidth={2.4} />

        {tassel === 'silk' && (
          <g transform="translate(0, 14)">
            {/* Golden tassel bell cap */}
            <path d="M -5 0 Q 0 -3 5 0 L 9 11 Q 0 13 -9 11 Z" fill={imamGrad} stroke={finish.shadow} strokeWidth={0.6} />
            <ellipse cx={0} cy={11} rx={9} ry={2.2} fill={linGrad} />
            {/* Silken golden braided strands */}
            {[-7, -5.2, -3.5, -1.7, 0, 1.7, 3.5, 5.2, 7].map((dx, i) => (
              <path
                key={dx}
                d={`M ${dx * 0.85} 12 Q ${dx * 1.15} 34 ${dx * 1.4} ${54 + (i % 2 === 0 ? 4 : 0)}`}
                fill="none"
                stroke={i % 2 === 0 ? finish.highlight : finish.cord}
                strokeWidth={1.6}
                strokeLinecap="round"
                opacity={0.92}
              />
            ))}
          </g>
        )}

        {tassel === 'ottoman' && (
          <g transform="translate(0, 14)">
            {/* Ottoman domed filigree cap */}
            <path
              d="M -6 0 C -8 4, -12 8, -11 13 L 11 13 C 12 8, 8 4, 6 0 Z"
              fill={imamGrad}
              stroke={finish.shadow}
              strokeWidth={0.6}
            />
            <ellipse cx={0} cy={13} rx={11.5} ry={2.5} fill={linGrad} />
            {/* Hanging fine golden chains with tiny droplet beads */}
            {[-9, -4.5, 0, 4.5, 9].map((dx, i) => {
              const len = i === 2 ? 52 : i === 1 || i === 3 ? 44 : 36;
              return (
                <g key={dx}>
                  <line
                    x1={dx}
                    y1={14}
                    x2={dx * 1.18}
                    y2={14 + len}
                    stroke={linGrad}
                    strokeWidth={1.15}
                    strokeDasharray="2.5 1.4"
                  />
                  <circle
                    cx={dx * 1.18}
                    cy={16 + len}
                    r={i === 2 ? 3.5 : 2.7}
                    fill={`url(#${prefix}-bead-rad)`}
                    stroke={finish.shadow}
                    strokeWidth={0.45}
                  />
                </g>
              );
            })}
          </g>
        )}

        {tassel === 'crescent' && (
          <g transform="translate(0, 16)">
            <line x1={0} y1={-4} x2={0} y2={6} stroke={linGrad} strokeWidth={1.8} />
            <circle cx={0} cy={6} r={2.5} fill={`url(#${prefix}-bead-rad)`} />
            {/* Sculpted Gold Crescent */}
            <path
              d="M 0 8
                 A 18 18 0 1 0 15.5 34
                 A 13.8 13.8 0 1 1 0 8 Z"
              transform="translate(2, 2) rotate(-22 0 22)"
              fill={imamGrad}
              stroke={finish.shadow}
              strokeWidth={0.65}
            />
            {/* Delicate 8-point geometric star inside crescent */}
            <path
              d="M 0 -5.5 L 1.4 -1.4 L 5.5 0 L 1.4 1.4 L 0 5.5 L -1.4 1.4 L -5.5 0 L -1.4 -1.4 Z"
              transform="translate(6, 20)"
              fill={finish.specular}
              stroke={finish.deep}
              strokeWidth={0.4}
            />
          </g>
        )}

        {tassel === 'minimal' && (
          <g transform="translate(0, 15)">
            <ellipse cx={0} cy={0} rx={5.5} ry={2.4} fill={linGrad} />
            <circle cx={0} cy={7} r={6} fill={`url(#${prefix}-bead-rad)`} stroke={finish.shadow} strokeWidth={0.5} />
            <ellipse cx={0} cy={15} rx={3} ry={1.6} fill={linGrad} />
            <circle cx={0} cy={20} r={2.4} fill={`url(#${prefix}-bead-rad)`} />
          </g>
        )}
      </g>
    </g>
  );
};

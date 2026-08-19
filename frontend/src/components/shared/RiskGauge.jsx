import React from 'react';

const THEME = {
  stable:             { stroke: '#3fbf7f', glow: 'rgba(63,191,127,0.5)'  },
  needs_attention:    { stroke: '#f0b94a', glow: 'rgba(240,185,74,0.5)'  },
  urgent:             { stroke: '#ff3b3b', glow: 'rgba(255,59,59,0.6)'   },
  assessment_pending: { stroke: 'rgba(245,236,235,0.25)', glow: 'transparent' },
};

export default function RiskGauge({ value = 0, status = 'assessment_pending', size = 110 }) {
  const sw     = 10;                        // stroke width
  const r      = (size - sw) / 2;          // radius
  const circ   = 2 * Math.PI * r;
  const pct    = Math.max(0, Math.min(100, value));
  const offset = circ - (pct / 100) * circ;
  const t      = THEME[status] || THEME.assessment_pending;

  // Inner disc inset: stroke + 5px gap
  const inset  = sw + 6;
  const discSz = size - inset * 2;

  return (
    <div
      className="risk-gauge-root"
      style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}
    >
      {/* Ring SVG — absolutely fills the container */}
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ position: 'absolute', top: 0, left: 0, transform: 'rotate(-90deg)' }}
      >
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          stroke="rgba(255,255,255,0.07)"
          strokeWidth={sw}
          fill="none"
        />
        {/* Progress */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={t.stroke}
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 1s cubic-bezier(.22,1,.36,1), stroke 0.4s ease',
            filter: `drop-shadow(0 0 8px ${t.glow})`,
          }}
        />
      </svg>

      {/* Inner disc — absolutely centred, sized to fit inside ring */}
      <div
        style={{
          position: 'absolute',
          top:    inset,
          left:   inset,
          width:  discSz,
          height: discSz,
          borderRadius: '50%',
          background: 'linear-gradient(145deg, rgba(255,255,255,0.04), rgba(0,0,0,0.40))',
          border: '1px solid rgba(255,255,255,0.06)',
          boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.5)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span style={{
          fontSize: Math.round(size * 0.22),
          fontWeight: 800,
          letterSpacing: '-0.02em',
          color: 'var(--ink, #f3e8e7)',
          lineHeight: 1,
        }}>
          {status === 'assessment_pending' ? '—' : `${Math.round(pct)}%`}
        </span>
        {status !== 'assessment_pending' && (
          <span style={{
            fontSize: 8,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: t.stroke,
            marginTop: 3,
          }}>
            Risk
          </span>
        )}
      </div>
    </div>
  );
}


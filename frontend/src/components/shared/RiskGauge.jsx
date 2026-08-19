import React from 'react';

const COLORS = {
  stable: '#3fbf7f',
  needs_attention: '#f0b94a',
  urgent: '#ff3b3b',
  assessment_pending: 'rgba(245,236,235,0.35)'
};

export default function RiskGauge({ value = 0, status = 'assessment_pending', size = 96 }) {
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, value));
  const offset = circumference - (pct / 100) * circumference;
  const color = COLORS[status] || COLORS.assessment_pending;

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke={color} strokeWidth={stroke} fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 0.9s cubic-bezier(.22,1,.36,1), stroke 0.4s ease',
            filter: `drop-shadow(0 0 6px ${color}66)`
          }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: size * 0.24, fontWeight: 800, color: 'var(--ink)'
      }}>
        {status === 'assessment_pending' ? '—' : `${Math.round(pct)}%`}
      </div>
    </div>
  );
}

import React from 'react';

const CONFIG = {
  stable: { label: 'Stable', cls: 'status-stable' },
  needs_attention: { label: 'Needs Attention', cls: 'status-attention' },
  urgent: { label: 'Urgent', cls: 'status-urgent' },
  assessment_pending: { label: 'Assessment Pending', cls: 'status-pending' }
};

export default function StatusPill({ status }) {
  const c = CONFIG[status] || CONFIG.assessment_pending;
  return (
    <span className={`status-pill ${c.cls}`}>
      <span className="dot" />
      {c.label}
    </span>
  );
}

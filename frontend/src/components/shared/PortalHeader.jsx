import React from 'react';

export default function PortalHeader({ title, subtitle, actions }) {
  return (
    <div className="portal-topbar">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 10 }}>{actions}</div>}
    </div>
  );
}

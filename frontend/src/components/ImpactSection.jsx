import React, { forwardRef } from 'react';

const stats = [
  { value: '50,000+', label: 'Mothers Supported' },
  { value: '200+', label: 'Hospitals Connected' },
  { value: '3 Min', label: 'Average Response' },
  { value: '98%', label: 'Patient Satisfaction' }
];

const ImpactSection = forwardRef((props, ref) => {
  return (
    <section className="content-section" id="impact" ref={ref}>
      <div className="section-container">
        <div className="section-header">
          <span className="section-label">Impact</span>
          <h2 className="section-title">Numbers that<br />speak for themselves</h2>
          <p className="section-subtitle">
            Every statistic represents a mother who received the care she deserved, exactly when she needed it.
          </p>
        </div>
        <div className="stats-grid">
          {stats.map((s, i) => (
            <div className="stat-card" key={i}>
              <span className="stat-value">{s.value}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

ImpactSection.displayName = 'ImpactSection';
export default ImpactSection;
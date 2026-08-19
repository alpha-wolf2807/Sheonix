import React, { forwardRef } from 'react';

const steps = [
  {
    num: '01',
    title: 'Connect',
    desc: 'Sign up and link your care team — nurses, doctors, and hospital records in one secure profile.'
  },
  {
    num: '02',
    title: 'Monitor',
    desc: 'Wearables and routine check-ins feed real-time data into your personalized maternal dashboard.'
  },
  {
    num: '03',
    title: 'Alert',
    desc: 'AI detects risks instantly and alerts the right care provider at the exact moment it matters.'
  },
  {
    num: '04',
    title: 'Coordinate',
    desc: 'Emergency protocols activate automatically — ambulances, hospitals, and care teams move as one.'
  }
];

const HowItWorksSection = forwardRef((props, ref) => {
  return (
    <section className="content-section section-dark" id="how-it-works" ref={ref}>
      <div className="section-container">
        <div className="section-header">
          <span className="section-label">How It Works</span>
          <h2 className="section-title">Care that moves<br />at the speed of life</h2>
          <p className="section-subtitle">
            From first check-in to emergency response, SHEON orchestrates every step seamlessly.
          </p>
        </div>
        <div className="steps-grid">
          {steps.map((s, i) => (
            <div className="step-card" key={i}>
              <span className="step-num">{s.num}</span>
              <h3 className="step-title">{s.title}</h3>
              <p className="step-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

HowItWorksSection.displayName = 'HowItWorksSection';
export default HowItWorksSection;
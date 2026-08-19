import React, { forwardRef } from 'react';

const benefits = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
    title: 'Personalized Care Plans',
    desc: 'Tailored guidance for every stage of your pregnancy journey, adapted to your unique health profile.'
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    ),
    title: '24/7 Support',
    desc: 'Access to care teams, resources, and answers anytime — day or night, weekday or weekend.'
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
    ),
    title: 'Emergency Response',
    desc: 'One-tap emergency activation with instant location sharing to the nearest care team and ambulance.'
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    title: 'Community',
    desc: 'Connect with other mothers, share experiences, and find support in a safe, moderated space.'
  }
];

const ForMothersSection = forwardRef((props, ref) => {
  return (
    <section className="content-section" id="for-mothers" ref={ref}>
      <div className="section-container">
        <div className="section-header">
          <span className="section-label">For Mothers</span>
          <h2 className="section-title">You are never<br />alone in this</h2>
          <p className="section-subtitle">
            SHEON puts world-class maternal care in your hands, with compassion built into every feature.
          </p>
        </div>
        <div className="features-grid">
          {benefits.map((b, i) => (
            <div className="feature-card" key={i}>
              <div className="feature-icon">{b.icon}</div>
              <h3 className="feature-title">{b.title}</h3>
              <p className="feature-desc">{b.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

ForMothersSection.displayName = 'ForMothersSection';
export default ForMothersSection;
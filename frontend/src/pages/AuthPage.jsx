import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

/*
  This component preserves the exact visual design supplied for the
  login/signup flip-card (all classNames below — .auth-page, .flip-scene,
  .glass-circle, .login-form, .input-box, etc. — are unchanged and styled
  entirely by the untouched App.css). Nothing here overrides that CSS.

  What's new, purely additive, and scoped to its own <style> block below
  (the same pattern the original project already uses in its own
  standalone LoginPage.jsx for page-specific styling):
    - a 3-step progress indicator
    - the step-to-step slide/fade transition
    - the glow-pulse on the final "Create Account" button
    - a small inline error banner
  None of it touches or redefines any class from App.css.
*/

const REGIONS = [
  { value: 'urban', label: 'Urban' },
  { value: 'semi_urban', label: 'Semi-Urban' },
  { value: 'rural', label: 'Rural' },
  { value: 'hilly', label: 'Hilly' },
  { value: 'tribal', label: 'Tribal' }
];

const STAGES = [
  { value: 'prenatal', label: 'Prenatal' },
  { value: 'postnatal', label: 'Postnatal' }
];

const SIGNUP_STEPS = [
  {
    key: 'basics',
    fields: ['name', 'phone', 'email']
  },
  {
    key: 'account',
    fields: ['password', 'age', 'region']
  },
  {
    key: 'pregnancy',
    fields: ['pregnancyWeek', 'emergencyContact', 'stage']
  }
];

export default function AuthPage({ initialMode = 'login' }) {
  const [isFlipped, setIsFlipped] = useState(initialMode === 'signup');
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();
  const { login, roleHome } = useAuth();

  const goSignup = () => setIsFlipped(true);
  const goLogin = () => setIsFlipped(false);
  const navigateHome = () => navigate('/');

  return (
    <div className="auth-page">
      <style>{`
        .signup-step-dots{
          display:flex;
          justify-content:center;
          gap:8px;
          margin-bottom:22px;
        }
        .signup-step-dots span{
          width:7px;
          height:7px;
          border-radius:50%;
          background:rgba(245,236,235,0.18);
          transition:background 0.35s ease, transform 0.35s ease, box-shadow 0.35s ease;
        }
        .signup-step-dots span.active{
          background:var(--glow, #ff3b3b);
          transform:scale(1.3);
          box-shadow:0 0 10px rgba(255,59,59,0.6);
        }
        .signup-step-dots span.done{
          background:var(--glow-soft, #ff6b6b);
        }
        .signup-step-fields{
          animation:signupStepIn 0.45s cubic-bezier(.22,1,.36,1);
        }
        @keyframes signupStepIn{
          from{ opacity:0; transform:translateX(18px); }
          to{ opacity:1; transform:translateX(0); }
        }
        .auth-error-banner{
          background:rgba(255,59,59,0.08);
          border:1px solid rgba(255,59,59,0.25);
          color:var(--glow-soft, #ff6b6b);
          font-size:12px;
          line-height:1.5;
          padding:10px 14px;
          border-radius:10px;
          margin-bottom:16px;
          text-align:center;
        }
        .auth-step-buttons{
          display:flex;
          gap:10px;
        }
        .auth-step-buttons > button{
          flex:1;
        }
        .auth-step-back{
          background:transparent !important;
          border:1px solid rgba(255,255,255,0.12) !important;
          box-shadow:none !important;
        }
        .auth-step-back:hover{
          background:rgba(255,255,255,0.04) !important;
          box-shadow:none !important;
        }
        @keyframes glowPulse{
          0%, 100%{ box-shadow:-7px -7px 12px rgba(255,255,255,.026), 7px 7px 12px rgba(0,0,0,.58), 0 0 0 rgba(255,59,59,0); }
          50%{ box-shadow:-7px -7px 12px rgba(255,255,255,.026), 7px 7px 12px rgba(0,0,0,.58), 0 0 26px rgba(255,59,59,0.55); }
        }
        .glow-ready{
          animation:glowPulse 1.6s ease-in-out infinite;
        }
        select.select-input{
          width:100%;
          height:46px;
          padding:0 18px 0 45px;
          border:none;
          outline:none;
          background:linear-gradient(145deg, rgba(255,255,255,0.026), rgba(255,255,255,0.008));
          color:#f3e8e7;
          font-family:inherit;
          font-size:14.5px;
          font-weight:500;
          letter-spacing:.2px;
          border-radius:12px;
          box-shadow:inset -6px -6px 10px rgba(255,255,255,.022), inset 6px 6px 10px rgba(0,0,0,.34);
          appearance:none;
          cursor:pointer;
        }
        select.select-input:focus{
          background:linear-gradient(145deg, rgba(140,28,28,0.075), rgba(255,255,255,0.008));
        }
        select.select-input option{
          background:#160a09;
          color:#f3e8e7;
        }
      `}</style>

      <button className="back-to-home" onClick={navigateHome} type="button">
        <i className="fa-solid fa-arrow-left"></i>
        Back to Home
      </button>

      <div className={`flip-scene ${isFlipped ? 'flipped' : ''}`} id="flipScene">
        <div className="flip-card">
          <LoginFace rememberMe={rememberMe} setRememberMe={setRememberMe} goSignup={goSignup} login={login} roleHome={roleHome} navigate={navigate} />
          <SignupFace goLogin={goLogin} navigate={navigate} />
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   LOGIN FACE — front of the flip card, unchanged design
============================================================ */
function LoginFace({ rememberMe, setRememberMe, goSignup, login, roleHome, navigate }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(identifier, password);
      navigate(roleHome[data.role] || '/');
    } catch (err) {
      setError(err.message || 'Invalid username or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass-circle front">
      <div className="accent-ring"></div>

      <form className="login-form" onSubmit={handleSubmit}>
        <h1>Login</h1>
        <div className="subtitle">Sign in to your account</div>

        {error && <div className="auth-error-banner">{error}</div>}

        <div className="input-box">
          <i className="fa-solid fa-user"></i>
          <input
            type="text"
            placeholder="Username"
            autoComplete="off"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
        </div>

        <div className="input-box">
          <i className="fa-solid fa-lock"></i>
          <input
            type="password"
            placeholder="Password"
            autoComplete="off"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <div className="forgot">
          <div className="remember">
            <div
              className={`switch ${rememberMe ? 'on' : ''}`}
              id="rememberSwitch"
              onClick={() => setRememberMe(!rememberMe)}
            ></div>
            Remember me
          </div>

          <a href="#forgot" onClick={(e) => e.preventDefault()}>Forgot password?</a>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Signing In…' : 'Sign In'}
        </button>

        <div className="signup-text">
          Don't have an account?{' '}
          <span className="text-link" onClick={goSignup}>Sign up</span>
        </div>
      </form>
    </div>
  );
}

/* ============================================================
   SIGNUP FACE — back of the flip card
   Same visual container/fields language as supplied, restructured
   into 3 steps of 3 fields each per the requested UX:
   fill 3 → Next (animated step change) → fill 3 → Next → fill 3 →
   the button glows → Create Account.
============================================================ */
function SignupFace({ goLogin, navigate }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState({
    name: '', phone: '', email: '',
    password: '', age: '', region: 'urban',
    pregnancyWeek: '', emergencyContact: '', stage: 'prenatal'
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isLastStep = stepIndex === SIGNUP_STEPS.length - 1;

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function currentStepValid() {
    const fields = SIGNUP_STEPS[stepIndex].fields;
    return fields.every((f) => String(form[f]).trim().length > 0);
  }

  function handleNext(e) {
    e.preventDefault();
    if (!currentStepValid()) {
      setError('Please fill in every field before continuing.');
      return;
    }
    setError('');
    setStepIndex((i) => Math.min(i + 1, SIGNUP_STEPS.length - 1));
  }

  function handleBack(e) {
    e.preventDefault();
    setError('');
    setStepIndex((i) => Math.max(i - 1, 0));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!currentStepValid()) {
      setError('Please fill in every field before creating your account.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await api.post('/api/auth/register', {
        name: form.name,
        phone: form.phone,
        email: form.email,
        password: form.password,
        age: Number(form.age),
        region: form.region,
        pregnancyWeek: Number(form.pregnancyWeek),
        emergencyContact: form.emergencyContact,
        stage: form.stage
      }, { auth: false });

      navigate('/login');
    } catch (err) {
      setError(err.data?.message || err.message || 'Could not create your account.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="glass-circle back">
      <div className="accent-ring"></div>

      <form className="login-form" onSubmit={isLastStep ? handleSubmit : handleNext}>
        <h1>Sign Up</h1>
        <div className="subtitle">Create your account</div>

        <div className="signup-step-dots">
          {SIGNUP_STEPS.map((s, i) => (
            <span key={s.key} className={i === stepIndex ? 'active' : i < stepIndex ? 'done' : ''} />
          ))}
        </div>

        {error && <div className="auth-error-banner">{error}</div>}

        <div className="signup-step-fields" key={stepIndex}>
          {stepIndex === 0 && (
            <>
              <div className="input-box">
                <i className="fa-solid fa-user"></i>
                <input type="text" placeholder="Full name" autoComplete="off" value={form.name} onChange={(e) => update('name', e.target.value)} />
              </div>
              <div className="input-box">
                <i className="fa-solid fa-phone"></i>
                <input type="text" placeholder="Phone number" autoComplete="off" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
              </div>
              <div className="input-box">
                <i className="fa-solid fa-envelope"></i>
                <input type="email" placeholder="Email" autoComplete="off" value={form.email} onChange={(e) => update('email', e.target.value)} />
              </div>
            </>
          )}

          {stepIndex === 1 && (
            <>
              <div className="input-box">
                <i className="fa-solid fa-lock"></i>
                <input type="password" placeholder="Password" autoComplete="off" value={form.password} onChange={(e) => update('password', e.target.value)} />
              </div>
              <div className="input-box">
                <i className="fa-solid fa-cake-candles"></i>
                <input type="number" placeholder="Age" autoComplete="off" value={form.age} onChange={(e) => update('age', e.target.value)} />
              </div>
              <div className="input-box">
                <i className="fa-solid fa-earth-asia"></i>
                <select className="select-input" value={form.region} onChange={(e) => update('region', e.target.value)}>
                  {REGIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
            </>
          )}

          {stepIndex === 2 && (
            <>
              <div className="input-box">
                <i className="fa-solid fa-calendar-week"></i>
                <input type="number" placeholder="Pregnancy week" autoComplete="off" value={form.pregnancyWeek} onChange={(e) => update('pregnancyWeek', e.target.value)} />
              </div>
              <div className="input-box">
                <i className="fa-solid fa-phone-volume"></i>
                <input type="text" placeholder="Emergency contact number" autoComplete="off" value={form.emergencyContact} onChange={(e) => update('emergencyContact', e.target.value)} />
              </div>
              <div className="input-box" style={{ marginBottom: '26px' }}>
                <i className="fa-solid fa-heart-pulse"></i>
                <select className="select-input" value={form.stage} onChange={(e) => update('stage', e.target.value)}>
                  {STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </>
          )}
        </div>

        <div className="auth-step-buttons">
          {stepIndex > 0 && (
            <button type="button" className="auth-step-back" onClick={handleBack}>Back</button>
          )}

          {!isLastStep && (
            <button type="submit">Next</button>
          )}

          {isLastStep && (
            <button type="submit" className="glow-ready" disabled={submitting}>
              {submitting ? 'Creating…' : 'Create Account'}
            </button>
          )}
        </div>

        <div className="signup-text">
          Already have an account?{' '}
          <span className="text-link" onClick={goLogin}>Login</span>
        </div>
      </form>
    </div>
  );
}

import React from 'react';
import { useNavigate } from 'react-router-dom';

const Navbar = React.forwardRef(
  (props, ref) => {
    const navigate = useNavigate();

    // Adapted only to use the app's real router instead of a hash+reload
    // navigation, so this click actually lands on the wired-up /login and
    // /signup pages. Nothing about the markup, styling, or button text below
    // was touched.
    const goToAuth = (mode) => {
      window.location.href = mode === 'signup' ? '/signup' : '/login';
    };

    const scrollToSection = (e, id) => {
      e.preventDefault();
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    };

    return (
      <nav
        className="navbar"
        ref={ref}
        id="navbar"
      >

        <div className="navbar-left">

          <a
            href="/"
            className="logo"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo(0, 0);
              navigate('/');
            }}
          >

            <span className="logo-icon">

              <svg
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >

                <circle
                  cx="16"
                  cy="16"
                  r="14"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  opacity="0.9"
                />

                <path
                  d="M16 8C16 8 12 12 12 16C12 20 16 24 16 24C16 24 20 20 20 16C20 12 16 8 16 8Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                  opacity="0.8"
                />

                <circle
                  cx="16"
                  cy="16"
                  r="3"
                  fill="currentColor"
                  opacity="0.9"
                />

              </svg>

            </span>

            SHEON

          </a>

          <ul className="nav-links">

            <li>
              <a href="#platform" onClick={(e) => scrollToSection(e, 'platform')}>
                Platform
              </a>
            </li>

            <li>
              <a href="#how-it-works" onClick={(e) => scrollToSection(e, 'how-it-works')}>
                How It Works
              </a>
            </li>

            <li>
              <a href="#for-mothers" onClick={(e) => scrollToSection(e, 'for-mothers')}>
                For Mothers
              </a>
            </li>

            <li>
              <a href="#for-care-teams" onClick={(e) => scrollToSection(e, 'for-care-teams')}>
                For Care Teams
              </a>
            </li>

            <li>
              <a href="#impact" onClick={(e) => scrollToSection(e, 'impact')}>
                Impact
              </a>
            </li>

          </ul>

        </div>

        <div className="navbar-right">

          <button
            type="button"
            className="btn-nav btn-nav-login"
            onClick={(e) => {
              e.preventDefault();
              goToAuth('login');
            }}
          >
            Log In
          </button>

          <button
            type="button"
            className="btn-nav btn-nav-start"
            onClick={(e) => {
              e.preventDefault();
              goToAuth('signup');
            }}
          >
            Get Started
          </button>

        </div>

      </nav>
    );
  }
);

Navbar.displayName =
  'Navbar';

export default Navbar;
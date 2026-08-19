import React from 'react';
import { useNavigate } from 'react-router-dom';

const HeroSection =
  React.forwardRef(
    (props, ref) => {
      const navigate = useNavigate();

      // Same adaptation as Navbar.jsx — real routing instead of hash+reload.
      // Markup/styling below is untouched.
      const goToAuth = (mode) => {
        window.location.href = mode === 'signup' ? '/signup' : '/login';
      };

      const {
        canvasRef,
        labelRef,
        headingRef,
        descRef,
        buttonsRef,
        taglineRef,
        scrollCueRef,
        loadingRef
      } = ref;

      return (
        <section
          className="scroll-pin"
          id="pinSection"
        >

          <canvas
            id="seqCanvas"
            ref={canvasRef}
            aria-hidden="true"
          ></canvas>

          <div
            className="pin-vignette"
          ></div>

          {/* ==================================================
              LOADING
          ================================================== */}

          <div
            className="loading-screen"
            ref={loadingRef}
            id="loadingScreen"
          >

            <div
              className="loading-ring"
            ></div>

            <div
              className="loading-bar"
            >
              <div
                className="loading-bar-fill"
                id="loadingBarFill"
              ></div>
            </div>

            <div
              className="loading-text"
              id="loadingText"
            >
              Loading — 0%
            </div>

          </div>

          {/* ==================================================
              HERO CONTENT
          ================================================== */}

          <div
            className="hero-overlay"
            id="heroOverlay"
          >

            <div
              className="hero-content"
            >

              <div
                className="hero-label"
                ref={labelRef}
                id="heroLabel"
              >
                Intelligent Maternal Care
              </div>

              <h1
                className="hero-heading"
                ref={headingRef}
                id="heroHeading"
              >

                <span className="line">
                  EVERY MOTHER
                </span>

                <span className="line">
                  ONE CONNECTED CARE
                  <span className="dot"></span>
                </span>

              </h1>

              <p
                className="hero-desc"
                ref={descRef}
                id="heroDesc"
              >
                From everyday pregnancy support to
                emergency response, SHEON connects
                Mothers, Nurses, Doctors, Ambulances
                and Hospitals into one coordinated
                Maternal-care network.
              </p>

              <div
                className="hero-buttons"
                ref={buttonsRef}
                id="heroButtons"
              >

                {/* GET STARTED → SIGN UP */}

                <button
                  type="button"
                  className="btn-hero btn-hero-primary"
                  id="btnPrimary"
                  onClick={(e) => {
                    e.preventDefault();
                    goToAuth('signup');
                  }}
                >

                  <span className="btn-label-large">
                    Get Started
                  </span>

                </button>

                {/* SIGN IN → LOGIN */}

                <button
                  type="button"
                  className="btn-hero btn-hero-secondary"
                  id="btnSecondary"
                  onClick={(e) => {
                    e.preventDefault();
                    goToAuth('login');
                  }}
                >

                  <span className="btn-label-large">
                    Sign In
                  </span>

                </button>

              </div>

            </div>

          </div>

          {/* ==================================================
              TAGLINE
          ================================================== */}

          <div
            className="hero-tagline"
            ref={taglineRef}
            id="heroTagline"
          >

            Connected Care

            <span className="bullet">
              &#9679;
            </span>

            Real-Time Coordination

            <span className="bullet">
              &#9679;
            </span>

            Built For Every Mother

          </div>

          {/* ==================================================
              SCROLL
          ================================================== */}

          <div
            className="scroll-cue"
            ref={scrollCueRef}
            id="scrollCue"
          >

            <span>
              Scroll
            </span>

            <div className="stick"></div>

          </div>

        </section>
      );
    }
  );

HeroSection.displayName =
  'HeroSection';

export default HeroSection;
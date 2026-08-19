import React, { useState } from 'react';

const LoginPage = ({ initialMode = 'login' }) => {
  const [flipped, setFlipped] = useState(initialMode === 'signup');
  const [rememberOn, setRememberOn] = useState(false);

  const flipToSignup = (event) => {
    event.preventDefault();

    setFlipped(true);

    window.history.replaceState(
      null,
      '',
      '#/signup'
    );
  };

  const flipToLogin = (event) => {
    event.preventDefault();

    setFlipped(false);

    window.history.replaceState(
      null,
      '',
      '#/login'
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
  };

  const backToLanding = () => {
    window.history.pushState(
      null,
      '',
      '#/'
    );

    window.location.reload();
  };

  return (
    <>
      <style>{`

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        html {
          font-family: "Poppins", sans-serif;
          background: #090506;
        }

        body {
          min-height: 100vh;
          background: #090506;
          overflow: hidden;
        }

        /* =====================================================
           PAGE
        ===================================================== */

        .sheon-login-page {
          position: relative;
          min-height: 100vh;
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          overflow: hidden;

          background:
            radial-gradient(
              ellipse at 50% 38%,
              rgba(140, 28, 28, 0.18) 0%,
              rgba(90, 15, 15, 0.08) 35%,
              transparent 65%
            ),
            #090506;
        }

        /* Subtle SHEON ambient glow */
        .sheon-login-page::before {
          content: "";
          position: absolute;
          inset: -20%;
          pointer-events: none;

          background:
            radial-gradient(
              circle at 20% 50%,
              rgba(140, 28, 28, 0.10),
              transparent 24%
            ),
            radial-gradient(
              circle at 80% 30%,
              rgba(255, 59, 59, 0.05),
              transparent 22%
            );

          filter: blur(55px);
        }

        /* Fine background grid */
        .sheon-login-page::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;

          background:
            linear-gradient(
              rgba(255,255,255,0.018) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(255,255,255,0.018) 1px,
              transparent 1px
            );

          background-size: 80px 80px;
          mask-image:
            radial-gradient(
              ellipse at center,
              black 0%,
              transparent 72%
            );
        }

        /* =====================================================
           BACK TO LANDING
        ===================================================== */

        .back-landing-button {
          position: fixed;
          top: 28px;
          left: 32px;
          z-index: 1000;

          display: inline-flex;
          align-items: center;
          gap: 9px;

          padding: 11px 17px;

          border-radius: 12px;

          border:
            1px solid rgba(255,255,255,0.07);

          color: #bba6a4;

          background:
            linear-gradient(
              145deg,
              rgba(255,255,255,0.035),
              rgba(255,255,255,0.012)
            );

          box-shadow:
            -5px -5px 10px rgba(255,255,255,0.018),
            6px 6px 12px rgba(0,0,0,0.50),
            inset 1px 1px 1px rgba(255,255,255,0.025);

          font-family: "Poppins", sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.45px;

          cursor: pointer;

          transition:
            color 0.3s ease,
            transform 0.3s ease,
            border-color 0.3s ease,
            background 0.3s ease,
            box-shadow 0.3s ease;
        }

        .back-landing-button span {
          font-size: 15px;
          line-height: 1;
          transition:
            transform 0.3s ease;
        }

        .back-landing-button:hover {
          color: #ffeceb;

          border-color:
            rgba(255, 87, 87, 0.26);

          background:
            linear-gradient(
              145deg,
              rgba(140,28,28,0.17),
              rgba(140,28,28,0.06)
            );

          transform:
            translateY(-2px);

          box-shadow:
            -5px -5px 10px rgba(255,255,255,0.018),
            7px 8px 16px rgba(0,0,0,0.56),
            0 0 18px rgba(140,28,28,0.10);
        }

        .back-landing-button:hover span {
          transform:
            translateX(-3px);
        }

        .back-landing-button:active {
          transform:
            translateY(0)
            scale(0.97);

          box-shadow:
            inset 4px 4px 8px rgba(0,0,0,0.38),
            inset -3px -3px 6px rgba(255,255,255,0.018);
        }

        /* =====================================================
           LOGIN WRAPPER
        ===================================================== */

        .login-wrapper {
          position: relative;
          z-index: 10;

          display: flex;
          justify-content: center;
          align-items: center;

          width: 100%;
          min-height: 100vh;
        }

        /* =====================================================
           FLIP PERSPECTIVE
        ===================================================== */

        .flip-scene {
          width: 520px;
          height: 520px;
          perspective: 1800px;
        }

        .flip-card {
          position: relative;
          width: 100%;
          height: 100%;

          transition:
            transform .9s cubic-bezier(.22,1,.36,1);

          transform-style: preserve-3d;
        }

        .flip-scene.flipped .flip-card {
          transform:
            rotateY(180deg);
        }

        /* =====================================================
           ORIGINAL CIRCLE DESIGN
           SAME SHAPE / SIZE / POSITION
        ===================================================== */

        .glass-circle {
          position: absolute;
          inset: 0;

          width: 520px;
          height: 520px;

          border-radius: 50%;

          display: flex;
          justify-content: center;
          align-items: center;

          /*
             ORIGINAL DESIGN:
             light neumorphic surface

             SHEON VERSION:
             same depth language, but crimson-black palette.
          */
          background:
            radial-gradient(
              circle at 35% 25%,
              rgba(255,255,255,0.045),
              transparent 28%
            ),
            radial-gradient(
              circle at 68% 70%,
              rgba(140,28,28,0.12),
              transparent 45%
            ),
            #160a09;

          box-shadow:
            -22px -22px 44px rgba(255,255,255,0.027),
            22px 22px 50px rgba(0,0,0,0.72),
            -1px -1px 1px rgba(255,255,255,0.045) inset;

          z-index: 5;

          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }

        .glass-circle.back {
          transform:
            rotateY(180deg);
        }

        /* =====================================================
           INNER RING
        ===================================================== */

        .glass-circle::before {
          content: "";

          position: absolute;
          inset: 12px;

          border-radius: 50%;

          border:
            1px solid rgba(255,255,255,0.055);

          box-shadow:
            inset 3px 3px 9px rgba(0,0,0,0.23),
            inset -3px -3px 9px rgba(255,255,255,0.022);

          pointer-events: none;
        }

        /* =====================================================
           SUBTLE OUTER ACCENT
        ===================================================== */

        .glass-circle::after {
          content: "";

          position: absolute;
          inset: 22px;

          border-radius: 50%;

          border:
            1px solid rgba(140,28,28,0.06);

          box-shadow:
            0 0 26px rgba(140,28,28,0.045);

          pointer-events: none;
        }

        /* =====================================================
           FORM
        ===================================================== */

        .login-form {
          position: relative;
          width: 290px;
          z-index: 10;
        }

        /* =====================================================
           TITLE
        ===================================================== */

        .login-form h1 {
          color: #f3e8e7;

          font-size: 40px;
          font-weight: 700;

          letter-spacing: .5px;

          margin-bottom: 4px;

          text-align: center;

          text-shadow:
            1px 1px 1px rgba(255,255,255,0.035),
            -2px -2px 1px rgba(0,0,0,0.24);
        }

        .login-form .subtitle {
          text-align: center;

          color: #9e8885;

          font-size: 12.5px;
          font-weight: 500;

          letter-spacing: .3px;

          margin-bottom: 28px;
        }

        /* =====================================================
           INPUT BOX
        ===================================================== */

        .input-box {
          position: relative;
          margin-bottom: 18px;
        }

        /* =====================================================
           ICON
        ===================================================== */

        .input-box i {
          position: absolute;

          left: 18px;
          top: 50%;

          transform:
            translateY(-50%);

          color: #907b78;

          font-size: 15px;

          z-index: 2;

          transition:
            color .35s ease;
        }

        /* =====================================================
           INPUT
        ===================================================== */

        .input-box input {
          width: 100%;
          height: 46px;

          padding:
            0 18px 0 45px;

          border: none;
          outline: none;

          background:
            linear-gradient(
              145deg,
              rgba(255,255,255,0.026),
              rgba(255,255,255,0.008)
            );

          color: #f3e8e7;

          font-family: inherit;

          font-size: 14.5px;
          font-weight: 500;

          letter-spacing: .2px;

          border-radius: 12px;

          box-shadow:
            inset -6px -6px 10px rgba(255,255,255,.022),
            inset 6px 6px 10px rgba(0,0,0,.34);

          transition:
            box-shadow .4s cubic-bezier(.22,1,.36,1),
            transform .4s cubic-bezier(.22,1,.36,1),
            background .35s ease;
        }

        /* =====================================================
           PLACEHOLDER
        ===================================================== */

        .input-box input::placeholder {
          color: #897572;
          font-weight: 400;
        }

        /* =====================================================
           FOCUS
        ===================================================== */

        .input-box input:focus {
          transform:
            translateY(-2px);

          background:
            linear-gradient(
              145deg,
              rgba(140,28,28,0.075),
              rgba(255,255,255,0.008)
            );

          box-shadow:
            inset 3px 3px 6px rgba(120,10,10,.35),
            inset -3px -3px 6px rgba(212,55,55,.22),
            0 0 20px rgba(140,28,28,.045);
        }

        .input-box:focus-within i {
          color: #e35c5c;
        }

        /* =====================================================
           FORGOT / REMEMBER
        ===================================================== */

        .forgot {
          display: flex;
          justify-content: space-between;
          align-items: center;

          margin-top: -1px;
          margin-bottom: 30px;
        }

        .remember {
          display: flex;
          align-items: center;

          gap: 10px;

          font-size: 12px;

          color: #95807d;
        }

        /* =====================================================
           TOGGLE
        ===================================================== */

        .switch {
          position: relative;

          width: 32px;
          height: 18px;

          border: none;

          border-radius: 20px;

          background:
            #160a09;

          box-shadow:
            inset 3px 3px 6px rgba(0,0,0,.35),
            inset -3px -3px 6px rgba(255,255,255,.022);

          cursor: pointer;

          flex-shrink: 0;
        }

        .switch::after {
          content: "";

          position: absolute;

          top: 2px;
          left: 2px;

          width: 14px;
          height: 14px;

          border-radius: 50%;

          background:
            #23110f;

          box-shadow:
            1px 1px 3px rgba(0,0,0,.42);

          transition:
            left .25s ease,
            background .25s ease;
        }

        .switch.on {
          box-shadow:
            inset 3px 3px 6px rgba(120,10,10,.35),
            inset -3px -3px 6px rgba(212,175,55,.10);
        }

        .switch.on::after {
          left: 16px;
          background:
            #a10f0f;
        }

        /* =====================================================
           FORGOT LINK
        ===================================================== */

        .forgot a {
          font-size: 12px;

          color: #95807d;

          text-decoration: none;

          transition:
            color .3s ease;
        }

        .forgot a:hover {
          color: #e35c5c;
        }

        /* =====================================================
           MAIN BUTTON
        ===================================================== */

        .login-form > button {
          position: relative;

          width: 290px;
          height: 40px;

          display: block;

          margin: auto;

          overflow: hidden;

          border: none;
          outline: none;

          border-radius: 12px;

          cursor: pointer;

          font-family: inherit;

          font-size: 15.5px;
          font-weight: 600;

          letter-spacing: 1px;

          text-transform: uppercase;

          color: #f8eceb;

          background:
            #160a09;

          box-shadow:
            -7px -7px 12px rgba(255,255,255,.026),
             7px 7px 12px rgba(0,0,0,.58);

          transition:
            color .4s ease,
            background .4s ease,
            box-shadow .4s ease,
            transform .25s ease;
        }

        /* Original sheen effect */
        .login-form > button::before {
          content: "";

          position: absolute;

          top: 0;
          left: -60%;

          width: 40%;
          height: 100%;

          background:
            linear-gradient(
              115deg,
              transparent,
              rgba(255,255,255,.15),
              transparent
            );

          transform:
            skewX(-20deg);

          transition:
            left .6s ease;
        }

        .login-form > button:hover::before {
          left: 130%;
        }

        /* =====================================================
           BUTTON HOVER
        ===================================================== */

        .login-form > button:hover {
          transform:
            translateY(-2px);

          color: #fff0ef;

          background:
            linear-gradient(
              155deg,
              #b21414 0%,
              #7c0d0d 100%
            );

          box-shadow:
            0 10px 22px rgba(120,10,10,0.36),
            -5px -5px 15px rgba(255,255,255,.026),
            inset 0 1px 1px rgba(255,255,255,.11),
            0 0 20px rgba(140,28,28,.10);
        }

        /* =====================================================
           BUTTON ACTIVE
        ===================================================== */

        .login-form > button:active {
          transform:
            translateY(0)
            scale(.97);

          box-shadow:
            inset 5px 5px 10px rgba(60,5,5,.4),
            inset -5px -5px 10px rgba(212,175,55,.10);
        }

        /* =====================================================
           SIGNUP TEXT
        ===================================================== */

        .login-form .signup-text {
          text-align: center;

          margin-top: 22px;

          font-size: 12px;

          color: #9e8885;
        }

        .login-form .signup-text a {
          color: #e35c5c;

          font-weight: 600;

          text-decoration: none;

          cursor: pointer;

          transition:
            color .3s ease,
            text-shadow .3s ease;
        }

        .login-form .signup-text a:hover {
          color: #fff0ef;

          text-shadow:
            0 0 14px rgba(227,92,92,.24);
        }

        /* =====================================================
           RESPONSIVE
        ===================================================== */

        @media (max-width: 600px) {

          .back-landing-button {
            top: 18px;
            left: 18px;

            padding: 9px 14px;

            font-size: 10px;
          }

          .flip-scene {
            width: 390px;
            height: 390px;
          }

          .glass-circle {
            width: 390px;
            height: 390px;
          }

          .login-form {
            width: 220px;
          }

          .login-form h1 {
            font-size: 34px;
          }

          .login-form .subtitle {
            margin-bottom: 20px;
          }

          .input-box {
            margin-bottom: 14px;
          }

          .input-box input {
            height: 42px;
            font-size: 13px;
            padding-left: 40px;
          }

          .input-box i {
            left: 14px;
            font-size: 14px;
          }

          .forgot {
            margin-bottom: 22px;
          }

          .forgot a {
            font-size: 11px;
          }

          .login-form > button {
            width: 215px;
            height: 44px;
            font-size: 13.5px;
          }
        }

        @media (max-width: 420px) {

          .back-landing-button {
            top: 14px;
            left: 14px;

            padding: 8px 12px;

            border-radius: 10px;

            font-size: 9px;
          }

          .flip-scene {
            width: 330px;
            height: 330px;
          }

          .glass-circle {
            width: 330px;
            height: 330px;
          }

          .login-form {
            width: 185px;
          }

          .login-form h1 {
            font-size: 27px;
          }

          .login-form .subtitle {
            font-size: 11px;
            margin-bottom: 16px;
          }

          .input-box {
            margin-bottom: 12px;
          }

          .input-box input {
            height: 38px;
            font-size: 11px;
            padding-left: 34px;
          }

          .input-box i {
            left: 11px;
            font-size: 12px;
          }

          .forgot {
            margin-bottom: 18px;
          }

          .forgot a {
            font-size: 9px;
          }

          .login-form > button {
            width: 180px;
            height: 40px;
            font-size: 12px;
            border-radius: 10px;
          }
        }

      `}</style>

      {/* =====================================================
          BACK TO LANDING
      ===================================================== */}

      <button
        type="button"
        className="back-landing-button"
        onClick={backToLanding}
        aria-label="Back to SHEON landing page"
      >
        <span>←</span>
        Back to SHEON
      </button>

      {/* =====================================================
          LOGIN / SIGNUP
      ===================================================== */}

      <div className="login-wrapper">
        <div
          className={
            `flip-scene ${
              flipped ? 'flipped' : ''
            }`
          }
          id="flipScene"
        >
          <div className="flip-card">

            {/* FRONT — LOGIN */}

            <div className="glass-circle front">

              <form
                className="login-form"
                onSubmit={handleSubmit}
              >

                <h1>
                  Login
                </h1>

                <div className="subtitle">
                  Sign in to your account
                </div>

                <div className="input-box">
                  <i className="fa-solid fa-user"></i>

                  <input
                    type="text"
                    placeholder="Username"
                    autoComplete="off"
                  />
                </div>

                <div className="input-box">
                  <i className="fa-solid fa-lock"></i>

                  <input
                    type="password"
                    placeholder="Password"
                    autoComplete="off"
                  />
                </div>

                <div className="forgot">

                  <div className="remember">

                    <div
                      className={
                        `switch ${
                          rememberOn
                            ? 'on'
                            : ''
                        }`
                      }
                      id="rememberSwitch"
                      onClick={() =>
                        setRememberOn(
                          (value) => !value
                        )
                      }
                      role="switch"
                      aria-checked={
                        rememberOn
                      }
                    ></div>

                    Remember me

                  </div>

                  <a
                    href="#"
                    onClick={(event) =>
                      event.preventDefault()
                    }
                  >
                    Forgot password?
                  </a>

                </div>

                <button
                  type="submit"
                >
                  Sign In
                </button>

                <div className="signup-text">

                  Don't have an account?{" "}

                  <a
                    id="toSignup"
                    href="#/signup"
                    onClick={flipToSignup}
                  >
                    Sign up
                  </a>

                </div>

              </form>

            </div>

            {/* BACK — SIGN UP */}

            <div className="glass-circle back">

              <form
                className="login-form"
                onSubmit={handleSubmit}
              >

                <h1>
                  Sign Up
                </h1>

                <div className="subtitle">
                  Create your account
                </div>

                <div className="input-box">

                  <i className="fa-solid fa-user"></i>

                  <input
                    type="text"
                    placeholder="Full name"
                    autoComplete="off"
                  />

                </div>

                <div className="input-box">

                  <i className="fa-solid fa-envelope"></i>

                  <input
                    type="email"
                    placeholder="Email"
                    autoComplete="off"
                  />

                </div>

                <div
                  className="input-box"
                  style={{
                    marginBottom: '30px'
                  }}
                >

                  <i className="fa-solid fa-lock"></i>

                  <input
                    type="password"
                    placeholder="Password"
                    autoComplete="off"
                  />

                </div>

                <button
                  type="submit"
                >
                  Create Account
                </button>

                <div className="signup-text">

                  Already have an account?{" "}

                  <a
                    id="toLogin"
                    href="#/login"
                    onClick={flipToLogin}
                  >
                    Login
                  </a>

                </div>

              </form>

            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;
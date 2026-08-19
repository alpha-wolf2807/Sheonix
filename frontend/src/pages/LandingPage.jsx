import {
  useEffect,
  useRef,
  useCallback
} from 'react';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import FallbackNote from '../components/FallbackNote';
import PlatformSection from '../components/PlatformSection';
import HowItWorksSection from '../components/HowItWorksSection';
import ForMothersSection from '../components/ForMothersSection';
import ForCareTeamsSection from '../components/ForCareTeamsSection';
import ImpactSection from '../components/ImpactSection';

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   LANDING PAGE CONFIG
   (unchanged from the supplied App.jsx — only relocated)
============================================================ */

const FRAME_COUNT = 99;

const FRAME_PATH = (i) =>
  'frames/frame_' +
  String(i).padStart(4, '0') +
  '.png';

const PIN_SCROLL_LENGTH = '+=400%';

const TIMING = {
  navbar: { start: 0, end: 0, outStart: 1, outEnd: 1 },
  label: { start: 0, end: 0, outStart: 1, outEnd: 1.1 },
  heading: { start: 0, end: 0, outStart: 1, outEnd: 1.1 },
  desc: { start: 0, end: 0, outStart: 1, outEnd: 1.1 },
  buttons: { start: 0, end: 0, outStart: 1, outEnd: 1.1 },
  tagline: { start: 0, end: 0, outStart: 1, outEnd: 1.1 },
  scrollCue: { start: 0, end: 0, outStart: 0.01, outEnd: 0.15 }
};

const SHIELD_FRAME = 0;

/* ============================================================
   HELPERS
============================================================ */

function easeInOutCubic(t) {
  return t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function getFadeState(progress, timing) {
  const { start, end, outStart, outEnd } = timing;

  if (start === end) {
    if (progress <= start) return 1;
  }

  if (progress < start) return 0;

  if (progress < end) {
    const duration = end - start;
    if (duration <= 0) return 1;
    const t = (progress - start) / duration;
    return easeInOutCubic(t);
  }

  if (progress < outStart) return 1;

  if (progress < outEnd) {
    const duration = outEnd - outStart;
    if (duration <= 0) return 0;
    const t = (progress - outStart) / duration;
    return 1 - easeInOutCubic(t);
  }

  return 0;
}

function getTranslateY(progress, timing, maxOffset) {
  const opacity = getFadeState(progress, timing);
  return (1 - opacity) * maxOffset;
}

/* ============================================================
   LANDING PAGE
============================================================ */

function LandingPage() {
  const canvasRef = useRef(null);

  const navbarRef = useRef(null);
  const labelRef = useRef(null);
  const headingRef = useRef(null);
  const descRef = useRef(null);
  const buttonsRef = useRef(null);
  const taglineRef = useRef(null);
  const scrollCueRef = useRef(null);
  const loadingRef = useRef(null);
  const fallbackRef = useRef(null);

  const platformRef = useRef(null);
  const howItWorksRef = useRef(null);
  const forMothersRef = useRef(null);
  const forCareTeamsRef = useRef(null);
  const impactRef = useRef(null);

  const framesRef = useRef([]);
  const loadedCountRef = useRef(0);
  const framesReadyRef = useRef(false);
  const currentFrameIndexRef = useRef(0);
  const lowPowerModeRef = useRef(false);
  const ctxRef = useRef(null);

  const drawFrame = useCallback((index) => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    const frames = framesRef.current;

    function getDrawableFrame(idx) {
      const img = frames[idx];
      if (img && img.complete && img.naturalWidth) return img;

      for (let d = 1; d < FRAME_COUNT; d++) {
        const back = frames[idx - d];
        if (back && back.complete && back.naturalWidth) return back;

        const forward = frames[idx + d];
        if (forward && forward.complete && forward.naturalWidth) return forward;
      }
      return null;
    }

    const img = getDrawableFrame(index);
    if (!img) return;

    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);

    const scale = Math.max(rect.width / img.width, rect.height / img.height);
    const width = img.width * scale;
    const height = img.height * scale;
    const x = (rect.width - width) / 2;
    const y = (rect.height - height) / 2;

    ctx.drawImage(img, x, y, width, height);
  }, []);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, lowPowerModeRef.current ? 1.5 : 3);
    const rect = canvas.getBoundingClientRect();

    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawFrame(currentFrameIndexRef.current);
  }, [drawFrame]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    ctxRef.current = canvas.getContext('2d');

    const loadingScreen = loadingRef.current;
    const loadingText = document.getElementById('loadingText');
    const loadingBarFill = document.getElementById('loadingBarFill');
    const fallbackNote = fallbackRef.current;

    let timeoutId;

    function finishLoading() {
      if (framesReadyRef.current) return;
      framesReadyRef.current = true;

      resizeCanvas();
      loadingScreen?.classList.add('hidden');
      initScrollAnimation();
    }

    function preloadFrames() {
      for (let i = 1; i <= FRAME_COUNT; i++) {
        const img = new Image();
        img.src = FRAME_PATH(i);

        const onSettled = () => {
          loadedCountRef.current++;
          const pct = Math.round((loadedCountRef.current / FRAME_COUNT) * 100);

          if (loadingText) loadingText.textContent = 'Loading — ' + pct + '%';
          if (loadingBarFill) loadingBarFill.style.width = pct + '%';

          if (loadedCountRef.current === 1) resizeCanvas();
          if (loadedCountRef.current === FRAME_COUNT) finishLoading();
        };

        img.onload = onSettled;
        img.onerror = onSettled;
        framesRef.current.push(img);
      }
    }

    function initScrollAnimation() {
      const shieldProgress = FRAME_COUNT > 1 ? (SHIELD_FRAME - 1) / (FRAME_COUNT - 1) : 0;

      TIMING.buttons.start = Math.max(0, shieldProgress - 0.05);
      TIMING.buttons.end = Math.min(1, shieldProgress + 0.05);
      TIMING.tagline.start = TIMING.buttons.end;
      TIMING.tagline.end = Math.min(1, TIMING.buttons.end + 0.08);

      const navbar = navbarRef.current;
      const heroLabel = labelRef.current;
      const heroHeading = headingRef.current;
      const heroDesc = descRef.current;
      const heroButtons = buttonsRef.current;
      const heroTagline = taglineRef.current;
      const scrollCue = scrollCueRef.current;

      if (!navbar || !heroLabel || !heroHeading || !heroDesc || !heroButtons || !heroTagline || !scrollCue) {
        return;
      }

      const trigger = ScrollTrigger.create({
        trigger: '#pinSection',
        start: 'top top',
        end: PIN_SCROLL_LENGTH,
        pin: true,
        scrub: 0.4,
        onUpdate: (self) => {
          const p = self.progress;
          const idx = Math.round(p * (FRAME_COUNT - 1));
          currentFrameIndexRef.current = idx;
          drawFrame(idx);

          const navOp = getFadeState(p, TIMING.navbar);
          navbar.style.opacity = navOp;
          navbar.style.transform = 'translateY(' + getTranslateY(p, TIMING.navbar, -20) + 'px)';

          const labelOp = getFadeState(p, TIMING.label);
          heroLabel.style.opacity = labelOp;
          heroLabel.style.transform = 'translateY(' + getTranslateY(p, TIMING.label, 30) + 'px)';

          const headOp = getFadeState(p, TIMING.heading);
          heroHeading.style.opacity = headOp;
          heroHeading.style.transform = 'translateY(' + getTranslateY(p, TIMING.heading, 40) + 'px)';

          const descOp = getFadeState(p, TIMING.desc);
          heroDesc.style.opacity = descOp;
          heroDesc.style.transform = 'translateY(' + getTranslateY(p, TIMING.desc, 30) + 'px)';

          heroButtons.style.opacity = 1;
          heroButtons.style.transform = 'none';

          const tagOp = getFadeState(p, TIMING.tagline);
          heroTagline.style.opacity = tagOp;
          heroTagline.style.transform = 'translateY(' + getTranslateY(p, TIMING.tagline, 20) + 'px)';

          const cueOp = getFadeState(p, TIMING.scrollCue);
          scrollCue.style.opacity = cueOp;
        }
      });

      gsap.set(canvas, { opacity: 1 });
      return trigger;
    }

    preloadFrames();

    const handleResize = () => {
      resizeCanvas();
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', handleResize);

    timeoutId = setTimeout(() => {
      if (!framesReadyRef.current) {
        lowPowerModeRef.current = true;
        fallbackNote?.classList.add('show');
        finishLoading();
        setTimeout(() => fallbackNote?.classList.remove('show'), 4000);
      }
    }, 12000);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
      ScrollTrigger.getAll().forEach((t) => t.kill());
      framesRef.current = [];
      loadedCountRef.current = 0;
      framesReadyRef.current = false;
    };
  }, [resizeCanvas, drawFrame]);

  useEffect(() => {
    const sections = [
      platformRef.current,
      howItWorksRef.current,
      forMothersRef.current,
      forCareTeamsRef.current,
      impactRef.current
    ].filter(Boolean);

    if (sections.length === 0) return undefined;

    const createdTriggers = [];

    sections.forEach((section) => {
      const header = section.querySelector('.section-header');
      const items = section.querySelectorAll('.feature-card, .step-card, .stat-card');

      if (header) {
        const tween = gsap.fromTo(
          header,
          { opacity: 0, y: 50 },
          {
            opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
            scrollTrigger: { trigger: section, start: 'top 75%', toggleActions: 'play none none none' }
          }
        );
        if (tween.scrollTrigger) createdTriggers.push(tween.scrollTrigger);
      }

      if (items.length > 0) {
        const tween = gsap.fromTo(
          items,
          { opacity: 0, y: 40 },
          {
            opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out',
            scrollTrigger: { trigger: section, start: 'top 65%', toggleActions: 'play none none none' }
          }
        );
        if (tween.scrollTrigger) createdTriggers.push(tween.scrollTrigger);
      }
    });

    return () => {
      createdTriggers.forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <>
      <Navbar ref={navbarRef} />

      <HeroSection
        ref={{
          canvasRef,
          labelRef,
          headingRef,
          descRef,
          buttonsRef,
          taglineRef,
          scrollCueRef,
          loadingRef
        }}
      />

      <FallbackNote ref={fallbackRef} />

      <PlatformSection ref={platformRef} />
      <HowItWorksSection ref={howItWorksRef} />
      <ForMothersSection ref={forMothersRef} />
      <ForCareTeamsSection ref={forCareTeamsRef} />
      <ImpactSection ref={impactRef} />
    </>
  );
}

export default LandingPage;

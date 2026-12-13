import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { SLIDES_A } from '../content/slides-a';
import { SLIDES_B } from '../content/slides-b';
import { SLIDES_C } from '../content/slides-c';
import { SECTIONS } from '../content/types';

const SLIDES = [...SLIDES_A, ...SLIDES_B, ...SLIDES_C];

export function Deck() {
  const [index, setIndex] = useState(0);
  const [overview, setOverview] = useState(false);
  const [scale, setScale] = useState(1);
  const animRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const total = SLIDES.length;
  const slide = SLIDES[index];

  useEffect(() => {
    const fit = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Keep fixed side-nav clear of the scaled stage so titles never clip under buttons
      const navClear = 56;
      const base = Math.min(w / 1920, h / 1080);
      const sideGap = (w - 1920 * base) / 2;
      const scale = sideGap < navClear ? Math.min((w - navClear * 2) / 1920, h / 1080) : base;
      setScale(Math.max(0.2, scale));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  const go = useCallback(
    (next: number) => {
      setIndex((prev) => {
        const clamped = Math.max(0, Math.min(total - 1, next));
        if (clamped === prev) return prev;
        return clamped;
      });
    },
    [total],
  );

  const next = useCallback(() => go(index + 1), [go, index]);
  const prev = useCallback(() => go(index - 1), [go, index]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // RTL: ArrowLeft = next, ArrowRight = previous
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      // Avoid stealing keys while interacting with 3D canvas / form controls
      if (target?.closest?.('.scene, .ctrl-group, .scene-inspector')) {
        if (e.key === ' ' || e.key.startsWith('Arrow')) return;
      }
      switch (e.key) {
        case 'ArrowLeft':
        case 'PageDown':
          e.preventDefault();
          setOverview(false);
          next();
          break;
        case 'ArrowRight':
        case 'PageUp':
          e.preventDefault();
          setOverview(false);
          prev();
          break;
        case ' ':
          e.preventDefault();
          if (overview) setOverview(false);
          else next();
          break;
        case 'Home':
          e.preventDefault();
          go(0);
          break;
        case 'End':
          e.preventDefault();
          go(total - 1);
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'o':
        case 'O':
          e.preventDefault();
          setOverview((v) => !v);
          break;
        case 'Escape':
          setOverview(false);
          if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, go, total, toggleFullscreen, overview]);

  useEffect(() => {
    const el = animRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(el, { opacity: 1, y: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.48, ease: 'power2.out', clearProps: 'transform' },
      );
    }, el);
    return () => ctx.revert();
  }, [index]);

  const sectionIndex = useMemo(() => SECTIONS.findIndex((s) => s.id === slide.section), [slide.section]);
  const progress = ((index + 1) / total) * 100;

  const jumpToSection = (id: string) => {
    const i = SLIDES.findIndex((s) => s.section === id);
    if (i >= 0) {
      go(i);
      setOverview(false);
    }
  };

  return (
    <div className="viewport">
      {/*
        RTL navigation contract (verified):
        - Previous = RIGHT side, chevron points RIGHT, goes to index-1
        - Next = LEFT side, chevron points LEFT, goes to index+1
        Keyboard: ArrowRight=prev, ArrowLeft=next, Space=next
      */}
      <div className="side-nav side-nav--prev" style={{ visibility: overview ? 'hidden' : 'visible' }}>
        <button
          type="button"
          className="side-nav__btn"
          data-nav="prev"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            prev();
          }}
          disabled={index === 0}
          aria-label="اسلاید قبل"
          title="اسلاید قبل (→)"
        >
          <svg className="side-nav__icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden>
            <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="side-nav__label">قبل</span>
        </button>
      </div>
      <div className="side-nav side-nav--next" style={{ visibility: overview ? 'hidden' : 'visible' }}>
        <button
          type="button"
          className="side-nav__btn"
          data-nav="next"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            next();
          }}
          disabled={index === total - 1}
          aria-label="اسلاید بعد"
          title="اسلاید بعد (←)"
        >
          <svg className="side-nav__icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden>
            <path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="side-nav__label">بعد</span>
        </button>
      </div>

      <div
        className="stage"
        ref={stageRef}
        style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
        tabIndex={0}
        aria-roledescription="ارائه"
        aria-label={`اسلاید ${index + 1} از ${total}: ${slide.nav}`}
      >
        <div className="progress">
          <div className="progress__bar" style={{ width: `${progress}%` }} />
        </div>

        <div className="rail" aria-label="پیمایش بخش‌ها" style={{ pointerEvents: overview ? 'none' : 'auto' }}>
          {SECTIONS.map((s) => {
            const active = s.id === slide.section;
            return (
              <button
                key={s.id}
                className={`rail__dot ${active ? 'rail__dot--on' : ''}`}
                onClick={() => jumpToSection(s.id)}
                aria-label={s.short}
                title={s.short}
              />
            );
          })}
        </div>

        <div key={slide.id} ref={animRef} style={{ position: 'absolute', inset: 0, zIndex: 2 }}>
          {slide.render()}
        </div>

        <div className="chrome">
          <div className="chrome__brand">
            <span>◆</span> TWINNET — DIGITAL TWIN FOR NETWORK OPTIMIZATION
          </div>
          <div className="chrome__center">
            <div className="chrome__tools">
              <button className="chrome__btn" onClick={toggleFullscreen} aria-label="تمام‌صفحه" title="تمام‌صفحه (F)">
                ⛶ <span>تمام‌صفحه</span>
              </button>
              <button
                className="chrome__btn"
                onClick={() => setOverview((v) => !v)}
                aria-label="نمای کلی اسلایدها"
                title="نمای کلی (O)"
              >
                ▦ <span>نمای کلی</span>
              </button>
            </div>
            <div className="chrome__count" aria-live="polite">
              <b>{String(index + 1).padStart(2, '0')}</b>
              <span>/</span>
              <span>{String(total).padStart(2, '0')}</span>
            </div>
          </div>
          <div className="chrome__section">{SECTIONS[sectionIndex]?.short ?? ''}</div>
        </div>

        {overview && (
          <div className="overview" role="dialog" aria-label="نمای کلی اسلایدها">
            <div className="overview__head">
              <h3>نمای کلی · {total} اسلاید</h3>
              <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
                <span className="anno">برای رفتن به اسلاید کلیک کنید · O یا Esc برای بستن</span>
                <button className="ctrl" onClick={() => setOverview(false)}>
                  بستن ✕
                </button>
              </div>
            </div>
            <div className="overview__grid">
              {SLIDES.map((s, i) => (
                <button
                  key={s.id}
                  className={`overview__item ${i === index ? 'overview__item--on' : ''}`}
                  onClick={() => {
                    go(i);
                    setOverview(false);
                  }}
                >
                  <i>{String(i + 1).padStart(2, '0')}</i>
                  <span>{s.nav}</span>
                  <em>{SECTIONS.find((sec) => sec.id === s.section)?.short ?? ''}</em>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

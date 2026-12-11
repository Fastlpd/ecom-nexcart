/**
 * Nexcartia Cast & Render Scroll-Scrubbed Hero Component
 * Exact React implementation of the Cast & Render scroll-linked video architecture.
 *
 * Features:
 * - Direct video blob preloading with fetch pump progress
 * - All-intra video frame scrub with requestAnimationFrame + smoothstep easing
 * - Cue table with dead zones mapping scroll progress to multiple panel cross-fades
 * - Fixed background stage with noise grain and editorial veil gradients
 * - iOS playback unlock on gesture
 * - Fallback for reduced motion and stalled decode
 * - Framework agnostic (Next.js App/Pages Router, Vite + React)
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';

// ============================================================================
// Types
// ============================================================================

export interface PanelCue {
  eyebrow: string;
  headline: string;
  sub: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface CastRenderHeroProps {
  /** Video MP4 URL (ideally 1080p, keyframed all-intra for instant scrubbing) */
  videoUrl?: string;
  /** Custom panel cues array [fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd] */
  panels?: PanelCue[];
  /** Custom CSS class for hero wrapper */
  className?: string;
  /** Brand headline fallback when single hero mode is used */
  headline?: string;
  /** Brand subtitle fallback */
  subtitle?: string;
  /** Primary CTA label */
  ctaLabel?: string;
  /** Primary CTA link */
  ctaHref?: string;
  /** Enable scroll meter bar at the top */
  showMeter?: boolean;
}

// ============================================================================
// Defaults & Cue Configuration
// ============================================================================

const DEFAULT_VIDEO_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/45567745-d826-44a2-a5ce-7ef670944e60.mp4';

const DEFAULT_PANELS: PanelCue[] = [
  {
    eyebrow: 'Nexcartia Storefront · Edition 2025',
    headline: 'Built at four.\nOut by seven.',
    sub: 'Six kinds of mesh, one render farm, and a queue that starts before the sun does.',
    ctaLabel: 'View Collection',
    ctaHref: '#catalog',
  },
  {
    eyebrow: 'Across the studio',
    headline: 'Flat, never bent.',
    sub: 'The mesh should still be clean when it reaches the viewport. We export to order, never before.',
    ctaLabel: 'Explore Categories',
    ctaHref: '#categories',
  },
  {
    eyebrow: 'The Surface & Finish',
    headline: 'Smooth enough to hold a light pass.',
    sub: 'Custom surface shaders whipped every morning, spread to the edge and weighed by the quarter pound.',
    ctaLabel: 'Start a Brief',
    ctaHref: '#cart',
  },
];

const CUES = [
  [0.0, 0.0, 0.15, 0.23],
  [0.35, 0.43, 0.57, 0.65],
  [0.77, 0.85, 1.1, 1.2],
];

const DRIFT = 22; // px counter-scroll drift per panel

function clamp(v: number, a: number, b: number) {
  return v < a ? a : v > b ? b : v;
}

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

function ramp(p: number, a: number, b: number) {
  if (b <= a) return p >= b ? 1 : 0;
  return smooth(clamp((p - a) / (b - a), 0, 1));
}

// ============================================================================
// Main Hero Component
// ============================================================================

export const Hero: React.FC<CastRenderHeroProps> = ({
  videoUrl = DEFAULT_VIDEO_URL,
  panels = DEFAULT_PANELS,
  className = '',
  headline,
  subtitle,
  ctaLabel,
  ctaHref,
  showMeter = true,
}) => {
  const [loadPct, setLoadPct] = useState(0);
  const [isDoneLoading, setIsDoneLoading] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const panelRefs = useRef<(HTMLElement | null)[]>([]);

  const seekTo = useRef(0);
  const seekAt = useRef(0);
  const duration = useRef(0);
  const isReady = useRef(false);
  const isStarted = useRef(false);
  const isAttached = useRef(false);

  // Overwrite panel 0 if single-hero parameters provided
  const activePanels = React.useMemo(() => {
    const copy = [...panels];
    if (headline && copy[0]) {
      copy[0] = {
        ...copy[0],
        headline,
        sub: subtitle || copy[0].sub,
        ctaLabel: ctaLabel || copy[0].ctaLabel,
        ctaHref: ctaHref || copy[0].ctaHref,
      };
    }
    return copy;
  }, [panels, headline, subtitle, ctaLabel, ctaHref]);

  // Handle scroll position reading
  const readScroll = useCallback(() => {
    if (!trackRef.current) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? clamp(window.pageYOffset / max, 0, 1) : 0;
    setScrollProgress(p);

    if (duration.current) {
      seekTo.current = p * duration.current;
    }
  }, []);

  // Frame painting function
  const paintPanels = useCallback((p: number) => {
    activePanels.forEach((_, i) => {
      const el = panelRefs.current[i];
      if (!el) return;
      const c = CUES[i] || [0, 0, 1, 1];
      const enter = ramp(p, c[0], c[1]);
      const leave = ramp(p, c[2], c[3]);
      const opacity = enter * (1 - leave);
      const y = (1 - enter) * DRIFT - leave * DRIFT;

      el.style.opacity = String(opacity);
      el.style.transform = `translate3d(0,${y}px,0)`;
      el.style.pointerEvents = opacity > 0.6 ? 'auto' : 'none';
    });
  }, [activePanels]);

  // Main RAF animation loop
  useEffect(() => {
    let animId: number;

    const frame = () => {
      if (isReady.current && duration.current && videoRef.current) {
        const gap = seekTo.current - seekAt.current;
        if (Math.abs(gap) > 0.0008) {
          seekAt.current += gap * 0.115;
          const vid = videoRef.current;
          if (vid.readyState >= 2 && !vid.seeking) {
            try {
              vid.currentTime = seekAt.current;
            } catch {
              // Ignore seek errors during initial decode
            }
          }
        }
      }

      // Compute scroll progress continuously
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? clamp(window.pageYOffset / max, 0, 1) : 0;
      paintPanels(p);

      animId = requestAnimationFrame(frame);
    };

    animId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(animId);
  }, [paintPanels]);

  // Start hero display
  const start = useCallback(() => {
    if (isStarted.current) return;
    isStarted.current = true;
    isReady.current = true;
    setIsDoneLoading(true);
    readScroll();
    seekAt.current = seekTo.current;
  }, [readScroll]);

  // Attach video source to video element
  const attachVideo = useCallback(
    (src: string) => {
      if (isAttached.current || !videoRef.current) return;
      isAttached.current = true;

      const clip = videoRef.current;

      clip.addEventListener(
        'loadedmetadata',
        () => {
          duration.current = clip.duration || 0;
          clip.pause();
          readScroll();
          seekAt.current = seekTo.current;
          try {
            clip.currentTime = seekAt.current;
          } catch {
            // Ignore initial seek
          }
        },
        { once: true }
      );

      clip.addEventListener('loadeddata', start, { once: true });
      clip.addEventListener('canplaythrough', start, { once: true });
      clip.addEventListener('error', start, { once: true });

      clip.src = src;
      clip.load();

      // Fallback timer if video stalls
      setTimeout(start, 12000);
    },
    [readScroll, start]
  );

  // Preload MP4 video as binary Blob for zero-latency frame scrubbing
  useEffect(() => {
    let bailTimer: NodeJS.Timeout;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;

    bailTimer = setTimeout(() => {
      if (!isAttached.current) {
        controller?.abort();
        setLoadPct(100);
        attachVideo(videoUrl);
      }
    }, 15000);

    const chunks: BlobPart[] = [];
    let got = 0;
    let total = 0;

    fetch(videoUrl, { signal: controller?.signal })
      .then((res) => {
        if (!res.ok || !res.body) throw new Error('Network error');
        total = parseInt(res.headers.get('content-length') || '0', 10);
        const reader = res.body.getReader();

        function pump(): Promise<void> {
          return reader.read().then((r) => {
            if (r.done) return;
            chunks.push(r.value);
            got += r.value.length;
            const pct = total ? got / total : Math.min(got / 11e6, 0.95);
            setLoadPct(Math.round(pct * 100));
            return pump();
          });
        }
        return pump().then(() => new Blob(chunks, { type: 'video/mp4' }));
      })
      .then((blob) => {
        clearTimeout(bailTimer);
        setLoadPct(100);
        attachVideo(URL.createObjectURL(blob));
      })
      .catch(() => {
        clearTimeout(bailTimer);
        setLoadPct(100);
        attachVideo(videoUrl);
      });

    return () => {
      clearTimeout(bailTimer);
      controller?.abort();
    };
  }, [videoUrl, attachVideo]);

  // iOS playback unlock on interaction
  useEffect(() => {
    const unlock = () => {
      const vid = videoRef.current;
      if (!vid) return;
      const p = vid.play();
      if (p && p.then) {
        p.then(() => vid.pause()).catch(() => {});
      } else {
        vid.pause();
      }
    };

    const events = ['touchstart', 'pointerdown', 'wheel', 'keydown'];
    events.forEach((ev) => window.addEventListener(ev, unlock, { once: true, passive: true }));

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, unlock));
    };
  }, []);

  // Scroll and window resize event listeners
  useEffect(() => {
    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', readScroll);
    readScroll();

    return () => {
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('resize', readScroll);
    };
  }, [readScroll]);

  return (
    <div className={`nexcartia-hero-wrapper ${className}`} style={{ position: 'relative' }}>
      {/* Boot Preloader */}
      <div
        className={`nexcartia-boot ${isDoneLoading ? 'done' : ''}`}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 90,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          background: 'var(--color-paper, #f2f0ec)',
          opacity: isDoneLoading ? 0 : 1,
          visibility: isDoneLoading ? 'hidden' : 'visible',
          transition: 'opacity 0.7s cubic-bezier(.22,.61,.36,1), visibility 0.7s',
        }}
      >
        <div style={{ width: '150px', height: '1px', background: 'rgba(13,12,11,.16)', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: '100%',
              background: 'var(--color-ink, #0d0c0b)',
              transform: `scaleX(${loadPct / 100})`,
              transformOrigin: '0 50%',
              transition: 'transform 0.1s linear',
            }}
          />
        </div>
        <p
          style={{
            fontSize: '12.5px',
            letterSpacing: '.05em',
            color: 'rgba(13,12,11,.42)',
            margin: 0,
            fontFamily: 'var(--font-ui, sans-serif)',
          }}
        >
          LOADING {loadPct}%
        </p>
      </div>

      {/* Fixed Background Stage & Video Layer */}
      <div
        className="nexcartia-stage"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          overflow: 'hidden',
          background: 'var(--color-paper, #f2f0ec)',
        }}
      >
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '100%',
            height: '100%',
            transform: 'translate(-50%,-50%) scale(1.02)',
            objectFit: 'cover',
            filter: 'contrast(1.02)',
            willChange: 'transform',
          }}
        />

        {/* Editorial Veil */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'linear-gradient(to bottom, rgba(242,240,236,.62) 0%, rgba(242,240,236,.12) 22%, rgba(242,240,236,.12) 78%, rgba(242,240,236,.66) 100%), radial-gradient(100% 80% at 50% 48%, rgba(242,240,236,0) 0%, rgba(242,240,236,.34) 100%), rgba(242,240,236,.20)',
          }}
        />

        {/* Tactile Grain Overlay */}
        <div
          style={{
            position: 'absolute',
            inset: '-50%',
            opacity: 0.13,
            mixBlendMode: 'multiply',
            pointerEvents: 'none',
            backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3'/></filter><rect width='140' height='140' filter='url(%23n)' opacity='.5'/></svg>")`,
          }}
        />
      </div>

      {/* Top Scroll Progress Meter */}
      {showMeter && (
        <i
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            zIndex: 50,
            height: '2px',
            width: '100%',
            transform: `scaleX(${scrollProgress})`,
            transformOrigin: '0 50%',
            background: 'var(--color-ink, #0d0c0b)',
            opacity: 0.55,
            transition: 'transform 0.05s linear',
          }}
        />
      )}

      {/* Panels Layer */}
      <div
        className="nexcartia-panels"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 20,
          pointerEvents: 'none',
        }}
      >
        {activePanels.map((panel, idx) => (
          <section
            key={idx}
            ref={(el) => { panelRefs.current[idx] = el; }}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: 'max(104px, calc(env(safe-area-inset-top, 0px) + 88px)) clamp(20px, 5vw, 60px) max(96px, calc(env(safe-area-inset-bottom, 0px) + 80px))',
              opacity: 0,
              willChange: 'opacity, transform',
            }}
          >
            <div
              className="eyebrow"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: '6px 12px',
                fontSize: '12.5px',
                letterSpacing: '.045em',
                color: 'rgba(13,12,11,.64)',
                marginBottom: 'clamp(16px,2vw,22px)',
                maxWidth: 'min(46ch, 100%)',
                textAlign: 'center',
              }}
            >
              {panel.eyebrow}
            </div>
            <h1
              style={{
                fontWeight: 300,
                fontSize: 'clamp(34px, 7.1vw, 104px)',
                lineHeight: 0.98,
                letterSpacing: '-.036em',
                maxWidth: '15ch',
                textWrap: 'balance',
                margin: 0,
                color: 'var(--color-ink, #0d0c0b)',
                fontFamily: 'var(--font-display, sans-serif)',
              }}
            >
              {panel.headline.split('\n').map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  {i < panel.headline.split('\n').length - 1 && <br />}
                </React.Fragment>
              ))}
            </h1>
            <p
              style={{
                marginTop: 'clamp(18px,2.2vw,28px)',
                fontSize: 'clamp(15px,1.28vw,19px)',
                lineHeight: 1.5,
                letterSpacing: '-.008em',
                color: 'rgba(13,12,11,.64)',
                maxWidth: 'min(46ch, 100%)',
                textWrap: 'pretty',
                marginBottom: 0,
                fontFamily: 'var(--font-body, sans-serif)',
              }}
            >
              {panel.sub}
            </p>
            <div
              style={{
                marginTop: 'clamp(28px,3.4vw,44px)',
                pointerEvents: 'auto',
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              <a
                href={panel.ctaHref}
                className="pill"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '48px',
                  padding: '0 27px',
                  borderRadius: '999px',
                  background: '#0a0908',
                  color: '#ffffff',
                  fontSize: '15px',
                  fontWeight: 500,
                  letterSpacing: '-.008em',
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  border: '1px solid rgba(10,9,8,.12)',
                  boxShadow: '0 1px 0 rgba(255,255,255,.10) inset',
                  transition: 'transform .4s cubic-bezier(.22,.61,.36,1), background .3s cubic-bezier(.22,.61,.36,1)',
                  maxWidth: 'min(100%, 320px)',
                  fontFamily: 'var(--font-ui, sans-serif)',
                }}
              >
                {panel.ctaLabel}
              </a>
            </div>
          </section>
        ))}
      </div>

      {/* Scroll Track to create scrub height */}
      <div
        ref={trackRef}
        className="nexcartia-track"
        style={{
          position: 'relative',
          zIndex: 1,
          height: '560vh',
          minHeight: '3200px',
        }}
      />
    </div>
  );
};

export const HeroNext = Hero;
export const HeroVite = Hero;
export const HeroPages = Hero;

export default Hero;

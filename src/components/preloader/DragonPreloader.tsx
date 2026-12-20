"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import {
  buildOuterFlightPaths,
  buildReturnDivePath,
  DivePathData,
  DragonAnimationState,
  DragonMeshRig,
  DragonWebGLRenderer,
  LOGO_SIZE,
  OuterFlightPaths,
  ViewportMetrics,
} from "./dragonRig";

gsap.registerPlugin(MotionPathPlugin);

const ASSET_NO_DRAGON = "/logo/malda-logo-no-dragon.webp";
const ASSET_DRAGON = "/logo/dragon-isolated.webp";
const ASSET_ORIGINAL = "/logo/malda-logo-original.webp";

// Slow, majestic flight speed: 1 full lap around the logo (~3s), continues orbiting if page is still loading
const ORBIT_REVOLUTION_SECONDS = 3;
const WAVE_ANGULAR_SPEED = 7.4; // rad/s travelling head -> tail
const MIN_ROTATIONS_BEFORE_RETURN = 1;
const ENTRY_SECTOR = 0.88;
const MAX_READINESS_WAIT_MS = 30000;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = async () => {
      try {
        if (typeof img.decode === "function") {
          await img.decode();
        }
      } catch {
        // Ignore decode rejection if image already loaded
      }
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function waitForAppReadiness(signal: AbortSignal): Promise<void> {
  const windowLoad = new Promise<void>((resolve) => {
    if (document.readyState === "complete") {
      resolve();
      return;
    }
    const onLoad = () => {
      window.removeEventListener("load", onLoad);
      resolve();
    };
    window.addEventListener("load", onLoad, { once: true });
    signal.addEventListener(
      "abort",
      () => window.removeEventListener("load", onLoad),
      { once: true },
    );
  });

  const fontsReady =
    typeof document !== "undefined" && document.fonts?.ready
      ? document.fonts.ready.then(() => undefined).catch(() => undefined)
      : Promise.resolve();

  const nextPaint = new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });

  const safetyTimeout = new Promise<void>((resolve) => {
    const id = window.setTimeout(resolve, MAX_READINESS_WAIT_MS);
    signal.addEventListener("abort", () => window.clearTimeout(id), {
      once: true,
    });
  });

  return Promise.race([
    Promise.all([windowLoad, fontsReady, nextPaint]).then(() => undefined),
    safetyTimeout,
  ]);
}

const PRELOADER_SEEN_KEY = "mfh_preloader_seen";

function shouldSkipPreloader(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.mfhSkipPreloader === "1") return true;
  try {
    if (window.sessionStorage.getItem(PRELOADER_SEEN_KEY) === "1") {
      return true;
    }
    const navEntries = performance.getEntriesByType?.(
      "navigation",
    ) as PerformanceNavigationTiming[];
    if (navEntries?.[0]?.type === "back_forward") {
      return true;
    }
    if (document.referrer) {
      try {
        if (new URL(document.referrer).origin === window.location.origin) {
          return true;
        }
      } catch {
        // Ignore malformed referrer URLs
      }
    }
    if (window.location.hash) {
      return true;
    }
  } catch {
    // Ignore storage/performance access errors
  }
  return false;
}

function markPreloaderSeen() {
  try {
    window.sessionStorage.setItem(PRELOADER_SEEN_KEY, "1");
  } catch {
    // Ignore storage errors (e.g., strict privacy mode)
  }
}

export default function DragonPreloader() {
  const [isMounted, setIsMounted] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const [isReducedMotionFade, setIsReducedMotionFade] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const logoBoxRef = useRef<HTMLDivElement>(null);
  const ringLogoRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const finalLogoRef = useRef<HTMLDivElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (shouldSkipPreloader()) {
      document.documentElement.dataset.mfhSkipPreloader = "1";
      markPreloaderSeen();
      const skipTimer = window.setTimeout(() => {
        window.dispatchEvent(new CustomEvent("mfh:curtain-lifted"));
        setIsMounted(false);
      }, 0);
      return () => window.clearTimeout(skipTimer);
    }

    // Mark seen when the user leaves via any link/navigation (or once curtain lifts)
    // so React Strict Mode double-mounts in dev won't skip the initial preloader.
    const handleLeave = () => markPreloaderSeen();
    const handleLinkClick = (event: MouseEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest("a[href]")
      ) {
        markPreloaderSeen();
      }
    };
    window.addEventListener("pagehide", handleLeave);
    window.addEventListener("beforeunload", handleLeave);
    document.addEventListener("click", handleLinkClick, true);

    let active = true;
    const abortController = new AbortController();

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: DragonWebGLRenderer | null = null;
    let fallbackCtx: CanvasRenderingContext2D | null = null;
    let dragonImgEl: HTMLImageElement | null = null;
    let rig: DragonMeshRig | null = null;
    let outerPaths: OuterFlightPaths | null = null;
    let divePathData: DivePathData | undefined;
    let masterTimeline: gsap.core.Timeline | null = null;
    let tickerFn: ((time: number, deltaTime: number) => void) | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const cleanup = () => {
      active = false;
      abortController.abort();
      window.removeEventListener("pagehide", handleLeave);
      window.removeEventListener("beforeunload", handleLeave);
      document.removeEventListener("click", handleLinkClick, true);
      if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
      }
      if (tickerFn) {
        gsap.ticker.remove(tickerFn);
        tickerFn = null;
      }
      if (masterTimeline) {
        masterTimeline.kill();
        masterTimeline = null;
      }
      if (renderer) {
        renderer.dispose();
        renderer = null;
      }
    };
    cleanupRef.current = cleanup;

    const runReducedMotionSequence = async () => {
      try {
        await Promise.all([
          loadImage(ASSET_ORIGINAL),
          waitForAppReadiness(abortController.signal),
        ]);
      } catch {
        // Proceed to graceful exit even if asset prefetch failed
      }
      if (!active) return;
      if (ringLogoRef.current) {
        gsap.set(ringLogoRef.current, { opacity: 1 });
      }
      if (finalLogoRef.current) {
        gsap.set(finalLogoRef.current, { opacity: 1 });
      }
      setIsReducedMotionFade(true);
      window.setTimeout(() => {
        if (active) setIsExiting(true);
      }, 400);
    };

    if (prefersReducedMotion) {
      runReducedMotionSequence();
      return cleanup;
    }

    let readinessResolved = false;
    let returnTriggered = false;
    let originalLogoReady = false;

    const animState: DragonAnimationState = {
      orbitProgress: ENTRY_SECTOR, // Starts at upper-left open black space; completes 2 full turns back to ENTRY_SECTOR
      diveProgress: 0,
      isDiving: false,
      wavePhase: 0,
      waveAmp: 0.55,
      restMorph: 0,
      flightStretch: 1.14,
      opacity: 0,
    };

    const measureViewport = (): ViewportMetrics => {
      const vw = window.innerWidth || 1280;
      const vh = window.innerHeight || 800;
      const rect = logoBoxRef.current?.getBoundingClientRect();
      const logoSizePx = rect?.width || Math.min(vw * 0.68, vh * 0.54, 390);
      const logoLeft = rect ? rect.left : (vw - logoSizePx) * 0.5;
      const logoTop = rect ? rect.top : (vh - logoSizePx) * 0.5;
      return { width: vw, height: vh, logoLeft, logoTop, logoSizePx };
    };

    let cachedVp: ViewportMetrics = measureViewport();

    const syncCanvasResolution = (
      canvas: HTMLCanvasElement,
      vp: ViewportMetrics,
    ) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.max(2, Math.round(vp.width * dpr));
      const ph = Math.max(2, Math.round(vp.height * dpr));
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      return { pw, ph, dpr };
    };

    const renderFrame = () => {
      const canvas = canvasRef.current;
      if (!canvas || !rig || !outerPaths || animState.opacity <= 0.001) return;
      const vp = cachedVp;
      const { pw, ph, dpr } = syncCanvasResolution(canvas, vp);

      rig.update(stateSnapshot(), vp, outerPaths, divePathData);

      if (renderer) {
        renderer.render(rig, animState.opacity, vp.width, vp.height, pw, ph);
      } else if (fallbackCtx && dragonImgEl) {
        const ctx = fallbackCtx;
        ctx.save();
        ctx.clearRect(0, 0, pw, ph);
        ctx.scale(dpr, dpr);
        ctx.globalAlpha = animState.opacity;
        const logoScale = vp.logoSizePx / LOGO_SIZE;
        const morph = animState.restMorph;
        const pos = MotionPathPlugin.getPositionOnPath(
          animState.isDiving && divePathData
            ? divePathData.rawPath
            : outerPaths.orbitRawPath,
          animState.isDiving
            ? animState.diveProgress
            : animState.orbitProgress % 1,
          true,
        ) as { x: number; y: number; angle: number };
        const ax = vp.logoLeft + (pos.x + (515 - pos.x) * morph) * logoScale;
        const ay = vp.logoTop + (pos.y + (495 - pos.y) * morph) * logoScale;
        ctx.translate(ax, ay);
        ctx.rotate(((pos.angle * Math.PI) / 180 + 0.58) * (1 - morph));
        ctx.scale(logoScale, logoScale);
        ctx.drawImage(dragonImgEl, -515, -495);
        ctx.restore();
      }
    };

    const stateSnapshot = (): DragonAnimationState => animState;

    const triggerReturnSequence = () => {
      if (returnTriggered || !active || !rig || !outerPaths) return;
      returnTriggered = true;

      // Finish the 2nd (or current) full rotation cleanly back at ENTRY_SECTOR (0.88) before diving in
      const currentProgress = animState.orbitProgress;
      const minTargetProgress = ENTRY_SECTOR + MIN_ROTATIONS_BEFORE_RETURN;
      let targetOrbit = Math.max(minTargetProgress, currentProgress);
      const frac = ((targetOrbit % 1) + 1) % 1;
      const deltaToEntry =
        frac <= ENTRY_SECTOR ? ENTRY_SECTOR - frac : 1 - frac + ENTRY_SECTOR;
      // Snap only if within tiny epsilon of ENTRY_SECTOR; otherwise advance forward to ENTRY_SECTOR
      if (deltaToEntry > 0.005 && deltaToEntry < 0.995) {
        targetOrbit += deltaToEntry;
      }

      const remainingOrbit = Math.max(0, targetOrbit - currentProgress);
      const preFlightDuration = remainingOrbit * ORBIT_REVOLUTION_SECONDS;

      const dive = buildReturnDivePath(outerPaths, ENTRY_SECTOR);
      divePathData = dive;

      // Match dive initial velocity to orbit velocity (~orbitLength / ORBIT_REVOLUTION_SECONDS)
      // so the dragon never pauses or slows abruptly before reaching the center.
      const orbitSpeedPxPerSec =
        outerPaths.orbitLength / ORBIT_REVOLUTION_SECONDS;
      const diveArcLen = (1 - dive.entryFraction) * dive.totalLength;
      // With power2.out, initial velocity = 2 * distance / duration
      const diveDuration = Math.min(
        1.65,
        Math.max(1.1, (2 * diveArcLen) / orbitSpeedPxPerSec),
      );

      const tl = gsap.timeline();
      masterTimeline = tl;

      // Step 1: Finish gliding to the dive entry sector without pausing
      if (preFlightDuration > 0.01) {
        tl.to(animState, {
          orbitProgress: targetOrbit,
          duration: preFlightDuration,
          ease: "none",
        });
        tl.call(() => {
          animState.isDiving = true;
          animState.diveProgress = dive.entryFraction;
        });
      } else {
        animState.isDiving = true;
        animState.diveProgress = dive.entryFraction;
      }

      // Step 2 & 3: Continuous-velocity inward dive until dragon settles at exact center rest pose
      tl.to(animState, {
        diveProgress: 1,
        duration: diveDuration,
        ease: "power2.out",
      });

      tl.to(
        animState,
        {
          restMorph: 1,
          flightStretch: 1,
          duration: diveDuration * 0.92,
          ease: "sine.inOut",
        },
        `<${(diveDuration * 0.08).toFixed(3)}`,
      );

      tl.to(
        animState,
        {
          waveAmp: 0,
          duration: diveDuration * 0.96,
          ease: "power2.out",
        },
        "<",
      );

      // Step 4: Seamless crossfade to unmodified original complete logo (only if loaded)
      if (originalLogoReady && finalLogoRef.current) {
        tl.to(finalLogoRef.current, {
          opacity: 1,
          duration: 0.25,
          ease: "power1.inOut",
        });

        tl.to(
          animState,
          {
            opacity: 0,
            duration: 0.1,
            ease: "none",
          },
          ">",
        );
      }

      // Step 5: Brief hold so the complete original logo is clearly appreciated
      tl.to({}, { duration: 0.28 });

      // Step 6: Freeze WebGL ticker so main thread is idle, then trigger Framer Motion GPU curtain rise
      tl.call(() => {
        if (!active) return;
        if (tickerFn) {
          gsap.ticker.remove(tickerFn);
          tickerFn = null;
        }
        window.dispatchEvent(new CustomEvent("mfh:curtain-rising"));
        setIsExiting(true);
      });
    };

    const init = async () => {
      // Load ring & final logo in background without blocking the flying dragon animation
      loadImage(ASSET_ORIGINAL)
        .then(() => {
          if (active) originalLogoReady = true;
        })
        .catch(() => {
          // Keep settled WebGL/canvas dragon if slow connection skips final image
        });

      try {
        // Load ring + dragon together (both preloaded in <head>, ~68 KB total)
        // so the logo and flying dragon appear simultaneously in the exact same frame.
        const [, dragonImg] = await Promise.all([
          loadImage(ASSET_NO_DRAGON),
          loadImage(ASSET_DRAGON),
        ]);
        if (!active || !canvasRef.current) return;

        dragonImgEl = dragonImg;

        const maskCanvas = document.createElement("canvas");
        maskCanvas.width = LOGO_SIZE;
        maskCanvas.height = LOGO_SIZE;
        const maskCtx = maskCanvas.getContext("2d");
        let alphaData: Uint8ClampedArray | undefined;
        if (maskCtx) {
          maskCtx.drawImage(dragonImg, 0, 0, LOGO_SIZE, LOGO_SIZE);
          alphaData = maskCtx.getImageData(0, 0, LOGO_SIZE, LOGO_SIZE).data;
        }

        rig = new DragonMeshRig(alphaData, LOGO_SIZE, LOGO_SIZE);
        cachedVp = measureViewport();
        outerPaths = buildOuterFlightPaths(cachedVp);

        if (overlayRef.current && typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(() => {
            if (!active || returnTriggered) return;
            cachedVp = measureViewport();
            outerPaths = buildOuterFlightPaths(cachedVp);
          });
          resizeObserver.observe(overlayRef.current);
        }

        try {
          renderer = new DragonWebGLRenderer(canvasRef.current, dragonImg, rig);
        } catch {
          fallbackCtx = canvasRef.current.getContext("2d");
        }

        tickerFn = (_time, deltaMs) => {
          if (!active) return;
          const dt = Math.min(0.05, deltaMs / 1000);

          if (!animState.isDiving && !returnTriggered) {
            animState.orbitProgress += dt / ORBIT_REVOLUTION_SECONDS;
          }
          if (animState.waveAmp > 0.0001) {
            animState.wavePhase += dt * WAVE_ANGULAR_SPEED;
          }

          renderFrame();

          // Begin return sequence once readiness resolves and 2 full rotations are nearly complete
          if (
            readinessResolved &&
            !returnTriggered &&
            animState.orbitProgress >=
              ENTRY_SECTOR + MIN_ROTATIONS_BEFORE_RETURN - 0.15
          ) {
            triggerReturnSequence();
          }
        };

        gsap.ticker.add(tickerFn);

        // Reveal logo ring and moving dragon simultaneously
        gsap.to(animState, {
          opacity: 1,
          waveAmp: 1,
          duration: 0.3,
          ease: "power2.out",
        });
        if (ringLogoRef.current) {
          gsap.to(ringLogoRef.current, {
            opacity: 1,
            duration: 0.3,
            ease: "power2.out",
          });
        }

        // Wait until the full page loads; while pending, the dragon keeps orbiting smoothly
        await waitForAppReadiness(abortController.signal);
        if (active) {
          readinessResolved = true;
        }
      } catch {
        if (!active) return;
        setIsReducedMotionFade(true);
        setIsExiting(true);
      }
    };

    init();

    return cleanup;
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <motion.div
      ref={overlayRef}
      data-mfh-preloader
      role="status"
      aria-live="polite"
      aria-busy={!isExiting}
      aria-label="Loading Malda Food House"
      initial={false}
      animate={
        isReducedMotionFade
          ? { opacity: isExiting ? 0 : 1 }
          : { y: isExiting ? "-100%" : "0%" }
      }
      transition={
        isReducedMotionFade
          ? { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
          : { duration: 1.55, ease: [0.65, 0, 0.35, 1] }
      }
      onAnimationComplete={() => {
        if (isExiting) {
          markPreloaderSeen();
          window.dispatchEvent(new CustomEvent("mfh:curtain-lifted"));
          cleanupRef.current?.();
          setIsMounted(false);
        }
      }}
      className={`fixed inset-x-0 top-0 bottom-0 z-[9999] min-h-[100lvh] w-full bg-[#000000] select-none overflow-hidden overscroll-none will-change-transform ${
        isExiting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Centered logo stage inside visible dynamic viewport so logo stays centered on mobile */}
      <div
        className="flex h-[100dvh] w-full items-center justify-center"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div
          ref={logoBoxRef}
          className="relative aspect-square w-[min(68vw,54dvh,390px)]"
        >
          {/* Layer 2: Stationary original logo without the central dragon (revealed together with dragon) */}
          <div
            ref={ringLogoRef}
            className="absolute inset-0 z-[1] h-full w-full opacity-0 pointer-events-none"
          >
            <Image
              src={ASSET_NO_DRAGON}
              alt="Malda Food House emblem"
              width={LOGO_SIZE}
              height={LOGO_SIZE}
              priority
              fetchPriority="high"
              unoptimized
              draggable={false}
              className="h-full w-full object-contain pointer-events-none"
            />
          </div>

          {/* Layer 4: Unmodified original complete logo for pixel-perfect final reconstruction */}
          <div
            ref={finalLogoRef}
            className="absolute inset-0 z-[10] h-full w-full opacity-0 pointer-events-none"
          >
            <Image
              src={ASSET_ORIGINAL}
              alt="Malda Food House — Pure Special Chinese"
              width={LOGO_SIZE}
              height={LOGO_SIZE}
              loading="eager"
              fetchPriority="low"
              unoptimized
              draggable={false}
              className="h-full w-full object-contain pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* Layer 3: Dragon canvas aligned to visible viewport (avoids stretching under mobile gesture bar) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[100dvh] w-full"
      />
    </motion.div>
  );
}

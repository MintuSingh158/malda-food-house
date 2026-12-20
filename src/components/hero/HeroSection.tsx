"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { SiZomato } from "react-icons/si";
import BrandWordmarkSvg from "./BrandWordmarkSvg";
import SteamCanvas from "./SteamCanvas";
import {
  DESKTOP_TOPPINGS,
  FloatingToppingItem,
  MOBILE_TOPPINGS,
} from "./heroToppingsData";

const ZOMATO_URL =
  "https://www.zomato.com/malda/malda-food-house-malda-locality/order";

const NOOP_SUBSCRIBE = () => () => {};
const getIsMobileClient = () =>
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const getIsMobileServer = () => false;

const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Menu", href: "#menu" },
  { label: "Gallery", href: "#gallery" },
  { label: "Story", href: "#story" },
  { label: "Contact", href: "#contact" },
];

function FloatingTopping({
  item,
  released,
  reducedMotion,
}: {
  item: FloatingToppingItem;
  released: boolean;
  reducedMotion: boolean;
}) {
  // Convert parent-stage origin offset into element-relative percentages for GPU transform
  const dxSelf = `${(item.fromDxPct / Math.max(0.1, item.widthPct)) * 100}%`;
  const dySelf = `${(item.fromDyPct / Math.max(0.1, item.heightPct)) * 100}%`;

  if (reducedMotion) {
    return (
      <div
        style={{
          left: `${item.leftPct}%`,
          top: `${item.topPct}%`,
          width: `${item.widthPct}%`,
          height: `${item.heightPct}%`,
        }}
        className="pointer-events-none absolute z-[3]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  return (
    <motion.div
      style={{
        left: `${item.leftPct}%`,
        top: `${item.topPct}%`,
        width: `${item.widthPct}%`,
        height: `${item.heightPct}%`,
      }}
      initial={{
        x: dxSelf,
        y: dySelf,
        scale: 0.35,
        rotate: item.rotFrom,
        opacity: 0,
      }}
      animate={
        released
          ? {
              x: "0%",
              y: "0%",
              scale: 1,
              rotate: 0,
              opacity: 1,
            }
          : {
              x: dxSelf,
              y: dySelf,
              scale: 0.35,
              rotate: item.rotFrom,
              opacity: 0,
            }
      }
      transition={{
        duration: 1.05,
        delay: item.delay,
        ease: [0.18, 0.9, 0.3, 1],
      }}
      className="pointer-events-none absolute z-[3] will-change-transform"
    >
      <motion.div
        animate={
          released
            ? {
                y: [0, -item.floatY, 0],
                x: [0, item.floatX, 0],
                rotate: [0, item.rotSway, 0],
              }
            : { y: 0, x: 0, rotate: 0 }
        }
        transition={{
          duration: item.floatDur,
          delay: 0.9 + item.delay,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="h-full w-full will-change-transform"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.src}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="h-full w-full object-contain"
        />
      </motion.div>
    </motion.div>
  );
}

export default function HeroSection() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bubbleOrigin, setBubbleOrigin] = useState("calc(100% - 34px) 34px");
  const [toppingsReleased, setToppingsReleased] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const isMobile = useSyncExternalStore(
    NOOP_SUBSCRIBE,
    getIsMobileClient,
    getIsMobileServer
  );

  const handleToggleMenu = () => {
    if (!mobileMenuOpen && menuButtonRef.current) {
      const rect = menuButtonRef.current.getBoundingClientRect();
      setBubbleOrigin(`${Math.round(rect.left + rect.width / 2)}px ${Math.round(rect.top + rect.height / 2)}px`);
    }
    setMobileMenuOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    let timerId: number | undefined;
    let fallbackId: number | undefined;

    const releaseAfterLift = () => {
      // Launch toppings immediately once the loader curtain slide-up finishes
      setToppingsReleased(true);
    };

    // Check if preloader is currently mounted; if not, release immediately
    const hasPreloader = Boolean(document.querySelector('[role="status"]'));
    if (!hasPreloader) {
      timerId = window.setTimeout(() => setToppingsReleased(true), 0);
    } else {
      window.addEventListener("mfh:curtain-lifted", releaseAfterLift, {
        once: true,
      });
      // Safety fallback if preloader takes unusually long or unmounts unexpectedly
      fallbackId = window.setTimeout(() => setToppingsReleased(true), 14000);
    }

    return () => {
      window.removeEventListener("mfh:curtain-lifted", releaseAfterLift);
      if (timerId) window.clearTimeout(timerId);
      if (fallbackId) window.clearTimeout(fallbackId);
    };
  }, []);

  return (
    <section
      id="home"
      className="relative min-h-[100dvh] w-full overflow-hidden bg-gradient-to-b from-[#230001] via-[#4a0003] to-[#680104] text-[#FFF8F0]"
    >
      {/* Desktop / Landscape Stage (lg+) */}
      <div className="pointer-events-none absolute inset-0 hidden items-center justify-center overflow-hidden lg:flex">
        <div className="relative aspect-[16/9] min-h-full min-w-full shrink-0 scale-[1.06] origin-[72%_74%]">
          <Image
            src="/images/hero-noodles-desktop-base.jpg"
            alt="Malda Food House signature stir-fried Chinese noodles in a hand-painted porcelain bowl"
            fill
            priority
            quality={95}
            sizes="100vw"
            className="object-cover"
          />

          {/* Continuous animated steam rising from the hot noodles */}
          <SteamCanvas
            originXPct={68.5}
            originYPct={52}
            spreadPct={8}
            risePct={36}
            className="absolute inset-0 z-[2] h-full w-full"
          />

          {/* Separated floating spices & herbs bursting out of the bowl into mid-air */}
          {DESKTOP_TOPPINGS.map((item) => (
            <FloatingTopping
              key={item.src}
              item={item}
              released={toppingsReleased}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>

        {/* Left crimson vignette keeping typography crisp */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[4] bg-gradient-to-r from-[#220001]/80 via-[#380002]/25 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 z-[4] h-32 bg-gradient-to-b from-[#1d0001]/65 to-transparent"
        />
      </div>

      {/* Mobile & Tablet Portrait Stage (< lg) — enlarged bowl & toppings lifted closer to hero copy */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center overflow-hidden lg:hidden">
        {/* Seamless tabletop radial continuation under the lifted food stage */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[14dvh] bg-[radial-gradient(ellipse_75%_90%_at_50%_0%,_#c64b49_0%,_#961019_58%,_#5c0105_100%)]"
        />
        <div className="relative mb-[5dvh] aspect-[3/4] w-[158%] max-w-[680px] shrink-0 [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_90%,transparent_100%)]">
          <Image
            src="/images/hero-noodles-mobile-base.jpg"
            alt="Malda Food House signature stir-fried Chinese noodles in a hand-painted porcelain bowl"
            fill
            priority
            quality={95}
            sizes="(max-width: 680px) 160vw, 680px"
            className="object-cover"
          />

          {/* Continuous animated steam rising from the hot noodles */}
          <SteamCanvas
            originXPct={51.5}
            originYPct={63}
            spreadPct={13.5}
            risePct={32}
            className="absolute inset-0 z-[2] h-full w-full"
          />

          {/* Separated floating spices & herbs bursting out of the bowl into mid-air */}
          {MOBILE_TOPPINGS.map((item) => (
            <FloatingTopping
              key={item.src}
              item={item}
              released={toppingsReleased}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>

      {/* Top Navigation Bar */}
      <header
        className={`relative mx-auto flex w-full max-w-[1440px] items-center justify-between px-4 pt-4 pb-2 sm:px-8 sm:pt-5 md:px-12 lg:px-16 lg:pt-7 ${
          mobileMenuOpen ? "z-[60]" : "z-20"
        }`}
      >
        {/* [logo] [MALDA FOOD HOUSE] */}
        <a
          href="#home"
          className="group flex items-center gap-2.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F2AC4B] sm:gap-3.5"
        >
          <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white shadow-[0_6px_18px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11 lg:h-14 lg:w-14">
            <Image
              src="/logo/malda-logo-white-badge.png"
              alt="Malda Food House logo"
              fill
              priority
              sizes="(max-width: 640px) 36px, (max-width: 1024px) 44px, 56px"
              className="object-cover"
            />
          </div>
          <BrandWordmarkSvg className="-mt-1 h-[31px] w-auto shrink-0 sm:-mt-1.5 sm:h-10 lg:h-12" />
        </a>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex xl:gap-9"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm font-medium tracking-wide text-[#FFF8F0]/85 transition-colors duration-200 hover:text-[#F2AC4B]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA + Mobile Hamburger */}
        <div className="flex items-center gap-3">
          <a
            href={ZOMATO_URL}
            target={isMobile ? undefined : "_blank"}
            rel="noopener noreferrer"
            className="hidden gap-2 rounded-full bg-[#F2AC4B] px-5 py-2.5 text-sm font-semibold tracking-wide text-[#1D0402] shadow-[0_8px_24px_rgba(242,172,75,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F7BE6B] hover:shadow-[0_12px_28px_rgba(242,172,75,0.4)] lg:inline-flex lg:items-center lg:justify-center"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E23744] text-white">
              <SiZomato className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span>Order from Zomato</span>
          </a>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={handleToggleMenu}
            aria-label={
              mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileMenuOpen}
            className={`relative z-[60] inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-sm transition-colors sm:h-10 sm:w-10 lg:hidden ${
              mobileMenuOpen
                ? "border-[#F2AC4B]/70 bg-[#3a0002]/90 text-[#F2AC4B]"
                : "border-[#FFF8F0]/20 bg-[#260001]/70 text-[#FFF8F0] hover:border-[#F2AC4B]/60 hover:text-[#F2AC4B]"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileMenuOpen ? (
                <motion.span
                  key="close"
                  initial={{ opacity: 0, rotate: -90, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 90, scale: 0.7 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex"
                >
                  <X className="h-4 w-4 sm:h-5 sm:w-5" />
                </motion.span>
              ) : (
                <motion.span
                  key="open"
                  initial={{ opacity: 0, rotate: 90, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: -90, scale: 0.7 }}
                  transition={{ duration: 0.2 }}
                  className="inline-flex"
                >
                  <Menu className="h-4 w-4 sm:h-5 sm:w-5" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </header>

      {/* Full-Screen Bubble Expansion Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-bubble-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { clipPath: `circle(18px at ${bubbleOrigin})` }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { clipPath: `circle(155vmax at ${bubbleOrigin})` }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { clipPath: `circle(0px at ${bubbleOrigin})` }
            }
            transition={{
              duration: prefersReducedMotion ? 0.2 : 0.68,
              ease: [0.65, 0, 0.35, 1],
            }}
            className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[radial-gradient(circle_at_88%_6%,_#7a0207_0%,_#380002_44%,_#180001_100%)] px-6 pt-24 pb-8 sm:px-10 sm:pt-28 lg:hidden"
          >
            {/* Menu links appear after the bubble finishes expanding across the screen */}
            <motion.nav
              aria-label="Mobile navigation"
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    delayChildren: prefersReducedMotion ? 0 : 0.36,
                    staggerChildren: prefersReducedMotion ? 0 : 0.06,
                  },
                },
                exit: {
                  transition: { duration: 0.12 },
                },
              }}
              className="my-auto py-8"
            >
              <ul className="flex flex-col gap-3 sm:gap-4">
                {NAV_LINKS.map((item, idx) => (
                  <motion.li
                    key={item.label}
                    variants={{
                      hidden: { opacity: 0, y: 20 },
                      visible: {
                        opacity: 1,
                        y: 0,
                        transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                      },
                      exit: {
                        opacity: 0,
                        y: 8,
                        transition: { duration: 0.14 },
                      },
                    }}
                  >
                    <a
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="group flex items-baseline gap-4 py-1.5 text-[#FFF8F0] transition-colors hover:text-[#F2AC4B]"
                    >
                      <span className="font-mono text-xs tracking-widest text-[#F2AC4B]/70 transition-colors group-hover:text-[#F2AC4B]">
                        0{idx + 1}
                      </span>
                      <span className="font-display text-[clamp(2rem,8.5vw,3rem)] leading-none tracking-[0.05em]">
                        {item.label.toUpperCase()}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 18 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
                  },
                  exit: { opacity: 0, transition: { duration: 0.14 } },
                }}
                className="mt-8"
              >
                <a
                  href={ZOMATO_URL}
                  target={isMobile ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-full bg-[#F2AC4B] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#1D0402] shadow-[0_12px_30px_rgba(242,172,75,0.35)] transition-transform active:scale-[0.98]"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E23744] text-white">
                    <SiZomato className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>Order from Zomato</span>
                </a>
              </motion.div>
            </motion.nav>

            {/* Footer accent inside expanded menu */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.35, delay: prefersReducedMotion ? 0 : 0.55 }}
              className="font-logo text-[11px] uppercase tracking-[0.2em] text-[#FFF8F0]/55"
            >
              Pure Special Chinese &bull; Hand-Tossed Daily
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Content */}
      <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-76px)] w-full max-w-[1440px] flex-col justify-start px-5 pt-[7.5dvh] pb-10 sm:px-8 sm:pt-[8.5dvh] lg:min-h-[calc(100dvh-96px)] lg:justify-center lg:px-16 lg:pt-0 lg:pb-16">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="font-display max-w-[92vw] sm:max-w-lg lg:max-w-[50%]"
        >
          <h1 className="text-[clamp(1.85rem,8.4vw,4.75rem)] leading-[0.96] tracking-[0.04em] text-[#FFF8F0] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
            <span className="block">TASTE THE</span>
            <span className="block lg:whitespace-nowrap">DRAGON WOK</span>
          </h1>

          <p className="mt-2.5 text-[clamp(0.78rem,3.1vw,1.55rem)] leading-snug tracking-[0.055em] text-[#F2AC4B] drop-shadow-[0_3px_14px_rgba(0,0,0,0.4)] sm:mt-3 lg:mt-4">
            HAND-TOSSED NOODLES &amp; BOLD SPICES
          </p>

          <div className="mt-4 flex items-center gap-4 sm:mt-6 lg:mt-8">
            <a
              href="#menu"
              className="inline-flex items-center justify-center rounded-full bg-[#F2AC4B] px-5 py-2.5 font-sans text-xs font-semibold tracking-wide text-[#1D0402] shadow-[0_10px_28px_rgba(242,172,75,0.3)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F7BE6B] hover:shadow-[0_14px_32px_rgba(242,172,75,0.45)] sm:px-7 sm:py-3 sm:text-sm lg:px-8 lg:py-3.5 lg:text-base"
            >
              Explore Menu
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

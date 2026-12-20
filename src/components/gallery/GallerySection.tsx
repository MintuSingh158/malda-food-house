"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Film } from "lucide-react";

interface VideoReelItem {
  id: string;
  src: string;
  poster: string;
  title: string;
  tag: string;
  ratio: "9:16" | "16:9";
}

const FEATURED_LANDSCAPE_VIDEO: VideoReelItem = {
  id: "wok-fire",
  src: "/content/4.mp4",
  poster: "/content/posters/4.jpg",
  title: "Restaurant Walkthrough & Live Kitchen",
  tag: "Inside the Venue",
  ratio: "16:9",
};

const VERTICAL_REELS: VideoReelItem[] = [
  {
    id: "banquet-celebrations",
    src: "/content/1.mp4",
    poster: "/content/posters/1.jpg",
    title: "Special Days & Live Music Banquet",
    tag: "Banquet Events",
    ratio: "9:16",
  },
  {
    id: "dining-catering",
    src: "/content/2.mp4",
    poster: "/content/posters/2.jpg",
    title: "Restaurant Dining & Full Catering",
    tag: "Dine-In & Catering",
    ratio: "9:16",
  },
  {
    id: "hospitality-hall",
    src: "/content/3.mp4",
    poster: "/content/posters/3.jpg",
    title: "Hospitality & Flaming Wok Craft",
    tag: "Dining & Kitchen",
    ratio: "9:16",
  },
];

function VideoGalleryCard({
  item,
  reducedMotion,
  delayIndex = 0,
  className = "",
}: {
  item: VideoReelItem;
  reducedMotion: boolean;
  delayIndex?: number;
  className?: string;
}) {
  const isPortrait = item.ratio === "9:16";

  return (
    <motion.article
      initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.55,
        delay: reducedMotion ? 0 : delayIndex * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`group relative overflow-hidden rounded-[22px] bg-[#140001] shadow-[0_22px_54px_rgba(0,0,0,0.52)] ring-1 ring-[#FFF8F0]/14 transition-all duration-300 hover:ring-[#F2AC4B]/45 sm:rounded-[26px] ${
        isPortrait ? "aspect-[9/16]" : "aspect-video"
      } ${className}`}
    >
      <video
        src={item.src}
        poster={item.poster}
        autoPlay={!reducedMotion}
        loop
        muted
        playsInline
        controls={false}
        preload="metadata"
        className="pointer-events-none h-full w-full object-cover"
      />

      {/* Top Category Tag */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center p-3 sm:p-4">
        <span className="font-logo inline-flex items-center gap-1.5 rounded-full border border-[#FFF8F0]/18 bg-[#120001]/70 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-[#FFF8F0] backdrop-blur-md sm:text-[10px]">
          <Film className="h-3 w-3 text-[#F2AC4B]" aria-hidden="true" />
          <span>{item.tag}</span>
        </span>
      </div>

      {/* Bottom Scrim & Caption */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0D0001]/95 via-[#0D0001]/45 to-transparent"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-3.5 sm:p-5">
        <h3 className="font-logo text-xs leading-snug font-semibold text-[#FFF8F0] drop-shadow sm:text-sm">
          {item.title}
        </h3>
      </div>
    </motion.article>
  );
}

/**
 * Third landing section showcasing auto-looping muted 9:16 banquet/dining
 * reels and the 16:9 venue & wok walkthrough from /content/.
 */
export default function GallerySection() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-section-heading"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#230001] via-[#590002] to-[#3B0002] py-14 sm:py-20 lg:py-26"
    >
      {/* Hero-matched crimson studio backdrop key-light & perimeter vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_78%_54%_at_50%_48%,_#a50213_0%,_rgba(128,2,10,0.68)_46%,_transparent_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#1d0001]/75 via-[#230001]/35 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#230001]/70 via-[#4a0003]/30 to-transparent"
      />

      {/* Subtle low-opacity white Chinese heritage pattern: lanterns, Xiangyun clouds, Huiwen fretwork & chopsticks */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full text-[#FFF8F0] opacity-[0.08] [mask-image:radial-gradient(ellipse_90%_80%_at_50%_48%,black_35%,transparent_98%)]"
      >
        <defs>
          <pattern
            id="mfh-chinese-pattern"
            width="160"
            height="160"
            patternUnits="userSpaceOnUse"
          >
            {/* Chinese Huiwen (回纹) spiral key-fret corner links */}
            <path
              d="M0 16h16V0 M6 16V6h10 M160 16h-16V0 M154 16V6h-10 M0 144h16v16 M6 144v10h10 M160 144h-16v16 M154 144v10h-10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="square"
            />
            <path
              d="M28 8h24v8h-12v-4h6 M132 8h-24v8h12v-4h-6 M28 152h24v-8h-12v4h6 M132 152h-24v-8h12v4h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="square"
            />

            {/* Traditional Chinese Palace Lantern (center 80,80) */}
            <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="80" y1="42" x2="80" y2="52" />
              <rect x="72" y="52" width="16" height="4" rx="1.5" />
              <ellipse cx="80" cy="74" rx="19" ry="18" />
              <ellipse cx="80" cy="74" rx="10" ry="18" />
              <line x1="80" y1="56" x2="80" y2="92" />
              <rect x="72" y="92" width="16" height="4" rx="1.5" />
              <line x1="76" y1="96" x2="74" y2="108" />
              <line x1="80" y1="96" x2="80" y2="111" />
              <line x1="84" y1="96" x2="86" y2="108" />
            </g>

            {/* Xiangyun auspicious Chinese clouds (top-left & bottom-right) */}
            <path
              d="M22 44c0-5 4-8 9-8 2-4 7-6 11-4 4-3 10-1 11 4 4 1 6 5 4 8H22Zm16-3c0-2.5 2.5-4 4.5-2.5 M27 41c0-2 2-3.5 4-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M104 124c0-5 4-8 9-8 2-4 7-6 11-4 4-3 10-1 11 4 4 1 6 5 4 8h-35Zm16-3c0-2.5 2.5-4 4.5-2.5 M109 121c0-2 2-3.5 4-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Crossed chopsticks & bamboo leaves (top-right & bottom-left) */}
            <g fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
              <line x1="112" y1="26" x2="136" y2="52" />
              <line x1="120" y1="24" x2="140" y2="48" />
              <path d="M114 48c5-6 11-7 16-3-5 6-11 7-16 3Z" />
            </g>
            <g fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="108" x2="46" y2="134" />
              <line x1="30" y1="106" x2="50" y2="130" />
              <path d="M24 130c5-6 11-7 16-3-5 6-11 7-16 3Z" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mfh-chinese-pattern)" />
      </svg>

      {/* Subtle low-opacity white Chinese heritage pattern: lanterns, Xiangyun clouds, Huiwen fretwork & chopsticks */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full text-[#FFF8F0] opacity-[0.08] [mask-image:radial-gradient(ellipse_90%_80%_at_50%_48%,black_35%,transparent_98%)]"
      >
        <defs>
          <pattern
            id="mfh-chinese-pattern"
            width="160"
            height="160"
            patternUnits="userSpaceOnUse"
          >
            {/* Chinese Huiwen (回纹) spiral key-fret corner links */}
            <path
              d="M0 16h16V0 M6 16V6h10 M160 16h-16V0 M154 16V6h-10 M0 144h16v16 M6 144v10h10 M160 144h-16v16 M154 144v10h-10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="square"
            />
            <path
              d="M28 8h24v8h-12v-4h6 M132 8h-24v8h12v-4h-6 M28 152h24v-8h-12v4h6 M132 152h-24v-8h12v4h-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              strokeLinecap="square"
            />

            {/* Traditional Chinese Palace Lantern (center 80,80) */}
            <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="80" y1="42" x2="80" y2="52" />
              <rect x="72" y="52" width="16" height="4" rx="1.5" />
              <ellipse cx="80" cy="74" rx="19" ry="18" />
              <ellipse cx="80" cy="74" rx="10" ry="18" />
              <line x1="80" y1="56" x2="80" y2="92" />
              <rect x="72" y="92" width="16" height="4" rx="1.5" />
              <line x1="76" y1="96" x2="74" y2="108" />
              <line x1="80" y1="96" x2="80" y2="111" />
              <line x1="84" y1="96" x2="86" y2="108" />
            </g>

            {/* Xiangyun auspicious Chinese clouds (top-left & bottom-right) */}
            <path
              d="M22 44c0-5 4-8 9-8 2-4 7-6 11-4 4-3 10-1 11 4 4 1 6 5 4 8H22Zm16-3c0-2.5 2.5-4 4.5-2.5 M27 41c0-2 2-3.5 4-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M104 124c0-5 4-8 9-8 2-4 7-6 11-4 4-3 10-1 11 4 4 1 6 5 4 8h-35Zm16-3c0-2.5 2.5-4 4.5-2.5 M109 121c0-2 2-3.5 4-2"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.15"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Crossed chopsticks & bamboo leaves (top-right & bottom-left) */}
            <g fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
              <line x1="112" y1="26" x2="136" y2="52" />
              <line x1="120" y1="24" x2="140" y2="48" />
              <path d="M114 48c5-6 11-7 16-3-5 6-11 7-16 3Z" />
            </g>
            <g fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="108" x2="46" y2="134" />
              <line x1="30" y1="106" x2="50" y2="130" />
              <path d="M24 130c5-6 11-7 16-3-5 6-11 7-16 3Z" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#mfh-chinese-pattern)" />
      </svg>

      <div className="relative z-10 mx-auto max-w-[1040px] px-4 sm:px-8 md:px-12">
        {/* Section Title */}
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2
            id="gallery-section-heading"
            className="font-display text-3xl leading-[1.08] tracking-[0.04em] text-[#FFF8F0] uppercase sm:text-5xl"
          >
            OUR <span className="text-[#F2AC4B]">GALLERY</span>
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-[#FFF8F0]/75 sm:text-base">
            Inside our restaurant, banquet celebrations, and live high-flame wok
            cooking in Sahapur, Malda.
          </p>
        </motion.div>

        {/* Featured 16:9 Kitchen Wok Film */}
        <div className="mt-9 sm:mt-11">
          <VideoGalleryCard
            item={FEATURED_LANDSCAPE_VIDEO}
            reducedMotion={prefersReducedMotion}
          />
        </div>

        {/* 9:16 Vertical Reels: Swipeable carousel on mobile, balanced 3-col grid on md+ */}
        <div className="-mx-4 mt-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:mt-7 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
          {VERTICAL_REELS.map((item, idx) => (
            <VideoGalleryCard
              key={item.id}
              item={item}
              reducedMotion={prefersReducedMotion}
              delayIndex={idx + 1}
              className="w-[70vw] max-w-[265px] shrink-0 snap-center md:w-full md:max-w-none md:shrink"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

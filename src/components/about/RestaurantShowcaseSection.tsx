"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Clock, MapPin, Phone, Truck } from "lucide-react";

function ChineseBowlIcon({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Chopsticks */}
      <path d="M18 11L36 6" />
      <path d="M21 15L39 11" />
      {/* Noodles wave */}
      <path d="M13 21c2.5-3 5.5-3 8 0s5.5 3 8 0 4.5-2.5 6 0" />
      {/* Bowl rim & body */}
      <path d="M8 23h32c0 9.5-6.5 16-16 16S8 32.5 8 23Z" />
      <path d="M17 39l-1 4h16l-1-4" />
    </svg>
  );
}

function TandoorIcon({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Vertical tandoor skewer with grilled pieces */}
      <path d="M24 6v26" />
      <rect x="19" y="10" width="10" height="5" rx="2.5" />
      <rect x="19" y="18" width="10" height="5" rx="2.5" />
      {/* Clay tandoor pot & rising heat */}
      <path d="M12 28h24l-2.5 13h-19L12 28Z" />
      <path d="M19 36c0-2 1.8-3.2 5-3.2s5 1.2 5 3.2c0 1.8-1.5 3-5 3s-5-1.2-5-3Z" />
    </svg>
  );
}

function IndianThaliIcon({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {/* Stainless Indian thali plate */}
      <circle cx="24" cy="24" r="17" />
      {/* Three small katori curry bowls */}
      <circle cx="16" cy="19.5" r="3.7" />
      <circle cx="24" cy="14.5" r="3.5" />
      <circle cx="32" cy="19.5" r="3.7" />
      {/* Warm folded naan / roti */}
      <path d="M14 29.5c2.5-3.5 17.5-3.5 20 0-2.5 5-17.5 5-20 0Z" />
      <path d="M18.5 30c3-1.2 8-1.2 11 0" />
    </svg>
  );
}

const CUISINE_FEATURES = [
  { label: "Chinese", Icon: ChineseBowlIcon },
  { label: "Tandoor", Icon: TandoorIcon },
  { label: "Indian", Icon: IndianThaliIcon },
];

/**
 * Second landing section rendered as a clean rounded crimson showcase card
 * on warm cream — restaurant interior image on left (top on mobile) and
 * details + Chinese / Tandoor / Indian icon trio on right (bottom on mobile).
 */
export default function RestaurantShowcaseSection() {
  const prefersReducedMotion = useReducedMotion();

  const initialState = prefersReducedMotion
    ? { opacity: 1, y: 0 }
    : { opacity: 0, y: 26 };

  return (
    <section
      id="story"
      aria-labelledby="restaurant-card-heading"
      className="relative w-full bg-[radial-gradient(ellipse_85%_70%_at_50%_42%,_#F6EBD8_0%,_#EFE0C6_62%,_#E4CFAF_100%)] py-12 sm:py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1380px] px-4 sm:px-8 md:px-12">
        <motion.div
          initial={initialState}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12 xl:gap-16"
        >
          {/* Image Column: First on mobile, Left on desktop */}
          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[24px] bg-[#1A0203] shadow-[0_24px_60px_rgba(74,10,12,0.18)] ring-1 ring-[#8B0B0E]/15 sm:rounded-[30px]">
              <Image
                src="/images/restaurant-dining-hall.webp"
                alt="Malda Food House interior dining hall with glowing Chinese dragon emblem wall and woven bamboo decor"
                fill
                sizes="(max-width: 1024px) 92vw, 45vw"
                className="object-cover object-[52%_48%]"
              />
            </div>
          </div>

          {/* Details Column: Below image on mobile, Right on desktop */}
          <div className="flex flex-col px-1 lg:col-span-6 lg:px-2">
            <h2
              id="restaurant-card-heading"
              className="font-display text-3xl leading-[1.06] tracking-[0.04em] text-[#8E0C0F] uppercase sm:text-4xl xl:text-[46px]"
            >
              MALDA FOOD HOUSE
            </h2>

            <p className="mt-1.5 font-logo text-[10.5px] font-semibold whitespace-nowrap uppercase tracking-[0.12em] text-[#2C5E36] sm:text-[13px] sm:tracking-[0.16em]">
              Restaurant · Banquet Hall · Catering
            </p>

            <p className="mt-3.5 text-sm leading-relaxed text-[#381A18]/90 sm:text-base sm:leading-[1.7]">
              Experience bold{" "}
              <span className="font-semibold text-[#2C5E36]">
                Pune Special Chinese
              </span>
              , smoky tandoor platters, and rich Indian curries &amp; mains inside our
              Sahapur restaurant &amp; banquet hall—built for everyday dine-in,
              birthdays, weddings, full event catering, and quick home delivery.
            </p>

            {/* Key Restaurant & Banquet Details Strip */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-y border-[#8E0C0F]/18 py-3.5 text-xs font-medium text-[#3E1F1C] sm:text-[13.5px]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin
                  className="h-4 w-4 shrink-0 text-[#8E0C0F]"
                  aria-hidden="true"
                />
                <span>
                  Setu More, Opp. Norbe Nursing Home, Sahapur, Malda 732142
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock
                  className="h-4 w-4 shrink-0 text-[#2C5E36]"
                  aria-hidden="true"
                />
                <span>Opens 1:00 PM Daily</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck
                  className="h-4 w-4 shrink-0 text-[#8E0C0F]"
                  aria-hidden="true"
                />
                <span>Dine-In · Banquet · Catering · Home Delivery</span>
              </span>
              <a
                href="tel:+919850256462"
                className="inline-flex items-center gap-1.5 font-semibold text-[#8E0C0F] transition-colors hover:text-[#2C5E36]"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>+91 98502 56462</span>
              </a>
            </div>

            {/* Three Specialty Icons Row (Chinese · Tandoor · Indian) */}
            <div className="mt-6 grid grid-cols-3 gap-3 sm:mt-7 sm:gap-6">
              {CUISINE_FEATURES.map(({ label, Icon }) => (
                <div
                  key={label}
                  className="flex flex-col items-center text-center"
                >
                  <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-[#8E0C0F]/15 bg-[#8E0C0F]/[0.06] text-[#8E0C0F] sm:h-15 sm:w-15">
                    <Icon className="h-9 w-9 sm:h-10 sm:w-10" />
                  </div>
                  <span className="font-logo mt-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#321513] sm:text-xs sm:tracking-[0.16em]">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { ArrowUpRight, Clock, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { SiZomato } from "react-icons/si";
import BrandWordmarkSvg from "../hero/BrandWordmarkSvg";

const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Malda+Food+House+Setu+More+Sahapur+Malda+West+Bengal+732142";

const WHATSAPP_URL =
  "https://wa.me/919850256462?text=Hello%20Malda%20Food%20House%2C%20I%20would%20like%20to%20inquire%20about%20dining%20%2F%20banquet%20%2F%20delivery.";

const ZOMATO_URL =
  "https://www.zomato.com/malda/malda-food-house-malda-locality/order";

const SOCIAL_LINKS = [
  {
    name: "Instagram",
    handle: "@malda.food.house",
    href: "https://www.instagram.com/malda.food.house?utm_source=ig_web_button_share_sheet&lqvp=ZDNlZDc0MzIxNw==",
    Icon: FaInstagram,
  },
  {
    name: "Facebook",
    handle: "Malda Food House",
    href: "https://www.facebook.com/share/1FiAfSkjY2/",
    Icon: FaFacebookF,
  },
];

const FOOTER_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Menu", href: "#menu" },
  { label: "Gallery", href: "#gallery" },
  { label: "Story", href: "#story" },
  { label: "Contact", href: "#contact" },
];

/**
 * Modern editorial Contact & Location footer inspired by contemporary hospitality
 * architecture — clean hairline dividers, oversized contact actions, social directory,
 * and an integrated Google Map tailored to Malda Food House.
 */
const NOOP_SUBSCRIBE = () => () => {};
const getIsMobileClient = () =>
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const getIsMobileServer = () => false;

export default function ContactSection() {
  const isMobile = useSyncExternalStore(
    NOOP_SUBSCRIBE,
    getIsMobileClient,
    getIsMobileServer
  );

  return (
    <footer
      id="contact"
      aria-labelledby="contact-section-heading"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#230001] via-[#3A0103] to-[#140001] pt-16 pb-10 text-[#FFF8F0] sm:pt-24 sm:pb-12"
    >
      {/* Subtle hero-matched crimson top radial light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_55%_at_50%_10%,rgba(165,2,19,0.42)_0%,transparent_75%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-4 sm:px-8 md:px-12">
        {/* Editorial Top Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#FFF8F0]/14 pb-8 lg:flex-row lg:items-end lg:gap-6 lg:pb-12">
          <div className="min-w-0">
            <h2
              id="contact-section-heading"
              className="font-display text-[clamp(1.38rem,6vw,3.85rem)] leading-[1.04] whitespace-nowrap tracking-[0.04em] text-[#FFF8F0] uppercase"
            >
              VISIT OR BOOK <span className="text-[#F2AC4B]">WITH US</span>
            </h2>
          </div>

          <p className="max-w-sm text-xs leading-relaxed text-[#FFF8F0]/75 sm:text-sm lg:text-[15px]">
            Everyday wok cravings, doorstep delivery, or private banquet
            celebrations—reach us directly in one click.
          </p>
        </div>

        {/* Main Editorial Split: Structured Contact Directory (Left) + Architectural Map (Right) */}
        <div className="grid grid-cols-1 gap-8 py-8 lg:grid-cols-12 lg:gap-12 lg:py-12">
          {/* Left Column: Oversized Direct Links & Hairline Rows */}
          <div className="flex flex-col justify-between divide-y divide-[#FFF8F0]/12 lg:col-span-6">
            {/* Row 1: Direct Call */}
            <div className="pb-4 sm:pb-5">
              <p className="font-mono text-[10px] whitespace-nowrap uppercase tracking-[0.12em] text-[#FFF8F0]/55 sm:text-[11px] sm:tracking-[0.18em]">
                01 / Tables &amp; Banquets
              </p>
              <a
                href="tel:+919850256462"
                className="group mt-2 flex items-center justify-between gap-3 text-[#FFF8F0] transition-colors hover:text-[#F2AC4B] sm:mt-2.5 sm:gap-4"
              >
                <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight sm:gap-3 sm:text-2xl lg:text-[32px]">
                  <Phone
                    className="h-4.5 w-4.5 shrink-0 text-[#F2AC4B] sm:h-6 sm:w-6 lg:h-7 lg:w-7"
                    aria-hidden="true"
                  />
                  <span>+91 98502 56462</span>
                </span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#FFF8F0]/20 transition-all duration-300 group-hover:rotate-45 group-hover:border-[#F2AC4B] group-hover:bg-[#F2AC4B] group-hover:text-[#1D0402] sm:h-10 sm:w-10">
                  <ArrowUpRight
                    className="h-4 w-4 sm:h-4.5 sm:w-4.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            </div>

            {/* Row 2: WhatsApp Direct */}
            <div className="py-4 sm:py-5">
              <p className="font-mono text-[10px] whitespace-nowrap uppercase tracking-[0.12em] text-[#FFF8F0]/55 sm:text-[11px] sm:tracking-[0.18em]">
                02 / WhatsApp &amp; Home Delivery
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-2 flex items-center justify-between gap-3 text-[#FFF8F0] transition-colors hover:text-[#8CE09D] sm:mt-2.5 sm:gap-4"
              >
                <span className="flex items-center gap-2.5 text-base font-semibold tracking-tight sm:gap-3 sm:text-xl lg:text-2xl">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2C5E36] text-[#FFF8F0] sm:h-9 sm:w-9">
                    <FaWhatsapp
                      className="h-4 w-4 sm:h-4.5 sm:w-4.5"
                      aria-hidden="true"
                    />
                  </span>
                  <span>Chat on WhatsApp</span>
                </span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#2C5E36]/70 bg-[#2C5E36]/20 text-[#8CE09D] transition-all duration-300 group-hover:rotate-45 group-hover:bg-[#2C5E36] group-hover:text-[#FFF8F0] sm:h-10 sm:w-10">
                  <ArrowUpRight
                    className="h-4 w-4 sm:h-4.5 sm:w-4.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            </div>

            {/* Row 3: Zomato Profile */}
            <div className="py-4 sm:py-5">
              <p className="font-mono text-[10px] whitespace-nowrap uppercase tracking-[0.12em] text-[#FFF8F0]/55 sm:text-[11px] sm:tracking-[0.18em]">
                03 / Order on Zomato
              </p>
              <a
                href={ZOMATO_URL}
                target={isMobile ? undefined : "_blank"}
                rel="noopener noreferrer"
                aria-label="Order from Malda Food House on Zomato"
                className="group mt-2 flex items-center justify-between gap-3 text-[#FFF8F0] transition-colors hover:text-[#FF7E8B] sm:mt-2.5 sm:gap-4"
              >
                <span className="flex items-center gap-2.5 text-base font-semibold tracking-tight sm:gap-3 sm:text-xl lg:text-2xl">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E23744] text-[#FFF8F0] shadow-sm sm:h-9 sm:w-9">
                    <SiZomato
                      className="h-5 w-5 sm:h-6.5 sm:w-6.5"
                      aria-hidden="true"
                    />
                  </span>
                  <span>Malda Food House</span>
                </span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E23744]/65 bg-[#E23744]/20 text-[#FF8C97] transition-all duration-300 group-hover:rotate-45 group-hover:bg-[#E23744] group-hover:text-[#FFF8F0] sm:h-10 sm:w-10">
                  <ArrowUpRight
                    className="h-4 w-4 sm:h-4.5 sm:w-4.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            </div>

            {/* Row 4: Hours & Socials Directory */}
            <div className="grid grid-cols-1 gap-5 pt-4 sm:grid-cols-2 sm:gap-6 sm:pt-5">
              <div>
                <p className="font-mono text-[10px] whitespace-nowrap uppercase tracking-[0.12em] text-[#FFF8F0]/55 sm:text-[11px] sm:tracking-[0.18em]">
                  04 / Location &amp; Hours
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#FFF8F0]/90 sm:mt-2.5 sm:text-sm">
                  Setu More, Opp. Norbe Nursing Home, Sahapur, Nityanandapur,
                  Malda, WB 732142
                </p>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#F2AC4B] sm:mt-2">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Daily · 1:00 PM Onwards</span>
                </p>
              </div>

              <div>
                <p className="font-mono text-[10px] whitespace-nowrap uppercase tracking-[0.12em] text-[#FFF8F0]/55 sm:text-[11px] sm:tracking-[0.18em]">
                  05 / Social Handles
                </p>
                <ul className="mt-2 flex flex-col gap-1.5 sm:mt-2.5 sm:gap-2">
                  {SOCIAL_LINKS.map(({ name, handle, href, Icon }) => (
                    <li key={name}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2 text-xs text-[#FFF8F0]/85 transition-colors hover:text-[#F2AC4B] sm:gap-2.5 sm:text-sm"
                      >
                        <Icon
                          className="h-3.5 w-3.5 shrink-0 text-[#F2AC4B]"
                          aria-hidden="true"
                        />
                        <span className="border-b border-transparent transition-colors group-hover:border-[#F2AC4B]">
                          {handle}
                        </span>
                        <ArrowUpRight
                          className="h-3 w-3 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                          aria-hidden="true"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column: Full-Bleed Clickable Map Card -> Clicking anywhere opens Google Maps */}
          <div className="lg:col-span-6">
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Malda Food House location on Google Maps"
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#FFF8F0]/18 bg-[#160001] shadow-[0_28px_70px_rgba(0,0,0,0.55)] transition-all duration-300 hover:border-[#F2AC4B]/60"
            >
              <div className="relative h-[240px] w-full overflow-hidden bg-[#220203] sm:h-[270px] lg:h-[300px]">
                <Image
                  src="/images/sahapur-map.jpg"
                  alt="Map of Setu More, Sahapur, Malda showing Malda Food House near Mahananda Bridge and NH12"
                  fill
                  sizes="(max-width: 1024px) 94vw, 45vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />

                {/* Subtle edge vignette blending cleanly into the crimson frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(22,0,1,0.38)_100%)]"
                />

                {/* Centered Pulsing Pin right over Setu More */}
                <div className="pointer-events-none absolute top-[49%] left-1/2 z-10 flex -translate-x-1/2 -translate-y-full flex-col items-center">
                  <span className="mb-1.5 rounded-full bg-[#150001]/90 px-3 py-1 font-logo text-[10px] font-semibold tracking-wide whitespace-nowrap text-[#FFF8F0] shadow-[0_8px_20px_rgba(0,0,0,0.45)] ring-1 ring-[#F2AC4B]/55 backdrop-blur-sm sm:text-[11px]">
                    Malda Food House
                  </span>
                  <div className="relative flex items-center justify-center">
                    <span className="absolute h-8 w-8 animate-ping rounded-full bg-[#8E0C0F]/55" />
                    <span className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FFF8F0] bg-[#8E0C0F] text-[#F2AC4B] shadow-[0_8px_20px_rgba(0,0,0,0.55)]">
                      <MapPin
                        className="h-4.5 w-4.5 fill-current"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>

                {/* Attribution */}
                <span className="pointer-events-none absolute right-2.5 bottom-2 z-10 rounded bg-[#150001]/70 px-1.5 py-0.5 text-[9px] text-[#FFF8F0]/75 backdrop-blur-sm">
                  &copy; OpenStreetMap
                </span>
              </div>

              <div className="border-t border-[#FFF8F0]/12 bg-[#160001] px-4 py-3.5 sm:px-5 sm:py-4">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#F2AC4B]">
                    Sahapur &middot; Malda
                  </p>
                  <p className="mt-0.5 truncate text-xs font-medium text-[#FFF8F0]/90 sm:text-sm">
                    Setu More, Opp. Norbe Nursing Home
                  </p>
                </div>
              </div>
            </a>
          </div>
        </div>

        {/* Minimalist Footer Colophon */}
        <div className="flex flex-col items-center justify-between gap-5 border-t border-[#FFF8F0]/14 pt-8 sm:flex-row">
          <BrandWordmarkSvg className="h-7 w-auto sm:h-8" />

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap justify-center gap-5 sm:gap-7"
          >
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-xs font-medium tracking-wide text-[#FFF8F0]/75 transition-colors hover:text-[#F2AC4B] sm:text-sm"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <p className="font-mono text-[11px] uppercase tracking-wider text-[#FFF8F0]/50">
            &copy; 2026 Malda Food House
          </p>
        </div>
      </div>
    </footer>
  );
}

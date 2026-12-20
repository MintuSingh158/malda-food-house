"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Flame,
  Phone,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import {
  CATEGORY_NOTES,
  MENU_CATEGORIES,
  MENU_ITEMS,
  MenuCategory,
  MenuDish,
  formatINR,
  matchesSearchQuery,
} from "@/data/menuData";

type DietFilter = "all" | "veg" | "non-veg";

const INITIAL_VISIBLE = 5;
const LOAD_MORE_STEP = 5;

function DietIndicator({ diet }: { diet: MenuDish["diet"] }) {
  const isVeg = diet === "veg";
  const isEgg = diet === "egg";
  const borderClass = isVeg
    ? "border-[#2C5E36]"
    : isEgg
      ? "border-[#B86A00]"
      : "border-[#8E0C0F]";
  const dotClass = isVeg
    ? "bg-[#2C5E36]"
    : isEgg
      ? "bg-[#B86A00]"
      : "bg-[#8E0C0F]";
  const label = isVeg ? "Vegetarian" : isEgg ? "Contains Egg" : "Non-Vegetarian";

  return (
    <span
      className={`mt-1 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border bg-[#FFFDF8] ${borderClass}`}
      aria-label={label}
      title={label}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
    </span>
  );
}

function formatServingBadge(servingSize: string): string {
  const match = servingSize.trim().match(/^(\d+)\s*pcs?$/i);
  if (!match) return servingSize;
  const count = Number(match[1]);
  return `${count} ${count === 1 ? "Piece" : "Pieces"}`;
}

function PriceDisplay({ dish }: { dish: MenuDish }) {
  const servingLabel = dish.servingSize
    ? formatServingBadge(dish.servingSize)
    : null;

  return (
    <div className="flex shrink-0 flex-col items-end gap-1.5 text-right">
      {dish.portions && dish.portions.length > 0 ? (
        <div className="flex flex-col items-end gap-1">
          {dish.portions.map((portion) => (
            <div
              key={portion.label}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[#8E0C0F]/14 bg-[#FFF9F0]/90 px-2 py-0.5"
            >
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[#4C2A27]/70">
                {portion.label}
              </span>
              <span className="font-logo text-xs font-bold tabular-nums text-[#8E0C0F] sm:text-[13px]">
                {formatINR(portion.price)}
              </span>
            </div>
          ))}
        </div>
      ) : typeof dish.price === "number" ? (
        <span className="font-logo whitespace-nowrap text-[15px] font-bold tabular-nums text-[#2D1210] sm:text-[16px]">
          {formatINR(dish.price)}
        </span>
      ) : null}

      {servingLabel && (
        <span className="inline-flex items-center whitespace-nowrap rounded-full border border-[#8E0C0F]/30 bg-[#8E0C0F]/[0.10] px-2.5 py-0.5 font-logo text-[11px] font-bold tracking-[0.02em] text-[#8E0C0F] sm:text-xs">
          {servingLabel}
        </span>
      )}
    </div>
  );
}

function MenuDishCard({ dish }: { dish: MenuDish }) {
  return (
    <article className="flex h-full items-start justify-between gap-3.5 rounded-xl border border-[#8E0C0F]/10 bg-[#FFF9F0]/55 px-3.5 py-3.5 transition-colors duration-200 hover:border-[#8E0C0F]/22 hover:bg-[#FFFDF9] sm:px-4.5 sm:py-4">
      <div className="flex min-w-0 items-start gap-2.5">
        <DietIndicator diet={dish.diet} />

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h4 className="font-logo text-[14px] font-bold leading-snug text-[#2D1210] sm:text-[15px]">
              {dish.name}
            </h4>
            {dish.tag && (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#8E0C0F]/[0.08] px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.04em] text-[#8E0C0F]">
                {dish.tag === "Chef Special" || dish.tag === "Signature" ? (
                  <Flame className="h-2.5 w-2.5" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                )}
                <span>{dish.tag}</span>
              </span>
            )}
          </div>

          <p className="mt-1 text-xs leading-relaxed text-[#4C2A27]/80 sm:text-[13px]">
            {dish.description}
          </p>

          {(dish.options?.length || dish.diet === "egg") && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {dish.diet === "egg" && (
                <span className="rounded-md bg-[#B86A00]/12 px-2 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-[0.04em] text-[#8A4F00]">
                  Egg
                </span>
              )}
              {dish.options && dish.options.length > 0 && (
                <span className="rounded-md border border-[#2C5E36]/25 bg-[#2C5E36]/[0.08] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#2C5E36]">
                  {dish.options.join(" / ")}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 pt-0.5">
        <PriceDisplay dish={dish} />
      </div>
    </article>
  );
}

interface GroupedDishes {
  heading: string;
  items: MenuDish[];
}

export default function MenuSection() {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>("Noodles");
  const [dietFilter, setDietFilter] = useState<DietFilter>("all");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCounts, setVisibleCounts] = useState<Record<string, number>>({});
  const searchInputRef = useRef<HTMLInputElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const isSearching = searchQuery.trim().length > 0;

  useEffect(() => {
    if (!isSearchOpen) return;
    const timer = window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isSearchOpen]);

  const handleCategoryChange = (category: MenuCategory) => {
    setActiveCategory(category);
    if (isSearching) {
      setSearchQuery("");
    }
  };

  const handleCloseSearch = () => {
    setSearchQuery("");
    setIsSearchOpen(false);
  };

  const matchesDiet = (dish: MenuDish) => {
    if (dietFilter === "all") return true;
    if (dietFilter === "veg") return dish.diet === "veg";
    return dish.diet === "non-veg" || dish.diet === "egg";
  };

  // Category counts for subtle pill indicators under the active diet filter
  const categoryCounts = useMemo(() => {
    const counts = new Map<MenuCategory, number>();
    for (const cat of MENU_CATEGORIES) counts.set(cat, 0);
    for (const item of MENU_ITEMS) {
      if (matchesDiet(item)) {
        counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
      }
    }
    return counts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dietFilter]);

  const effectiveCategory: MenuCategory =
    (categoryCounts.get(activeCategory) ?? 0) > 0
      ? activeCategory
      : (MENU_CATEGORIES.find((c) => (categoryCounts.get(c) ?? 0) > 0) ??
          activeCategory);

  // Visible grouped dishes (no redundant per-section Veg/Non-Veg filters)
  const groupedSections: GroupedDishes[] = useMemo(() => {
    if (isSearching) {
      const map = new Map<string, MenuDish[]>();
      for (const item of MENU_ITEMS) {
        if (!matchesDiet(item)) continue;
        if (!matchesSearchQuery(item, searchQuery)) continue;
        const key = item.category;
        const list = map.get(key) ?? [];
        list.push(item);
        map.set(key, list);
      }
      return Array.from(map.entries()).map(([heading, items]) => ({
        heading,
        items,
      }));
    }

    const map = new Map<string, MenuDish[]>();
    for (const item of MENU_ITEMS) {
      if (item.category !== effectiveCategory) continue;
      if (!matchesDiet(item)) continue;
      const list = map.get(item.subCategory) ?? [];
      list.push(item);
      map.set(item.subCategory, list);
    }
    return Array.from(map.entries()).map(([heading, items]) => ({
      heading,
      items,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveCategory, dietFilter, isSearching, searchQuery]);

  const totalVisibleDishes = groupedSections.reduce(
    (sum, group) => sum + group.items.length,
    0
  );

  const activeCategoryNote = !isSearching
    ? CATEGORY_NOTES[effectiveCategory]
    : undefined;

  const showGroupHeadings = isSearching || groupedSections.length > 1;

  return (
    <section
      id="menu"
      aria-labelledby="menu-section-heading"
      className="relative w-full bg-[radial-gradient(ellipse_85%_70%_at_50%_42%,_#F6EBD8_0%,_#EFE0C6_62%,_#E4CFAF_100%)] py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-8 md:px-10">
        {/* Editorial Top Header + Single Diet Filter & Expandable Search */}
        <div className="flex flex-col justify-between gap-5 border-b border-[#8E0C0F]/15 pb-6 lg:flex-row lg:items-end lg:pb-8">
          <div>
            <h2
              id="menu-section-heading"
              className="font-display text-4xl leading-[1.04] tracking-[0.04em] text-[#8E0C0F] uppercase sm:text-6xl lg:text-[64px]"
            >
              OUR <span className="text-[#381A18]">MENU</span>
            </h2>
          </div>

          {/* Right Controls: Single All / Veg / Non-Veg Filter + Collapsible Search */}
          <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
            <div
              role="group"
              aria-label="Filter menu by diet"
              className="inline-flex w-fit items-center gap-1 rounded-full border border-[#8E0C0F]/20 bg-[#FFF9F0]/80 p-1"
            >
              {(
                [
                  { id: "all", label: "All" },
                  { id: "veg", label: "Veg" },
                  { id: "non-veg", label: "Non-Veg" },
                ] as const
              ).map((opt) => {
                const selected = dietFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDietFilter(opt.id)}
                    aria-pressed={selected}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-logo text-[11px] font-semibold transition-all sm:text-xs ${
                      selected
                        ? opt.id === "veg"
                          ? "bg-[#2C5E36] text-[#FFF8F0] shadow-sm"
                          : "bg-[#8E0C0F] text-[#FFF8F0] shadow-sm"
                        : "text-[#381A18]/80 hover:text-[#8E0C0F]"
                    }`}
                  >
                    {opt.id !== "all" && (
                      <span
                        className={`h-2 w-2 rounded-full ${
                          selected
                            ? "bg-[#FFF8F0]"
                            : opt.id === "veg"
                              ? "bg-[#2C5E36]"
                              : "bg-[#8E0C0F]"
                        }`}
                      />
                    )}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Collapsible Search Icon -> Smooth Expanding Search Bar */}
            <div
              className={`flex items-center ${isSearchOpen ? "w-full sm:w-auto" : "w-auto"}`}
            >
              <AnimatePresence initial={false} mode="wait">
                {!isSearchOpen ? (
                  <motion.button
                    key="search-trigger"
                    type="button"
                    onClick={() => setIsSearchOpen(true)}
                    aria-label="Open menu search"
                    aria-expanded={false}
                    aria-controls="menu-search-input"
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#8E0C0F]/22 bg-[#FFF9F0]/85 text-[#8E0C0F] shadow-sm transition-colors hover:border-[#8E0C0F] hover:bg-[#8E0C0F] hover:text-[#FFF8F0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8E0C0F]"
                    title="Search menu"
                  >
                    <Search className="h-4 w-4" aria-hidden="true" />
                  </motion.button>
                ) : (
                  <motion.div
                    key="search-bar"
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, maxWidth: 40, scale: 0.96 }
                    }
                    animate={{ opacity: 1, maxWidth: 640, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: 0, maxWidth: 40, scale: 0.96 }
                    }
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 360, damping: 32 }
                    }
                    style={{ transformOrigin: "right center" }}
                    className="relative flex h-10 w-full items-center overflow-hidden rounded-full border border-[#8E0C0F]/35 bg-[#FFFDF9] shadow-[0_6px_18px_rgba(74,10,12,0.09)] sm:w-[280px]"
                  >
                    <Search
                      className="pointer-events-none ml-3.5 h-4 w-4 shrink-0 text-[#8E0C0F]"
                      aria-hidden="true"
                    />
                    <input
                      ref={searchInputRef}
                      id="menu-search-input"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") {
                          handleCloseSearch();
                        }
                      }}
                      placeholder="Search dishes, e.g. Hakka, Paneer…"
                      aria-label="Search menu items"
                      className="w-full bg-transparent px-2.5 text-xs font-medium text-[#2D1210] placeholder:text-[#4C2A27]/50 focus:outline-none sm:text-[13px] [&::-webkit-search-cancel-button]:hidden"
                    />
                    <button
                      type="button"
                      onClick={handleCloseSearch}
                      aria-label="Close search"
                      className="mr-1.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#4C2A27]/70 transition-colors hover:bg-[#8E0C0F]/10 hover:text-[#8E0C0F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8E0C0F]"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Category Tabs directly below the single All / Veg / Non-Veg control */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className={`mt-5 flex items-center gap-1.5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-7 sm:flex-wrap sm:gap-2 sm:overflow-visible sm:pb-0 ${
            isSearching ? "opacity-65" : ""
          }`}
        >
          {MENU_CATEGORIES.map((category) => {
            const count = categoryCounts.get(category) ?? 0;
            if (count === 0 && !isSearching) return null;
            const isActive = !isSearching && effectiveCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => handleCategoryChange(category)}
                className={`relative inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 font-logo text-xs font-semibold tracking-wide transition-colors duration-200 sm:px-4.5 sm:py-2 sm:text-[12.5px] ${
                  isActive
                    ? "text-[#FFF8F0]"
                    : "border border-[#8E0C0F]/16 bg-[#FFF9F0]/65 text-[#381A18] hover:border-[#8E0C0F]/45 hover:text-[#8E0C0F]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : "menu-tab-pill"}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="pointer-events-none absolute inset-0 rounded-full bg-[#8E0C0F] shadow-[0_8px_22px_rgba(142,12,15,0.26)]"
                  />
                )}
                <span className="relative z-10">{category}</span>
                <span
                  className={`relative z-10 font-mono text-[10px] ${
                    isActive ? "text-[#FFF8F0]/75" : "text-[#4C2A27]/50"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Ledger Status Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#8E0C0F]/18 pb-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#4C2A27]/75">
          <span>
            {isSearching
              ? `Search results for "${searchQuery.trim()}"`
              : `${effectiveCategory}${
                  dietFilter === "veg"
                    ? " · Veg"
                    : dietFilter === "non-veg"
                      ? " · Non-Veg & Egg"
                      : ""
                }`}
          </span>

          <div className="flex items-center gap-3">
            {activeCategoryNote && (
              <span className="hidden rounded-full bg-[#2C5E36]/10 px-2.5 py-0.5 font-logo text-[10px] font-semibold tracking-normal normal-case text-[#2C5E36] sm:inline">
                {activeCategoryNote}
              </span>
            )}
            <span>
              {String(totalVisibleDishes).padStart(2, "0")}{" "}
              {totalVisibleDishes === 1 ? "Item" : "Items"}
            </span>
          </div>
        </div>

        {activeCategoryNote && (
          <p className="mt-2.5 font-logo text-[11px] font-semibold text-[#2C5E36] sm:hidden">
            {activeCategoryNote}
          </p>
        )}

        {/* Menu Dish Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${isSearching ? `search:${searchQuery.trim()}` : effectiveCategory}:${dietFilter}`}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="mt-6 space-y-8"
          >
            {groupedSections.length === 0 ? (
              <div className="rounded-2xl border border-[#8E0C0F]/15 bg-[#FFF9F0]/65 px-6 py-12 text-center">
                <p className="font-logo text-base font-bold text-[#2D1210]">
                  No dishes found
                </p>
                <p className="mt-1.5 text-xs text-[#4C2A27]/80 sm:text-sm">
                  {isSearching
                    ? `We couldn't find anything matching "${searchQuery.trim()}". Try another search or reset filters.`
                    : "No dishes match the selected dietary option in this category."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setDietFilter("all");
                  }}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#8E0C0F] px-4 py-2 font-logo text-xs font-semibold text-[#FFF8F0] transition-colors hover:bg-[#70090B]"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              groupedSections.map((group) => {
                const sectionKey = `${effectiveCategory}:${group.heading}:${dietFilter}`;
                const limit = visibleCounts[sectionKey] ?? INITIAL_VISIBLE;
                const displayedItems = isSearching
                  ? group.items
                  : group.items.slice(0, limit);
                const remainingCount = Math.max(
                  0,
                  group.items.length - displayedItems.length
                );
                const nextBatch = Math.min(LOAD_MORE_STEP, remainingCount);
                const canCollapse =
                  !isSearching &&
                  group.items.length > INITIAL_VISIBLE &&
                  remainingCount === 0;

                return (
                  <div key={group.heading}>
                    {showGroupHeadings && (
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <h3 className="font-display text-lg tracking-[0.05em] text-[#8E0C0F] uppercase sm:text-xl">
                          {group.heading}
                        </h3>
                        <span
                          className="h-px flex-1 bg-[#8E0C0F]/15"
                          aria-hidden="true"
                        />
                        <span className="font-mono text-[10.5px] font-medium text-[#4C2A27]/65">
                          {group.items.length}
                        </span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-3">
                      {displayedItems.map((dish, idx) =>
                        idx >= INITIAL_VISIBLE && !prefersReducedMotion ? (
                          <motion.div
                            key={dish.slug}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.24,
                              delay: Math.min((idx % LOAD_MORE_STEP) * 0.04, 0.2),
                              ease: "easeOut",
                            }}
                            className="h-full"
                          >
                            <MenuDishCard dish={dish} />
                          </motion.div>
                        ) : (
                          <MenuDishCard key={dish.slug} dish={dish} />
                        )
                      )}
                    </div>

                    {(remainingCount > 0 || canCollapse) && (
                      <div className="mt-5 flex items-center gap-3 sm:mt-6 sm:gap-5">
                        <span
                          className="h-px flex-1 bg-gradient-to-r from-transparent via-[#8E0C0F]/20 to-[#8E0C0F]/35"
                          aria-hidden="true"
                        />

                        {remainingCount > 0 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setVisibleCounts((prev) => ({
                                ...prev,
                                [sectionKey]: limit + LOAD_MORE_STEP,
                              }))
                            }
                            className="group inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full border border-[#8E0C0F]/35 bg-[#FFFDF9] px-5 py-2.5 font-logo text-xs font-semibold tracking-[0.06em] text-[#8E0C0F] uppercase shadow-[0_6px_18px_rgba(74,10,12,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8E0C0F] hover:bg-[#8E0C0F] hover:text-[#FFF8F0] hover:shadow-[0_10px_24px_rgba(142,12,15,0.24)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8E0C0F] sm:px-6 sm:text-[12.5px]"
                          >
                            <span
                              className="h-1.5 w-1.5 rotate-45 bg-[#D49234] transition-colors group-hover:bg-[#F2AC4B]"
                              aria-hidden="true"
                            />
                            <span>Explore More Dishes</span>
                            <span className="rounded-full bg-[#8E0C0F]/[0.09] px-2 py-0.5 font-mono text-[10.5px] font-bold tracking-normal text-[#8E0C0F] transition-colors group-hover:bg-[#F2AC4B]/20 group-hover:text-[#F2AC4B]">
                              +{nextBatch}
                            </span>
                            <ChevronDown
                              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5"
                              aria-hidden="true"
                            />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              setVisibleCounts((prev) => ({
                                ...prev,
                                [sectionKey]: INITIAL_VISIBLE,
                              }))
                            }
                            className="group inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-[#381A18]/20 bg-[#FFF9F0]/80 px-4.5 py-2 font-logo text-[11px] font-semibold tracking-[0.06em] text-[#381A18]/85 uppercase transition-colors duration-200 hover:border-[#8E0C0F]/45 hover:text-[#8E0C0F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8E0C0F] sm:text-xs"
                          >
                            <span>Show Fewer Dishes</span>
                            <ChevronUp
                              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5"
                              aria-hidden="true"
                            />
                          </button>
                        )}

                        <span
                          className="h-px flex-1 bg-gradient-to-l from-transparent via-[#8E0C0F]/20 to-[#8E0C0F]/35"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom Order / Catering Strip */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#8E0C0F]/18 pt-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-[#381A18]/80 sm:text-sm">
            Prices shown in INR (₹). Message us on WhatsApp or call directly for
            dine-in, takeaway, delivery &amp; party orders.
          </p>

          <div className="flex shrink-0 flex-wrap items-center justify-center gap-2.5">
            <a
              href="https://wa.me/919850256462?text=Hello%20Malda%20Food%20House%2C%20I%20would%20like%20to%20place%20an%20order."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#2C5E36] px-4.5 py-2 text-xs font-semibold text-[#FFF8F0] shadow-sm transition-colors hover:bg-[#357242] sm:text-sm"
            >
              <FaWhatsapp className="h-4 w-4" aria-hidden="true" />
              <span>Order on WhatsApp</span>
            </a>

            <a
              href="tel:+919850256462"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#8E0C0F]/30 bg-[#FFF8F0]/80 px-4.5 py-2 text-xs font-semibold text-[#8E0C0F] transition-colors hover:border-[#8E0C0F] hover:bg-[#8E0C0F] hover:text-[#FFF8F0] sm:text-sm"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>+91 98502 56462</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

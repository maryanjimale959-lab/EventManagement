import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import client from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import PublicLayout from "../components/layout/PublicLayout.jsx";
import EventCard, { EventRow, eventPriceLabel } from "../components/EventCard.jsx";
import Segmented from "../components/ui/Segmented.jsx";
import { EventCardSkeleton } from "../components/ui/Skeleton.jsx";
import { getCategoryMeta } from "../utils/categories.js";
import { dayOfMonth, hasEnded, monthShort, weekdayTime } from "../utils/dates.js";

const CAMPUSES = [
  { id: "all", label: "All Campuses & Venues" },
  { id: "darul hikmah", label: "Darul Hikmah (KM-13)" },
  { id: "darul 'ilm", label: "Darul 'Ilm (Banaadir)" },
  { id: "daru shura", label: "Daru Shura (Villa Baidoa)" },
  { id: "jazeera", label: "Jazeera Palace Hotel" },
  { id: "arkaan", label: "Arkaan Hub (KM4)" },
  { id: "online", label: "Online / Hybrid" },
];

export default function EventsPage() {
  const { isAuthed } = useAuth();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem("ems_events_view") === "list" ? "list" : "grid";
    } catch {
      return "grid";
    }
  });
  const changeView = (v) => {
    setView(v);
    try {
      localStorage.setItem("ems_events_view", v);
    } catch {
      /* storage unavailable */
    }
  };

  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "All";

  const [search, setSearch] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeCampus, setActiveCampus] = useState("all");
  const [pricingFilter, setPricingFilter] = useState("all"); // "all" | "free" | "ticketed"
  const [timeFilter, setTimeFilter] = useState("upcoming"); // "upcoming" | "all" | "past"

  useEffect(() => {
    const load = async () => {
      try {
        const res = await client.get("/api/events/public");
        setEvents(res.data || []);
      } catch (err) {
        setError(err.response?.data?.error?.message || "Failed to load events");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat && cat !== activeCategory) setActiveCategory(cat);
    const q = searchParams.get("search");
    if (q !== null && q !== search) setSearch(q);
  }, [searchParams]);

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    const nextParams = new URLSearchParams(searchParams);
    if (cat === "All") nextParams.delete("category");
    else nextParams.set("category", cat);
    setSearchParams(nextParams);
  };

  // Only show categories that exist in the loaded events (+ All) so the pill bar is clean and never clipped.
  const availableCategories = useMemo(() => {
    const set = new Set();
    events.forEach((e) => {
      if (e.category) set.add(e.category);
    });
    const list = ["All", ...Array.from(set)];
    if (activeCategory !== "All" && !list.includes(activeCategory)) {
      list.push(activeCategory);
    }
    return list;
  }, [events, activeCategory]);

  // Sort upcoming soonest first, then past most-recent first.
  const sortedEvents = useMemo(() => {
    const upcoming = [];
    const past = [];
    for (const e of events) {
      if (hasEnded(e)) past.push(e);
      else upcoming.push(e);
    }
    upcoming.sort((a, b) => new Date(a.startDateTime) - new Date(b.startDateTime));
    past.sort((a, b) => new Date(b.startDateTime) - new Date(a.startDateTime));
    return { upcoming, past, all: [...upcoming, ...past] };
  }, [events]);

  const filtered = useMemo(() => {
    const source =
      timeFilter === "upcoming"
        ? sortedEvents.upcoming
        : timeFilter === "past"
        ? sortedEvents.past
        : sortedEvents.all;

    const q = search.trim().toLowerCase();
    return source.filter((e) => {
      if (q) {
        const hay = `${e.title || ""} ${e.description || ""} ${e.location || ""} ${e.category || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (activeCampus !== "all") {
        const loc = (e.location || "").toLowerCase();
        if (activeCampus === "online") {
          if (!loc.includes("online") && !loc.includes("hybrid") && !loc.includes("virtual")) return false;
        } else if (!loc.includes(activeCampus)) {
          return false;
        }
      }

      if (activeCategory !== "All") {
        if ((e.category || "").toLowerCase() !== activeCategory.toLowerCase()) {
          const meta = getCategoryMeta(e.category);
          if (meta.label.toLowerCase() !== activeCategory.toLowerCase()) return false;
        }
      }

      if (pricingFilter === "free" && e.isPremium) return false;
      if (pricingFilter === "ticketed" && !e.isPremium) return false;

      return true;
    });
  }, [sortedEvents, timeFilter, search, activeCampus, activeCategory, pricingFilter]);

  if (isAuthed) {
    return <Navigate to={`/dashboard${location.search}`} replace />;
  }

  const hasFilters =
    Boolean(search.trim()) ||
    activeCategory !== "All" ||
    activeCampus !== "all" ||
    pricingFilter !== "all" ||
    timeFilter !== "upcoming";

  const resetFilters = () => {
    setSearch("");
    setActiveCategory("All");
    setActiveCampus("all");
    setPricingFilter("all");
    setTimeFilter("upcoming");
    setSearchParams({});
  };

  // Spotlight the first upcoming flagship event when viewing default unfiltered Grid
  const featured = !hasFilters && view === "grid" && filtered.length > 0 ? filtered[0] : null;
  const gridEvents = featured ? filtered.slice(1) : filtered;

  return (
    <PublicLayout>
      {/* Editorial dark Hormuud University header band with proper top clearance for floating navbar */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-slate-50 pt-28 pb-12 sm:pt-32 sm:pb-14 dark:border-white/[0.08] dark:bg-[#121212]">
        <div
          className="pointer-events-none absolute -top-24 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#148154]/20 via-[#2c85b7]/15 to-transparent blur-3xl"
          aria-hidden="true"
        />

        <div className="shell-wrap relative">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="m-0 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#148154] dark:text-[#5fa889]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#148154] dark:bg-[#5fa889]" />
                Hormuud University · Official Schedule
              </p>
              <h1 className="display m-0 mt-3 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
                Campus &amp; Partner Events
              </h1>
              <p className="m-0 mt-3 text-base leading-relaxed text-slate-600 sm:text-lg dark:text-white/65">
                Explore National Training Week (NTW), HUMC 2026, Arkaan × HU summits, convocations, and faculty labs across Mogadishu.
              </p>
            </div>

            {/* Live summary counters */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-[#1A1A1A]">
                <span className="block font-display text-xl font-bold text-[#148154] dark:text-[#5fa889]">
                  {sortedEvents.upcoming.length}
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500 dark:text-white/50">
                  Upcoming
                </span>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 dark:border-white/10 dark:bg-[#1A1A1A]">
                <span className="block font-display text-xl font-bold text-[#2c85b7] dark:text-[#4a9bc6]">
                  3+
                </span>
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500 dark:text-white/50">
                  Campuses &amp; Hubs
                </span>
              </div>
            </div>
          </div>

          {/* Sleek floating filter panel */}
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-[#191919]/90">
            <div className="grid gap-3 lg:grid-cols-[1fr_220px_150px_auto]">
              <div className="input-wrapper">
                <span className="input-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <circle cx="11" cy="11" r="7.5" />
                    <path d="m20.5 20.5-4.2-4.2" strokeLinecap="round" />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Search NTW, HUMC, Arkaan, workshops, labs..."
                  aria-label="Search events"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input with-icon"
                />
              </div>

              <select
                className="select"
                aria-label="Campus or Venue"
                value={activeCampus}
                onChange={(e) => setActiveCampus(e.target.value)}
              >
                {CAMPUSES.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>

              <select
                className="select"
                aria-label="Admission"
                value={pricingFilter}
                onChange={(e) => setPricingFilter(e.target.value)}
              >
                <option value="all">Any admission</option>
                <option value="free">Free entry</option>
                <option value="ticketed">Ticketed</option>
              </select>

              <Segmented
                label="Schedule"
                value={timeFilter}
                onChange={setTimeFilter}
                options={[
                  { value: "upcoming", label: "Upcoming" },
                  { value: "all", label: "All" },
                  { value: "past", label: "Past" },
                ]}
              />
            </div>

            {/* Clean wrapping track pills + view switcher */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 dark:border-white/[0.07]">
              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter by category">
                {availableCategories.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => handleCategoryChange(cat)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        isActive
                          ? "bg-[#148154] text-white shadow-[0_6px_18px_-6px_rgba(20,129,84,0.65)]"
                          : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#148154]/50 hover:text-[#0f6843] dark:border-white/10 dark:bg-white/[0.04] dark:text-white/75 dark:hover:border-[#5fa889]/50 dark:hover:text-white"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-semibold text-[#148154] hover:underline dark:text-[#5fa889]"
                  >
                    Reset filters
                  </button>
                )}
                <Segmented
                  label="Layout"
                  value={view}
                  onChange={changeView}
                  options={[
                    { value: "grid", label: "Grid" },
                    { value: "list", label: "List" },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main events listing */}
      <section className="shell-wrap py-10 sm:py-14">
        {loading && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <EventCardSkeleton key={i} />
            ))}
          </div>
        )}

        {error && (
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-medium text-red-400">
            {error}
          </p>
        )}

        {!loading && !error && filtered.length === 0 && (
          <EmptyState
            title="No Hormuud University events match these filters"
            description="Try clearing your search or switching to Upcoming / All events."
            action={
              <button type="button" onClick={resetFilters} className="btn btn-primary mt-4">
                Show all upcoming events
              </button>
            }
          />
        )}

        {!loading && !error && filtered.length > 0 && (
          <>
            {/* Featured Flagship Spotlight Card */}
            {featured && (
              <article className="group relative mb-10 overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:border-[#148154]/50 dark:border-white/10 dark:bg-[#191919] dark:hover:border-[#5fa889]/45">
                <div className="grid lg:grid-cols-[1.15fr_1fr]">
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#121212] lg:aspect-auto lg:min-h-[340px]">
                    <img
                      src={featured.coverImageUrl}
                      alt={featured.title}
                      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-black/25" />
                    <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-[#5fa889]/40 bg-[#148154]/90 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      Next Flagship Event
                    </span>
                  </div>

                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.15em] text-[#148154] dark:text-[#5fa889]">
                        <span>{featured.category || "Flagship"}</span>
                        <span className="text-slate-300 dark:text-white/25">·</span>
                        <span>{eventPriceLabel(featured)}</span>
                      </div>

                      <h2 className="display m-0 mt-3 text-2xl font-semibold leading-tight text-slate-900 sm:text-3xl dark:text-white">
                        {featured.title}
                      </h2>

                      <p className="m-0 mt-3.5 line-clamp-3 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-white/65">
                        {featured.description}
                      </p>

                      <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-white/70">
                        <span className="inline-flex items-center gap-2">
                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#148154]/15 text-xs font-bold text-[#148154] dark:text-[#5fa889]">
                            {monthShort(featured.startDateTime)} {dayOfMonth(featured.startDateTime)}
                          </span>
                          {weekdayTime(featured.startDateTime)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-white/60">
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#4a9bc6]" aria-hidden="true">
                            <path d="M12 21s7-5.3 7-11a7 7 0 1 0-14 0c0 5.7 7 11 7 11Z" />
                            <circle cx="12" cy="10" r="2.5" />
                          </svg>
                          {featured.location}
                        </span>
                      </div>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-white/[0.08]">
                      <span className="text-xs font-medium text-slate-500 dark:text-white/50">
                        {featured.capacity ? `${featured.seatsLeft ?? featured.capacity} of ${featured.capacity} seats available` : "Open campus registration"}
                      </span>
                      <Link
                        to={`/events/${featured._id}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#148154] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#0f6843] hover:shadow-[0_12px_28px_-8px_rgba(20,129,84,0.65)]"
                      >
                        View Details &amp; Register
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            )}

            {/* Section label & count */}
            <div className="mb-5 flex items-center justify-between gap-4">
              <p className="m-0 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-white/50">
                Showing <span className="text-slate-900 dark:text-white">{filtered.length}</span> Hormuud University{" "}
                {filtered.length === 1 ? "event" : "events"}
                {activeCategory !== "All" && ` · ${activeCategory}`}
                {search.trim() && ` · “${search.trim()}”`}
              </p>
            </div>

            {/* Cards Grid or Editorial List */}
            <div
              key={`${view}-${timeFilter}-${activeCategory}-${filtered.map((e) => e._id).join("")}`}
              className={
                view === "list"
                  ? "space-y-3.5"
                  : "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
              }
            >
              {gridEvents.map((e, i) => (
                <div
                  key={e._id}
                  className="rise h-full"
                  style={{ animationDelay: `${Math.min(i, 8) * 45}ms` }}
                >
                  {view === "list" ? <EventRow event={e} /> : <EventCard event={e} />}
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </PublicLayout>
  );
}

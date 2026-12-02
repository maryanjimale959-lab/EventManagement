import { Link } from "react-router-dom";
import { getCategoryMeta } from "../utils/categories.js";
import { dayOfMonth, hasEnded, monthShort, weekdayTime } from "../utils/dates.js";

/** Lowest listed price, or "Free" when the event has no paid tiers. */
export const eventPriceLabel = (event) => {
  const prices = (event.plans || []).map((p) => p.price).filter((n) => Number.isFinite(n));
  const paid = event.isPremium && prices.some((p) => p > 0);
  return paid ? `From ${event.currency || "USD"} ${Math.min(...prices)}` : "Free";
};

const isPaidEvent = (event) => {
  const prices = (event.plans || []).map((p) => p.price).filter((n) => Number.isFinite(n));
  return Boolean(event.isPremium && prices.some((p) => p > 0));
};

/** Editorial luxury card for Hormuud University events. */
export default function EventCard({ event, basePath = "/events", statusBadge = null }) {
  const meta = getCategoryMeta(event.category);
  const ended = hasEnded(event);
  const paid = isPaidEvent(event);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.25rem] border border-slate-200/90 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#148154]/50 hover:shadow-[0_22px_48px_-18px_rgba(20,129,84,0.22)] dark:border-white/[0.08] dark:bg-[#191919] dark:hover:border-[#5fa889]/45 dark:hover:shadow-[0_24px_54px_-18px_rgba(20,129,84,0.28)]">
      {/* Cover media */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-[#121212]">
        {event.coverImageUrl ? (
          <img
            src={event.coverImageUrl}
            alt={event.title}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${ended ? "grayscale opacity-75" : ""}`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#148154]/10 font-display text-2xl font-semibold text-[#5fa889]">
            {meta.shortLabel}
          </div>
        )}

        {/* Subtle editorial gradient scrim */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/25"
          aria-hidden="true"
        />

        {/* Top-left floating date badge */}
        <div className="absolute left-3.5 top-3.5 flex flex-col items-center justify-center rounded-xl border border-white/15 bg-black/55 px-2.5 py-1.5 text-center text-white backdrop-blur-md">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5fa889]">
            {monthShort(event.startDateTime)}
          </span>
          <span className="mt-0.5 font-display text-lg font-bold leading-none">
            {dayOfMonth(event.startDateTime)}
          </span>
        </div>

        {/* Top-right status / price pill */}
        <div className="absolute right-3.5 top-3.5 flex items-center gap-1.5">
          {statusBadge && (
            <span className={`badge badge-${statusBadge.variant} shadow-sm`}>{statusBadge.label}</span>
          )}
          {ended ? (
            <span className="rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white/80 backdrop-blur-md">
              Ended
            </span>
          ) : event.seatsLeft === 0 ? (
            <span className="rounded-full border border-white/15 bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white/80 backdrop-blur-md">
              Fully booked
            </span>
          ) : (
            <span
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md ${
                paid
                  ? "border-[#4a9bc6]/40 bg-[#2c85b7]/85 text-white"
                  : "border-[#5fa889]/40 bg-[#148154]/85 text-white"
              }`}
            >
              {eventPriceLabel(event)}
            </span>
          )}
        </div>

        {/* Bottom-left category chip over image */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#5fa889]" aria-hidden="true" />
            {event.category || "Campus Event"}
          </span>
          {!ended && event.seatsLeft > 0 && event.seatsLeft <= 25 && (
            <span className="rounded-full bg-amber-500/90 px-2.5 py-0.5 text-[11px] font-semibold text-black">
              {event.seatsLeft} seats left
            </span>
          )}
        </div>
      </div>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="m-0 font-display text-[1.12rem] font-semibold leading-snug tracking-tight text-slate-900 line-clamp-2 transition-colors group-hover:text-[#0f6843] dark:text-white dark:group-hover:text-[#5fa889]">
          <Link
            to={`${basePath}/${event._id}`}
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
            {event.title}
          </Link>
        </h3>

        <div className="mt-3 space-y-1.5 text-[13px] text-slate-600 dark:text-white/60">
          <p className="m-0 flex items-center gap-2 truncate">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-[#5fa889]" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="truncate">{weekdayTime(event.startDateTime)}</span>
          </p>
          <p className="m-0 flex items-center gap-2 truncate">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-[#4a9bc6]" aria-hidden="true">
              <path d="M12 21s7-5.3 7-11a7 7 0 1 0-14 0c0 5.7 7 11 7 11Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span className="truncate">{event.location || "Hormuud University, Mogadishu"}</span>
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs font-medium dark:border-white/[0.07]">
          <span className="text-slate-500 dark:text-white/50">
            {ended ? "Event concluded" : event.capacity ? `${event.seatsLeft ?? event.capacity} seats open` : "Open admission"}
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0f6843] transition-transform duration-300 group-hover:translate-x-0.5 dark:text-[#5fa889]">
            Details
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </div>
      </div>
    </article>
  );
}

/** Editorial list row version with thumbnail preview. */
export function EventRow({ event, basePath = "/events" }) {
  const ended = hasEnded(event);
  const paid = isPaidEvent(event);

  return (
    <article
      className={`group relative flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 transition-all duration-300 hover:border-[#148154]/50 sm:flex-row sm:items-center dark:border-white/[0.08] dark:bg-[#191919] dark:hover:border-[#5fa889]/45 ${
        ended ? "opacity-65" : ""
      }`}
    >
      {/* Thumbnail */}
      <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-20 sm:w-32 dark:bg-[#121212]">
        {event.coverImageUrl ? (
          <img
            src={event.coverImageUrl}
            alt={event.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#148154]/15 text-xs font-semibold text-[#5fa889]">
            HU
          </div>
        )}
      </div>

      {/* Date pill */}
      <div className="hidden h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-center sm:flex dark:border-white/10 dark:bg-white/[0.04]">
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#148154] dark:text-[#5fa889]">
          {monthShort(event.startDateTime)}
        </span>
        <span className="mt-0.5 font-display text-lg font-bold leading-none text-slate-900 dark:text-white">
          {dayOfMonth(event.startDateTime)}
        </span>
      </div>

      {/* Main info */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#148154] dark:text-[#5fa889]">
          <span>{event.category || "Campus Event"}</span>
          <span className="text-slate-300 dark:text-white/25">·</span>
          <span className="text-slate-500 dark:text-white/55">{weekdayTime(event.startDateTime)}</span>
        </div>
        <h3 className="m-0 mt-1 truncate font-display text-base font-semibold text-slate-900 group-hover:text-[#0f6843] dark:text-white dark:group-hover:text-[#5fa889]">
          <Link to={`${basePath}/${event._id}`} className="outline-none after:absolute after:inset-0 after:content-['']">
            {event.title}
          </Link>
        </h3>
        <p className="m-0 mt-1 truncate text-sm text-slate-500 dark:text-white/55">
          {event.location || "Hormuud University, Mogadishu"}
        </p>
      </div>

      {/* Right price & arrow */}
      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            paid
              ? "bg-[#2c85b7]/15 text-[#2c85b7] dark:bg-[#2c85b7]/25 dark:text-[#7bc0e6]"
              : "bg-[#148154]/15 text-[#0f6843] dark:bg-[#148154]/25 dark:text-[#5fa889]"
          }`}
        >
          {eventPriceLabel(event)}
        </span>
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors group-hover:border-[#148154] group-hover:bg-[#148154] group-hover:text-white dark:border-white/10 dark:text-white/70">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
      </div>
    </article>
  );
}

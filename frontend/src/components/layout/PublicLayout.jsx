import { useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../Navbar.jsx";
import Logo from "../Logo.jsx";
import CommandPalette from "../CommandPalette.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

function FooterColumn({ title, children }) {
  return (
    <div>
      <h3 className="m-0 mb-3 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#5fa889]">
        {title}
      </h3>
      <ul className="m-0 list-none space-y-2.5 p-0">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children }) {
  return (
    <li>
      <Link to={to} className="text-sm text-slate-600 transition-colors hover:text-[#5fa889] dark:text-slate-300 dark:hover:text-[#5fa889]">
        {children}
      </Link>
    </li>
  );
}

export default function PublicLayout({ children }) {
  const { isAuthed } = useAuth();
  const [quickOpen, setQuickOpen] = useState(false);

  return (
    <div className="app-shell">
      <Navbar />
      <CommandPalette />
      <main className="flex-1">{children}</main>

      <footer className="mt-12 border-t border-slate-200 dark:border-white/10 dark:bg-[#121212]">
        <div className={`shell-wrap grid grid-cols-2 gap-10 py-14 ${isAuthed ? "lg:grid-cols-[1.6fr_1fr_1fr]" : "lg:grid-cols-[1.6fr_1fr_1fr_1fr]"}`}>
          <div className="col-span-2 lg:col-span-1">
            <Logo />
            <p className="m-0 mt-4 max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Knowledge. Character. Purpose. Official events, conferences, and academic gatherings at
              Hormuud University — Wadajir District, Mogadishu, Somalia.
            </p>
            <div className="mt-4 space-y-1 text-xs text-slate-500 dark:text-slate-400">
              <div>
                Phone / WhatsApp:{" "}
                <a href="tel:+252613311119" className="font-medium text-slate-900 hover:text-[#5fa889] dark:text-white">
                  +252 613 311 119
                </a>
              </div>
              <div>
                Events Office:{" "}
                <a href="mailto:conference@hu.edu.so" className="font-medium text-slate-900 hover:text-[#5fa889] dark:text-white">
                  conference@hu.edu.so
                </a>
              </div>
            </div>
          </div>

          <FooterColumn title="Tracks">
            <FooterLink to="/events?category=Education">Convocations &amp; Education</FooterLink>
            <FooterLink to="/events?category=Artificial+Intelligence">AI &amp; Research</FooterLink>
            <FooterLink to="/events?category=Technology">Engineering &amp; Tech</FooterLink>
            <FooterLink to="/events?category=Workshops">Labs &amp; Workshops</FooterLink>
            <FooterLink to="/events?category=Hackathons">Student Hackathons</FooterLink>
            <FooterLink to="/events?category=Islamic+Studies">Islamic Heritage</FooterLink>
          </FooterColumn>

          <FooterColumn title="Attend">
            <FooterLink to={isAuthed ? "/dashboard" : "/events"}>All events</FooterLink>
            <FooterLink to="/how-it-works">How it works</FooterLink>
            <FooterLink to="/contact">Contact office</FooterLink>
            {isAuthed ? (
              <>
                <FooterLink to="/dashboard">My dashboard</FooterLink>
                <FooterLink to="/dashboard/events">My registrations</FooterLink>
                <FooterLink to="/dashboard/profile">Profile</FooterLink>
              </>
            ) : (
              <>
                <FooterLink to="/register">Sign up</FooterLink>
                <FooterLink to="/login">Log in</FooterLink>
              </>
            )}
          </FooterColumn>

          {!isAuthed && (
            <FooterColumn title="University Portals">
              <FooterLink to="/organizer/signup">Host a campus event</FooterLink>
              <FooterLink to="/organizer/login">Organizer login</FooterLink>
              <FooterLink to="/maamul/login">Admin console</FooterLink>
              <FooterLink to="/photographer/login">Media &amp; photographer</FooterLink>
            </FooterColumn>
          )}
        </div>

        <div className="border-t border-slate-200 dark:border-white/10">
          <div className="shell-wrap flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-slate-500 dark:text-slate-400">
            <span>All rights reserved — {new Date().getFullYear()} © Hormuud University Events (hu.edu.so)</span>
            <a
              href="https://hu.edu.so/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-[#5fa889] hover:underline"
            >
              Visit hu.edu.so →
            </a>
          </div>
        </div>

        {/* Eventia-inspired geometric copper diamond-lattice bottom border */}
        <div className="eventia-lattice" aria-hidden="true" />
      </footer>

      {/* Eventia-style floating bottom-left copper quick-connect widget */}
      {!isAuthed && (
        <div className="fixed bottom-5 left-5 z-40 flex flex-col items-start gap-2">
          {quickOpen && (
            <div className="rise w-60 rounded-2xl border border-[#148154]/40 bg-[#1E1E1E] p-3 text-white shadow-2xl">
              <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5fa889]">
                HU Events Desk
              </div>
              <div className="flex flex-col gap-1 text-sm">
                <a
                  href="https://wa.me/252613311119"
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl px-3 py-2 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
                >
                  WhatsApp (+252 613 311 119)
                </a>
                <a
                  href="mailto:conference@hu.edu.so"
                  className="rounded-xl px-3 py-2 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Email conference@hu.edu.so
                </a>
                <Link
                  to="/events"
                  onClick={() => setQuickOpen(false)}
                  className="rounded-xl px-3 py-2 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
                >
                  Browse HU Events →
                </Link>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setQuickOpen((o) => !o)}
            aria-expanded={quickOpen}
            aria-label="Hormuud University Events quick contact"
            className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#148154] text-white shadow-xl transition-transform duration-200 hover:scale-105 hover:bg-[#0f6843]"
          >
            {quickOpen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

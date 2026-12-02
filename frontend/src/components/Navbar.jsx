import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./Avatar.jsx";
import Logo from "./Logo.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import { openPalette } from "./CommandPalette.jsx";

const linkClass = ({ isActive }) => `nav-link ${isActive ? "is-active" : ""}`;

const mobileLinkClass = ({ isActive }) =>
  `block rounded-lg px-3 py-2.5 text-base font-medium transition-colors ${
    isActive
      ? "bg-slate-200/70 text-slate-900 dark:bg-slate-800 dark:text-white"
      : "text-slate-700 hover:bg-slate-200/50 dark:text-slate-200 dark:hover:bg-slate-800/70"
  }`;

export default function Navbar() {
  const navigate = useNavigate();
  const { user, isAuthed, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [portalsOpen, setPortalsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);
  const portalsRef = useRef(null);

  // Keep the header ultra-minimal at the top of the page (Eventia-style);
  // reveal the full pill nav & search smoothly once the user scrolls.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Same outside-click / Escape behaviour as the account menu.
  useEffect(() => {
    if (!portalsOpen) return undefined;
    const onPointerDown = (e) => {
      if (portalsRef.current && !portalsRef.current.contains(e.target)) setPortalsOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setPortalsOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [portalsOpen]);

  // Close the account menu on outside click or Escape.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const closeMobile = () => setMobileOpen(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate("/login");
  };

  return (
    <header className={`navbar transition-all duration-300 ${scrolled ? "" : "!bg-none !pt-4"}`}>
      <div
        className={`navbar-inner transition-all duration-300 ${
          scrolled
            ? ""
            : "!border-transparent !bg-transparent !shadow-none !backdrop-blur-none"
        }`}
      >
        <>
          <Link to="/" className="nav-brand" aria-label="Hormuud University Events home">
            <Logo />
          </Link>

          <nav
            className={`nav-links transition-all duration-300 ${
              scrolled
                ? "opacity-100 translate-y-0"
                : "opacity-0 -translate-y-2 pointer-events-none"
            }`}
            aria-label="Main"
            aria-hidden={!scrolled}
          >
            <NavLink to={isAuthed ? "/dashboard" : "/events"} className={linkClass}>
              Events
            </NavLink>
            <NavLink to="/how-it-works" className={linkClass}>
              How it works
            </NavLink>
            <NavLink to="/contact" className={linkClass}>
              Contact
            </NavLink>
            {isAuthed && (
              <NavLink to="/dashboard/events" className={linkClass}>
                My registrations
              </NavLink>
            )}
            {!isAuthed && (
              <div className="relative hidden md:block" ref={portalsRef}>
                <button
                  type="button"
                  className={`nav-link ${portalsOpen ? "is-active" : ""}`}
                  onClick={() => setPortalsOpen((o) => !o)}
                  aria-haspopup="menu"
                  aria-expanded={portalsOpen}
                >
                  Portals
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true" className={`ml-1 transition-transform ${portalsOpen ? "rotate-180" : ""}`}>
                    <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                {portalsOpen && (
                  <div className="menu" role="menu" style={{ left: 0, right: "auto", minWidth: "15rem" }}>
                    <div className="px-3 pb-1 pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">Organizers</div>
                    <Link to="/organizer/login" onClick={() => setPortalsOpen(false)} role="menuitem">Organizer login</Link>
                    <Link to="/organizer/signup" onClick={() => setPortalsOpen(false)} role="menuitem">Become an organizer</Link>
                    <div className="menu-divider" />
                    <div className="px-3 pb-1 pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">Staff</div>
                    <Link to="/maamul/login" onClick={() => setPortalsOpen(false)} role="menuitem">Admin login</Link>
                    <Link to="/photographer/login" onClick={() => setPortalsOpen(false)} role="menuitem">Photographer login</Link>
                  </div>
                )}
              </div>
            )}
          </nav>
        </>

        <div className="flex items-center gap-2 shrink-0 md:justify-self-end">
          {scrolled && (
            <button
              type="button"
              onClick={openPalette}
              className="theme-toggle"
              aria-label="Search events (Ctrl K)"
              title="Search events (Ctrl K)"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7.5" />
                <path d="m20.5 20.5-4.2-4.2" strokeLinecap="round" />
              </svg>
            </button>
          )}

          {scrolled && <ThemeToggle />}

          {isAuthed ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                className={`avatar-button ${menuOpen ? "is-open" : ""}`}
                onClick={() => setMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
              >
                <Avatar user={user} size="sm" />
                <span className="hidden max-w-[8rem] truncate text-sm font-medium sm:inline">
                  {user?.firstName || user?.email}
                </span>
              </button>

              {menuOpen && (
                <div className="menu" role="menu">
                  <div className="px-3 py-2">
                    <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">{user?.fullName}</div>
                    <div className="text-muted truncate text-xs">{user?.email}</div>
                  </div>
                  <div className="menu-divider" />
                  <Link to="/dashboard" onClick={() => setMenuOpen(false)} role="menuitem">
                    My registrations
                  </Link>
                  <Link to="/dashboard/profile" onClick={() => setMenuOpen(false)} role="menuitem">
                    Profile
                    {!user?.profileComplete && <span className="badge badge-warn ml-auto">Incomplete</span>}
                  </Link>
                  <div className="menu-divider" />
                  <button type="button" onClick={handleLogout} role="menuitem">
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="tel:+252613311119"
                className="theme-toggle hidden sm:inline-flex"
                title="Call Hormuud University (+252 613 311 119)"
                aria-label="Call Hormuud University"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </a>
              <Link to="/login" className="nav-link whitespace-nowrap shrink-0 text-sm">
                Log in
              </Link>
              <Link to="/register" className="btn-copper whitespace-nowrap shrink-0 !px-4 !py-2 text-sm">
                Sign up
              </Link>
            </div>
          )}

          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700 transition-colors hover:border-[#148154] hover:text-[#5fa889] dark:border-white/15 dark:text-slate-200"
            onClick={() => setMobileOpen((open) => !open)}
            aria-label="Toggle full menu"
            aria-expanded={mobileOpen}
          >
            <span className="hidden sm:inline">{mobileOpen ? "Close" : "Menu"}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileOpen ? (
                <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 8h16M4 16h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Eventia-style full-screen 2-column luxury menu drawer */}
      {mobileOpen && (
        <div
          className="eventia-drawer fixed inset-0 z-50 grid grid-cols-1 bg-[#121212] text-white md:grid-cols-[1.2fr_0.8fr]"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <div className="flex flex-col justify-between bg-[#1E1E1E] p-8 sm:p-14">
            <div className="flex items-center justify-between">
              <Link to="/" onClick={closeMobile}>
                <Logo />
              </Link>
              <button
                type="button"
                onClick={closeMobile}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-white hover:border-[#148154] hover:text-[#5fa889]"
              >
                Close ✕
              </button>
            </div>

            <nav className="my-10 flex flex-col gap-3" aria-label="Full screen navigation">
              {[
                { to: "/", label: "Home" },
                { to: isAuthed ? "/dashboard" : "/events", label: "Events" },
                { to: "/how-it-works", label: "How It Works" },
                { to: "/contact", label: "Contact" },
                ...(isAuthed
                  ? [{ to: "/dashboard/events", label: "My Registrations" }]
                  : [
                      { to: "/register", label: "Create Account" },
                      { to: "/login", label: "Log In" },
                    ]),
              ].map((item, i) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={closeMobile}
                  className="rise display text-3xl font-bold uppercase tracking-tight text-white transition-colors hover:text-[#5fa889] sm:text-5xl"
                  style={{ animationDelay: `${i * 55}ms` }}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <p className="m-0 text-xs uppercase tracking-[0.22em] text-slate-400">
              Knowledge · Character · Purpose
            </p>
          </div>

          <div className="flex flex-col justify-between bg-[#121212] p-8 sm:p-14">
            <div className="space-y-6">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#5fa889]">
                  Hormuud University Events Office
                </div>
                <a
                  href="tel:+252613311119"
                  className="mt-3 block text-2xl font-bold text-white hover:text-[#5fa889]"
                >
                  +252 613 311 119
                </a>
                <a
                  href="mailto:conference@hu.edu.so"
                  className="mt-1 block text-base text-slate-300 hover:text-[#5fa889]"
                >
                  conference@hu.edu.so
                </a>
                <p className="mt-3 text-sm text-slate-400">
                  Wadajir District, Mogadishu — Somalia
                  <br />
                  Darul Hikmah (KM13) · Darul &lsquo;Ilm · Daru Shura
                </p>
              </div>

              {!isAuthed && (
                <div className="border-t border-white/10 pt-6">
                  <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[#5fa889]">
                    University Staff Portals
                  </div>
                  <div className="mt-3 flex flex-col gap-2 text-sm">
                    <Link to="/organizer/login" onClick={closeMobile} className="text-slate-200 hover:text-[#5fa889]">
                      Organizer Sign In →
                    </Link>
                    <Link to="/organizer/signup" onClick={closeMobile} className="text-slate-200 hover:text-[#5fa889]">
                      Host a Campus Event →
                    </Link>
                    <Link to="/maamul/login" onClick={closeMobile} className="text-slate-200 hover:text-[#5fa889]">
                      Admin Console →
                    </Link>
                    <Link to="/photographer/login" onClick={closeMobile} className="text-slate-200 hover:text-[#5fa889]">
                      Media &amp; Photographer Portal →
                    </Link>
                  </div>
                </div>
              )}

              {isAuthed && (
                <div className="border-t border-white/10 pt-6">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-full border border-rose-500/40 px-5 py-2 text-sm font-semibold text-rose-400 hover:bg-rose-500/10"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>

            <div className="text-xs text-slate-500">
              © {new Date().getFullYear()} Hormuud University Events · hu.edu.so
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import PublicLayout from "../components/layout/PublicLayout.jsx";
import Hero from "../components/Hero.jsx";
import { CountUp, Reveal, usePointerFx } from "../hooks/useMotion.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const PARTNERS = [
  "NTW — National Training Week",
  "HUMC 2026 Conference",
  "Arkaan Leadership & Innovation Hub",
  "HUSAC Skills Advancement Centre",
  "University of Ghana MoU",
  "Seoul National University",
  "SomaliREN Research Network",
  "Nine HU Academic Journals",
];

const PILLARS = [
  {
    eyebrow: "01 · Academic Ceremonies & Conferences",
    title: "Convocations, Research Dialogues & Institutional Launches",
    desc: "From the 13th Graduation Ceremony (Class of 2026) to the launch of Hormuud University's nine academic journals and international MoU signings — every university milestone is managed end-to-end.",
    points: [
      "Annual Convocation & Graduation Ceremonies",
      "Hormuud University Research Dialogue & Research Café",
      "International Conferences & Academic MoU Signings",
      "Faculty Symposia & Policy Roundtables",
    ],
    image: "/media/hu/graduation-2026.png",
    fallbackImage: "/media/hu/hu-kulan.webp",
    cta: { to: "/events?category=Education", label: "Explore Conferences" },
  },
  {
    eyebrow: "02 · Technical Labs & Innovation",
    title: "Engineering Workshops, AI Hackathons & Career Forums",
    desc: "Hands-on technical bootcamps, electrical & civil engineering showcases, computer science hackathons, and career guidance sessions led by faculty and industry leaders across Mogadishu.",
    points: [
      "Engineering & Renewable Energy Lab Workshops",
      "Computer Science, AI & Cybersecurity Hackathons",
      "Career Guidance & Student Entrepreneurship Clinics",
      "Capacity Building & Industry Mentorship",
    ],
    image: "/media/hu/hu-engr-labs.jpg",
    fallbackImage: "/media/hu/hu-electronics-lab.jpg",
    cta: { to: "/events?category=Workshops", label: "See Workshops" },
  },
  {
    eyebrow: "03 · Smart Campus Admission",
    title: "Verified QR Door Check-In & Private Media Archives",
    desc: "Students, faculty, and invited guests register in one minute. Organizers review applications, verify EVC Plus / Zaad / Sahal fees when applicable, scan one-time QR passes at the entrance, and unlock high-res event photography exclusively for verified attendees.",
    points: [
      "Organizer vetting & seat capacity control",
      "One-time cryptographic QR pass per attendee",
      "EVC Plus, Zaad, Sahal & eDahab payment tracking",
      "Protected photo & video galleries after check-in",
    ],
    image: "/media/hu/hu-library.jpg",
    fallbackImage: "/media/hu/hu-lab.jpg",
    cta: { to: "/how-it-works", label: "How Admission Works" },
  },
];

const SHOWCASE = [
  {
    title: "NTW 2026 — National Training Week: AI for Academic & National Transformation",
    tag: "6 Days · 26 Sessions · ntw.hu.edu.so",
    image: "/media/hu/ntw-hero.png",
    fallback: "/media/hu/ntw-session.jpg",
    wide: true,
  },
  {
    title: "HUMC 2026 — International Hybrid Multidisciplinary Conference",
    tag: "Jazeera Palace Hotel · Hybrid · humc.hu.edu.so",
    image: "/media/hu/humc-delegates.jpg",
    fallback: "/media/hu/humc-2026.webp",
  },
  {
    title: "Arkaan 6th Leadership & Innovation Summit × Hormuud University",
    tag: "Partner Event · arkaan.so · Youth & Innovation",
    image: "/media/hu/arkaan-hu.webp",
    fallback: "/media/hu/arkaan-delegation.jpg",
  },
  {
    title: "13th Graduation Ceremony — Class of 2026 Convocation",
    tag: "Convocation · Darul Hikmah KM13",
    image: "/media/hu/graduation-2026.png",
    fallback: "/media/hu/hu-library.jpg",
  },
  {
    title: "University of Ghana MoU & Engineering Labs Showcase",
    tag: "Global Partnerships · Labs",
    image: "/media/hu/ghana-mou.png",
    fallback: "/media/hu/hu-electronics-lab.jpg",
  },
];

const CAMPUSES = [
  { name: "Darul Hikmah Campus", area: "KM-13 (Tredisha), Mogadishu", note: "Main campus hosting convocations, engineering labs, and major conferences." },
  { name: "Darul 'Ilm Campus", area: "Banaadir District, Mogadishu", note: "Academic dialogues, computing workshops, and faculty seminars." },
  { name: "Daru Shura Campus", area: "Villa Baidoa, Mogadishu", note: "Executive roundtables, postgraduate research cafés, and leadership forums." },
];

const FACULTIES = [
  "Engineering",
  "Computer Science & IT",
  "Medicine & Health Sciences",
  "Economics & Management",
  "Geology, Environment & Climate",
  "Humanities, Arts & Social Sciences",
  "Sharia & Leadership",
  "Agriculture",
  "Usul al-Din & Islamic Heritage",
  "Education & Islamic Pedagogy",
];

const FAQS = [
  {
    q: "How do I register for a Hormuud University event?",
    a: "Create a free attendee account with your student or guest profile details, open any upcoming Hormuud University event, and click Register. Once the event organizer approves your request, your personal QR pass and 6-character code appear in your dashboard and email.",
  },
  {
    q: "How does QR check-in work at the campus entrance?",
    a: "Present your QR pass on your phone (or give your EVT-XXXXXX code) to the event team at the hall entrance. Each pass is verified cryptographically and works once — preventing duplicate entry.",
  },
  {
    q: "Are Hormuud University events free, and how are paid workshops handled?",
    a: "Most university lectures, book fairs, and student forums are free. For ticketed conferences or executive workshops, you pick your tier at registration and pay via EVC Plus, Zaad, Sahal, or eDahab, then enter your transaction reference for organizer confirmation.",
  },
  {
    q: "How do I view and download event photos and slides?",
    a: "Event photography uploaded by the Hormuud University media team stays private. The moment your QR pass is scanned at the door, the event's protected photo and video gallery unlocks in your account.",
  },
  {
    q: "Can a Hormuud University faculty, department, or student club host an event here?",
    a: "Yes. Faculty coordinators and student association organizers can sign in through the Organizer portal to create drafts, set seat capacities, approve attendees, open door check-in, and assign campus photographers.",
  },
];

const Arrow = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

function ShowcaseCard({ card, index }) {
  const fx = usePointerFx(2.5);
  return (
    <Reveal
      delay={index * 70}
      className={`reveal-scale ${card.wide ? "md:col-span-2" : ""}`}
    >
      <Link
        to="/events"
        {...fx}
        className="eventia-spotlight group relative block overflow-hidden rounded-3xl border border-slate-200 bg-[#1E1E1E] dark:border-white/10"
      >
        <img
          src={card.image}
          onError={(e) => {
            if (card.fallback && !e.currentTarget.src.endsWith(card.fallback)) {
              e.currentTarget.src = card.fallback;
            }
          }}
          alt={card.title}
          loading="lazy"
          className={`w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
            card.wide ? "aspect-[21/9]" : "aspect-[16/10]"
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212]/90 via-[#121212]/25 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
          <span className="inline-block rounded-full bg-[#148154]/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
            {card.tag}
          </span>
          <h3 className="m-0 mt-3 flex items-center justify-between gap-4 text-xl font-bold text-white sm:text-2xl">
            <span>{card.title}</span>
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-transform duration-300 group-hover:translate-x-1 group-hover:border-[#148154] group-hover:bg-[#148154]" aria-hidden="true">
              <Arrow />
            </span>
          </h3>
        </div>
      </Link>
    </Reveal>
  );
}

function CampusCard({ campus, index }) {
  const fx = usePointerFx(3);
  return (
    <Reveal delay={index * 90}>
      <div
        {...fx}
        className="eventia-spotlight h-full rounded-3xl border border-slate-200 bg-white p-7 dark:border-white/10 dark:bg-[#1E1E1E]"
      >
        <span className="text-xs font-semibold uppercase tracking-widest text-[#5fa889]">
          Campus 0{index + 1}
        </span>
        <h3 className="m-0 mt-2 text-xl font-bold text-slate-950 dark:text-white">{campus.name}</h3>
        <p className="m-0 mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{campus.area}</p>
        <p className="m-0 mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{campus.note}</p>
      </div>
    </Reveal>
  );
}

export default function PublicEventsPage() {
  const { isAuthed } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);

  // Signed-in attendees live inside their dashboard workspace, not the public landing page.
  if (isAuthed) return <Navigate to="/dashboard" replace />;

  return (
    <PublicLayout>
      <Hero />

      {/* 1. Eventia-style 2-column intro split */}
      <section id="intro" className="border-b border-slate-200 dark:border-white/10">
        <div className="shell-wrap grid items-start gap-10 py-20 sm:py-28 lg:grid-cols-2 lg:gap-16">
          <Reveal className="reveal-left">
            <h2 className="eventia-gradient display m-0 text-3xl font-bold leading-tight sm:text-5xl">
              Hormuud University Event Management &amp; Campus Experiences in Mogadishu
            </h2>
          </Reveal>
          <Reveal delay={140} className="reveal-right">
            <p className="m-0 text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Founded in 2010 in Mogadishu, Hormuud University convenes thousands of students,
              researchers, engineers, and international partners every year. This official events
              platform brings every convocation, research conference, lab workshop, and cultural
              gathering under one roof — with verified QR admission and protected photography.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/events" className="btn-copper link-arrow">
                Explore Campus Events <Arrow />
              </Link>
              <Link
                to="/contact"
                className="btn rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-900 hover:border-[#148154] dark:border-white/20 dark:text-white"
              >
                Contact Events Office
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 1b. Eventia-style Auto-Scrolling Recognition & Academic Partners Strip */}
      <section className="border-b border-slate-200 py-10 dark:border-white/10 dark:bg-[#171717]">
        <div className="shell-wrap mb-5 text-center">
          <p className="m-0 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#5fa889]">
            Global Academic Collaborations &amp; Recognitions
          </p>
        </div>
        <div className="marquee">
          <div className="marquee-track">
            {[...PARTNERS, ...PARTNERS].map((p, i) => (
              <span
                key={`${p}-${i}`}
                className="inline-flex items-center gap-2.5 whitespace-nowrap rounded-full border border-slate-200 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:border-white/10 dark:bg-[#1E1E1E] dark:text-slate-200"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#148154]" aria-hidden="true" />
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Eventia-style 3 Stacked Split Capability Rows (directional reveals + real HU photos) */}
      <section className="border-b border-slate-200 dark:border-white/10">
        <div className="shell-wrap space-y-20 py-20 sm:space-y-28 sm:py-28">
          {PILLARS.map((item, idx) => (
            <div
              key={item.title}
              className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14"
            >
              <Reveal className={`${idx % 2 === 1 ? "lg:order-2 reveal-right" : "reveal-left"}`}>
                <div className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 shadow-2xl dark:border-white/10">
                  <img
                    src={item.image}
                    onError={(e) => {
                      if (item.fallbackImage && !e.currentTarget.src.endsWith(item.fallbackImage)) {
                        e.currentTarget.src = item.fallbackImage;
                      }
                    }}
                    alt={item.title}
                    loading="lazy"
                    className="aspect-[16/11] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </Reveal>

              <Reveal delay={120} className={`${idx % 2 === 1 ? "lg:order-1 reveal-left" : "reveal-right"}`}>
                <p className="m-0 text-xs font-semibold uppercase tracking-[0.22em] text-[#5fa889]">
                  {item.eyebrow}
                </p>
                <h3 className="display m-0 mt-3 text-3xl font-bold text-slate-950 sm:text-4xl dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.desc}
                </p>
                <ul className="m-0 mt-6 grid list-none gap-2.5 p-0 sm:grid-cols-2">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#148154]" aria-hidden="true" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-8">
                  <Link to={item.cta.to} className="btn-copper link-arrow">
                    {item.cta.label} <Arrow />
                  </Link>
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Eventia-style Showcase / Portfolio Grid (3D tilt + copper spotlight + real HU photos) */}
      <section className="border-b border-slate-200 dark:border-white/10">
        <div className="shell-wrap py-20 sm:py-28">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="m-0 text-xs font-semibold uppercase tracking-[0.24em] text-[#5fa889]">
              Campus Highlights
            </p>
            <h2 className="eventia-gradient display m-0 mt-3 text-3xl font-bold sm:text-5xl">
              Showcasing Exceptional Hormuud University Experiences
            </h2>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {SHOWCASE.map((card, i) => (
              <ShowcaseCard key={card.title} card={card} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Eventia Signature Angled Copper Stats Banner */}
      <section className="copper-banner py-20 text-white sm:py-24">
        <div className="shell-wrap">
          <dl className="m-0 grid grid-cols-1 gap-10 text-center sm:grid-cols-3">
            <div>
              <dt className="display text-5xl font-bold sm:text-6xl">
                <CountUp value={10} />
              </dt>
              <dd className="m-0 mt-2 text-sm font-semibold uppercase tracking-[0.18em] text-white/90">
                Academic Faculties
              </dd>
            </div>
            <div>
              <dt className="display text-5xl font-bold sm:text-6xl">
                <CountUp value={109} suffix="+" />
              </dt>
              <dd className="m-0 mt-2 text-sm font-semibold uppercase tracking-[0.18em] text-white/90">
                Degree Programmes
              </dd>
            </div>
            <div>
              <dt className="display text-5xl font-bold sm:text-6xl">
                <CountUp value={3} />
              </dt>
              <dd className="m-0 mt-2 text-sm font-semibold uppercase tracking-[0.18em] text-white/90">
                Mogadishu Campuses
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 5. Across Hormuud University Campuses & Faculties */}
      <section className="border-b border-slate-200 dark:border-white/10">
        <div className="shell-wrap py-20 sm:py-28">
          <Reveal className="mx-auto max-w-3xl text-center">
            <p className="m-0 text-xs font-semibold uppercase tracking-[0.24em] text-[#5fa889]">
              Mogadishu, Somalia
            </p>
            <h2 className="display m-0 mt-3 text-3xl font-bold text-slate-950 sm:text-5xl dark:text-white">
              Across Hormuud University Campuses
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 dark:text-slate-300">
              Events are hosted across all three Mogadishu campuses and all ten faculties — serving
              undergraduate students, postgraduate researchers, alumni, and international partners.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {CAMPUSES.map((c, i) => (
              <CampusCard key={c.name} campus={c} index={i} />
            ))}
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-2">
            {FACULTIES.map((fac) => (
              <span
                key={fac}
                className="rounded-full border border-slate-200 px-4 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#148154] hover:text-[#5fa889] dark:border-white/15 dark:bg-[#1E1E1E] dark:text-slate-300"
              >
                {fac}
              </span>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link to="/events" className="btn-copper link-arrow">
              Browse Upcoming Events <Arrow />
            </Link>
            <Link
              to="/organizer/signup"
              className="btn rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-900 hover:border-[#148154] dark:border-white/20 dark:text-white"
            >
              Host a Campus Event
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Eventia-style Smooth Animated FAQ Accordion */}
      <section className="border-b border-slate-200 dark:border-white/10">
        <div className="shell-wrap max-w-4xl py-20 sm:py-28">
          <Reveal className="text-center">
            <p className="m-0 text-xs font-semibold uppercase tracking-[0.24em] text-[#5fa889]">
              Frequently Asked Questions
            </p>
            <h2 className="display m-0 mt-3 text-3xl font-bold text-slate-950 sm:text-5xl dark:text-white">
              Everything About HU Event Admission
            </h2>
          </Reveal>

          <div className="mt-12 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl border transition-colors duration-300 ${
                    isOpen
                      ? "border-[#148154]/60 bg-white dark:bg-[#1E1E1E]"
                      : "border-slate-200 bg-transparent dark:border-white/10"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                  >
                    <span
                      className={`text-base font-semibold transition-colors ${
                        isOpen ? "text-[#5fa889]" : "text-slate-900 dark:text-white"
                      }`}
                    >
                      {item.q}
                    </span>
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#148154]/50 text-lg font-medium text-[#5fa889] transition-transform duration-300 ${
                        isOpen ? "rotate-45 bg-[#148154] text-white" : ""
                      }`}
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </button>
                  <div className={`faq-body ${isOpen ? "is-open" : ""}`}>
                    <div>
                      <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {item.a}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Eventia-style Oversized Gradient CTA */}
      <section>
        <div className="shell-wrap py-20 sm:py-28">
          <Reveal className="reveal-scale rounded-3xl border border-slate-200 bg-white p-8 sm:p-14 dark:border-white/10 dark:bg-[#1E1E1E]">
            <h2 className="eventia-gradient display m-0 max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">
              Let&rsquo;s get you ready for your next Hormuud University event
            </h2>
            <p className="mt-5 max-w-xl text-base text-slate-600 dark:text-slate-300">
              Create your attendee account to register for upcoming convocations, academic
              conferences, and faculty workshops across Mogadishu — or sign in to your staff portal.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/register" className="btn-copper link-arrow !px-7 !py-3.5 text-sm uppercase tracking-wider">
                Create Account <Arrow />
              </Link>
              <Link
                to="/login"
                className="btn rounded-full border border-slate-300 px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-slate-900 hover:border-[#148154] dark:border-white/25 dark:text-white"
              >
                Log In
              </Link>
              <a
                href="mailto:conference@hu.edu.so"
                className="ml-auto text-sm font-medium text-[#5fa889] hover:underline"
              >
                conference@hu.edu.so
              </a>
            </div>
            <p className="m-0 mt-8 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
              University staff or event coordinator?{" "}
              <Link to="/organizer/login" className="font-semibold text-slate-900 underline underline-offset-4 dark:text-white">
                Organizer Sign In
              </Link>
              {" · "}
              <Link to="/maamul/login" className="font-semibold text-slate-900 underline underline-offset-4 dark:text-white">
                Admin Console
              </Link>
              {" · "}
              <Link to="/photographer/login" className="font-semibold text-slate-900 underline underline-offset-4 dark:text-white">
                Media &amp; Photographer Portal
              </Link>
            </p>
          </Reveal>
        </div>
      </section>
    </PublicLayout>
  );
}

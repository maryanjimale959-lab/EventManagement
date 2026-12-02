import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const HERO_VIDEOS = [
  {
    id: "campus",
    label: "Campus Life",
    caption: "Scenes from Hormuud University — Mogadishu",
    localSrc: "/media/hu/hu-campus-video.mp4",
    remoteSrc:
      "https://news.hu.edu.so/gallery/AQMnpCJY2ox6jbUKseVF9ksUPNbZduvctDKcSIyJlEJojVEc_D7YhUbhVFrF0X86RM178BZZPCNyQwXGrWo3GZs1SZqZ3iIwKIs3Rt0AWgCOCQ31.mp4",
    poster: "/media/hu/video-poster.jpg",
  },
  {
    id: "scholarship-students",
    label: "Scholarship Exam 2026",
    caption: "Students at the Hormuud University Scholarship Examination 2026 Opening",
    localSrc: "/media/hu/hu-scholarship-students.mp4",
    remoteSrc:
      "https://news.hu.edu.so/article_imgs/AQPd3w1kaQyO9qvbCt91jCpnpajH69CH8J7N2DWcDvIhZ4mkaGo2A7CIc6cBOJtpJjUVnJz_m71cRxRl1MYA8jjgiEe6z_TYfRLfns80ydNy4Q16.mp4",
    poster: "/media/hu/hu-scholarship-poster.png",
  },
  {
    id: "world-food-day",
    label: "World Food Day 2026",
    caption: "Faculty of Agriculture Students Celebrating World Food Day on Campus",
    localSrc: "/media/hu/hu-world-food-day.mp4",
    remoteSrc:
      "https://news.hu.edu.so/article_imgs/AQNYpwocgq0L4KodG1eh4ZPKEDtSeZvGAHIuLBCz9DbPcPofRHU7DrA0WUIGwqjstn0lMrffOm1atan9VH1MR1iZBuqdT1k1auPYDCdpBXEVtQ9.mp4",
    poster: "/media/hu/hu-world-food-day.png",
  },
  {
    id: "field-training",
    label: "Student Field Training",
    caption: "HU Students Practical Training & Site Visit — Afgooye",
    localSrc: "/media/hu/hu-field-training.mp4",
    remoteSrc: "https://news.hu.edu.so/gallery/agri-site-visit.mp4",
    poster: "/media/hu/hu-field-training.png",
  },
  {
    id: "student-spotlight",
    label: "Student Spotlight",
    caption: "Hormuud University Students — Campus Activities & Academic Journey",
    localSrc: "/media/hu/hu-student-spotlight.mp4",
    remoteSrc:
      "https://news.hu.edu.so/gallery/AQOxR-nWCwsevci1T8CEMGGjg2mdgGGvfeX4BBeBNMGKNNEhBNRxfzu4tZ_1TxUyQMoGaJuKdgdT9jgPFQtCQ5Sen4vCrJhuZfTgcR6Q5BnmYw13.mp4",
    poster: "/media/hu/hu-student-spotlight.png",
  },
  {
    id: "journals",
    label: "Academic Journals Launch",
    caption: "Official Launching Ceremony of HU's Nine Academic Journals",
    localSrc: "/media/hu/hu-journals-video.mp4",
    remoteSrc:
      "https://news.hu.edu.so/gallery/Official_Launching_Ceremony_of_Hormuud_University_Nine_Academic_Journals.mp4",
    poster: "/media/hu/journals-launch.png",
  },
  {
    id: "partners",
    label: "University Leadership",
    caption: "Academic Leaders & Partner Universities at HU",
    localSrc: "/media/hu/hu-rector-video.mp4",
    remoteSrc:
      "https://news.hu.edu.so/gallery/AQOQqR09yvy-XYxRqjQ35PxROeDZ1U8vethi7GwtXO9zuZvqOXU_9eniEVKaz6mClTHQ66JxXWh1CGwNoXvBImL2yBeeWl5hgWBLSmMC-LPikg4.mp4",
    poster: "/media/hu/ghana-mou.png",
  },
];

const CLIP_DURATION_MS = 9000;

const Arrow = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export default function Hero() {
  const { isAuthed } = useAuth();
  const [activeIndex, setActiveIndex] = useState(0);

  // Smoothly cycle through the real Hormuud University event videos.
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((i) => (i + 1) % HERO_VIDEOS.length);
    }, CLIP_DURATION_MS);
    return () => clearInterval(timer);
  }, [activeIndex]);

  const current = HERO_VIDEOS[activeIndex];

  return (
    <section className="relative isolate flex min-h-[90vh] flex-col justify-center overflow-hidden bg-[#121212] text-white">
      {/* Multi-video cross-fading reel of real Hormuud University events */}
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        {HERO_VIDEOS.map((clip, idx) => {
          const isActive = idx === activeIndex;
          return (
            <video
              key={clip.id}
              autoPlay
              muted
              loop
              playsInline
              preload={idx <= 1 ? "auto" : "metadata"}
              poster={clip.poster}
              className={`hero-kenburns absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
                isActive ? "opacity-60" : "opacity-0 pointer-events-none"
              }`}
            >
              <source src={clip.localSrc} type="video/mp4" />
              <source src={clip.remoteSrc} type="video/mp4" />
            </video>
          );
        })}
        <div className="absolute inset-0 bg-gradient-to-b from-[#121212]/75 via-[#121212]/50 to-[#121212]" />
      </div>

      <div className="shell-wrap py-24 text-center sm:py-32">
        <p className="rise m-0 text-xs font-semibold uppercase tracking-[0.3em] text-[#5fa889]">
          Hormuud University · Mogadishu, Somalia
        </p>

        <h1 className="display mx-auto mt-5 max-w-4xl text-4xl font-bold uppercase tracking-tight text-white sm:text-6xl lg:text-7xl">
          <span className="mask-line">
            <span style={{ animationDelay: "90ms" }}>Experiences Crafted</span>
          </span>
          <span className="mask-line mt-1">
            <span style={{ animationDelay: "210ms" }}>for Knowledge &amp; Purpose</span>
          </span>
        </h1>

        <p
          className="rise mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg"
          style={{ animationDelay: "320ms" }}
        >
          Official convocations, academic conferences, engineering workshops, and student gatherings
          across Darul Hikmah, Darul &lsquo;Ilm, and Daru Shura campuses — with verified QR door passes
          and private event photo archives.
        </p>

        <div
          className="rise mt-10 flex flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: "420ms" }}
        >
          <Link to={isAuthed ? "/dashboard" : "/events"} className="btn-copper link-arrow !px-7 !py-3.5 text-sm uppercase tracking-wider">
            Browse Events <Arrow />
          </Link>
          {isAuthed ? (
            <Link
              to="/dashboard"
              className="btn rounded-full border border-white/25 bg-white/5 !px-7 !py-3.5 text-sm uppercase tracking-wider text-white hover:border-[#5fa889] hover:bg-white/10"
            >
              My Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="btn rounded-full border border-white/25 bg-white/5 !px-7 !py-3.5 text-sm uppercase tracking-wider text-white hover:border-[#5fa889] hover:bg-white/10"
              >
                Create Account
              </Link>
              <Link
                to="/login"
                className="btn rounded-full border border-white/15 bg-transparent !px-6 !py-3.5 text-sm uppercase tracking-wider text-slate-200 hover:border-white/40 hover:text-white"
              >
                Log In
              </Link>
            </>
          )}
        </div>

        {/* Interactive HU Event Video Reel Switcher */}
        <div className="rise mx-auto mt-12 max-w-3xl" style={{ animationDelay: "520ms" }}>
          <div className="mb-2.5 text-[11px] font-medium text-slate-300">
            Now playing:{" "}
            <span className="font-semibold text-[#5fa889]">{current.caption}</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2" role="tablist" aria-label="Hormuud University event videos">
            {HERO_VIDEOS.map((clip, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={clip.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium backdrop-blur-md transition-all ${
                    isActive
                      ? "border-[#5fa889] bg-[#148154]/85 text-white shadow-lg"
                      : "border-white/15 bg-white/5 text-slate-300 hover:border-[#5fa889]/60 hover:text-white"
                  }`}
                >
                  {clip.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Smooth scroll cue at the bottom of the hero */}
      <a
        href="#intro"
        aria-label="Scroll to explore"
        className="scroll-cue absolute bottom-5 left-1/2 -translate-x-1/2 inline-flex flex-col items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-slate-300 hover:text-[#5fa889]"
      >
        <span>Scroll</span>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </a>
    </section>
  );
}

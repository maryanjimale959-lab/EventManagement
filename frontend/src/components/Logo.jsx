const HU_LOGO_LOCAL = "/media/hu/hu-logo.png";
const HU_LOGO_REMOTE = "https://hu.edu.so/static/img/public/hu_official_logo_without_text-and_bg_png.png";

/**
 * Hormuud University Events mark + wordmark used across the public site and consoles.
 */
export function LogoMark({ size = 34, className = "" }) {
  return (
    <img
      src={HU_LOGO_LOCAL}
      onError={(e) => {
        if (e.currentTarget.src !== HU_LOGO_REMOTE) e.currentTarget.src = HU_LOGO_REMOTE;
      }}
      alt="Hormuud University"
      width={size}
      height={size}
      className={`shrink-0 object-contain rounded-lg ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

export default function Logo({ size = 34, label, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-slate-900 dark:text-white ${className}`}>
      <LogoMark size={size} />
      <span className="flex flex-col leading-none">
        <span className="brand-word !text-lg tracking-tight">Hormuud</span>
        <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5fa889]">
          {label || "University Events"}
        </span>
      </span>
    </span>
  );
}

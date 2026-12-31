// The KP monogram, transparent background. The same mark is the browser tab icon
// (app/icon.svg). In winter it wears a Santa hat on the P, shown by the styles
// when <html data-season="winter"> is set.
export function Logo({ label }: { label?: string }) {
  return (
    <svg
      viewBox="0 0 48 40"
      fill="none"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="logo ml-3 h-7 w-auto overflow-visible"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path d="M7 5v30M7 22 21 5M12 17l10 18" stroke="currentColor" />
      <path d="M30 35V5h6a8.5 8.5 0 0 1 0 17h-6" stroke="var(--color-accent)" />
      {/* Santa hat: red cap flopping to the right, white fur brim, white bobble */}
      <g className="santa-hat" stroke="none">
        <path d="M26.5 2.5C29-9 40-11 46.5-2c-3.5-1-5 1-4 6z" fill="#e0342f" />
        <path d="M26.5 2.5C29-6 36-9 41-6c-4 1-7 4-8 9z" fill="#f0564f" />
        <rect x="24" y="0.5" width="20" height="5.5" rx="2.75" fill="#fff" transform="rotate(8 34 3)" />
        <circle cx="47" cy="-1.5" r="3" fill="#fff" />
      </g>
    </svg>
  );
}

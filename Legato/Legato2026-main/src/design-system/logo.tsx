// Legato brand mark: a serif "L" topped with the "slur" — a gold arc
// connecting two noteheads, symbolizing trust passed between generations.
export function LogoMark({
  size = 36,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <text
        x="2"
        y="28"
        style={{ fontFamily: "var(--font-playfair), 'Playfair Display', serif" }}
        fontSize="30"
        fontWeight="700"
        fill="currentColor"
      >
        L
      </text>
      <path
        d="M 18 8 Q 27 4 32 10"
        stroke="#B8955A"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="18" cy="8" r="1.5" fill="#B8955A" />
      <circle cx="32" cy="10" r="1.5" fill="#B8955A" />
    </svg>
  );
}

export function Logo({
  size = 36,
  showWordmark = true,
  wordmarkClassName = "text-xl",
  className = "",
}: {
  size?: number;
  showWordmark?: boolean;
  wordmarkClassName?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-2 text-foreground ${className}`}>
      <LogoMark size={size} />
      {showWordmark && (
        <span
          className={`font-semibold tracking-tight ${wordmarkClassName}`}
          style={{ fontFamily: "var(--font-playfair), 'Playfair Display', serif" }}
        >
          Legato
        </span>
      )}
    </div>
  );
}

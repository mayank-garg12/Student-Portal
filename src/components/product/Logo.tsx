export function Logo({
  size = 28,
  word = true,
}: {
  size?: number;
  word?: boolean;
}) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
        <rect width="32" height="32" rx="9" fill="var(--accent)" />
        <path
          d="M9.5 10.5h13l-13 11h13"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {word ? <span className="logo-word">Student Portal</span> : null}
    </span>
  );
}

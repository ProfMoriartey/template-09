import { mark } from "~/content/shapes";

/** The scored-loaf mark. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox={mark.viewBox}
      aria-hidden="true"
      focusable="false"
    >
      <path d={mark.outline} fill="currentColor" />
      {mark.scores.map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          style={{ stroke: "var(--logo-cut, var(--bg))" }}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
